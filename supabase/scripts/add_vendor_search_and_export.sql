-- Run once in the Supabase SQL Editor as the database owner.
-- Adds vendor search, top vendors, and full CSV export to the public
-- transaction search. Reads the same reviewed public rows as
-- transaction_search_public; no transaction data is copied or changed except
-- the vendor totals summary below, which holds only public vendor names,
-- counts and sums.
--
-- After loading new transactions (for example FY 2026), run these two lines together:
--   set max_parallel_workers_per_gather = 0;
--   refresh materialized view concurrently public.public_vendor_year_totals;
begin;
-- transaction_search_date catches bad dates with an exception block, which
-- Postgres cannot run inside parallel workers. Keep this script serial.
set local max_parallel_workers_per_gather = 0;
set local max_parallel_maintenance_workers = 0;

create extension if not exists pg_trgm with schema extensions;

-- Exact-vendor lookups and keyset export ordering.
create index if not exists transactions_raw_public_vendor_idx
  on public.transactions_raw (vendor_payee_public, _public_transaction_id)
  where vendor_payee_public is not null and description_public is not null
    and year is not null and object is not null and amount is not null
    and upper(trim(coalesce(src, ''))) <> 'BUC'
    and coalesce(comments, '') !~* '^\s*ORIGINAL BUDGET';
create index if not exists transactions_raw_public_year_id_idx
  on public.transactions_raw (year, _public_transaction_id)
  where vendor_payee_public is not null and description_public is not null
    and year is not null and object is not null and amount is not null
    and upper(trim(coalesce(src, ''))) <> 'BUC'
    and coalesce(comments, '') !~* '^\s*ORIGINAL BUDGET';

-- One row per vendor and fiscal year: expense payments, credits and net spent.
drop materialized view if exists public.public_vendor_year_totals cascade;
create materialized view public.public_vendor_year_totals as
select
  vendor_payee_public as vendor,
  year::integer as fiscal_year,
  count(*) filter (where public.transaction_public_kind(object, amount) = 'expense') as payments,
  coalesce(sum(amount) filter (where public.transaction_public_kind(object, amount) = 'expense'), 0)::numeric as paid,
  coalesce(sum(amount) filter (where public.transaction_public_kind(object, amount) = 'expense_credit'), 0)::numeric as credits,
  min(public.transaction_search_date(eff_date, post_date)) as first_date,
  max(public.transaction_search_date(eff_date, post_date)) as last_date
from public.transactions_raw
where vendor_payee_public is not null and description_public is not null
  and year is not null and object is not null and amount is not null
  and upper(trim(coalesce(src, ''))) <> 'BUC'
  and coalesce(comments, '') !~* '^\s*ORIGINAL BUDGET'
  and public.transaction_public_kind(object, amount) in ('expense', 'expense_credit')
group by 1, 2;
create unique index public_vendor_year_totals_key on public.public_vendor_year_totals (vendor, fiscal_year);
create index public_vendor_year_totals_year_idx on public.public_vendor_year_totals (fiscal_year);
do $vendor_index$
declare operator_schema text;
begin
  select n.nspname into operator_schema
  from pg_opclass c join pg_namespace n on n.oid = c.opcnamespace
  where c.opcname = 'gin_trgm_ops' limit 1;
  execute format('create index public_vendor_year_totals_trgm on public.public_vendor_year_totals using gin (vendor %I.gin_trgm_ops)', operator_schema);
end;
$vendor_index$;
revoke all on public.public_vendor_year_totals from public, anon, authenticated;
grant select on public.public_vendor_year_totals to anon, authenticated;

-- Vendor search and top vendors. Blank keyword returns the top vendors.
create or replace function public.search_public_vendors(
  _keyword text default null, _year integer default null, _limit integer default 25
) returns table (
  vendor text, payments bigint, paid numeric, credits numeric, net_spent numeric,
  first_year integer, last_year integer, first_date date, last_date date
)
language sql stable security definer
set search_path = pg_catalog, public
as $$
  select v.vendor, sum(v.payments)::bigint, sum(v.paid), sum(v.credits), sum(v.paid + v.credits),
         min(v.fiscal_year), max(v.fiscal_year), min(v.first_date), max(v.last_date)
  from public.public_vendor_year_totals v
  where (_year is null or v.fiscal_year = _year)
    and v.vendor !~* '^\s*not available\s*$'
    and (nullif(trim(_keyword), '') is null or v.vendor ilike '%' || trim(_keyword) || '%')
  group by v.vendor
  order by sum(v.paid + v.credits) desc, v.vendor
  limit least(greatest(coalesce(_limit, 25), 1), 200)
$$;
revoke all on function public.search_public_vendors(text, integer, integer) from public;
grant execute on function public.search_public_vendors(text, integer, integer) to anon, authenticated;

-- Full export: same filters as search_public_transactions plus an exact
-- vendor filter, read in keyset pages (pass the last id back as _after).
create or replace function public.export_public_transactions(
  _filters jsonb default '{}'::jsonb, _after text default '', _limit integer default 5000
) returns table (
  id text, fiscal_year integer, transaction_date date, fund_code text,
  department_code text, object_code text, object_name text, category text,
  vendor_payee_public text, description_public text, amount numeric
)
language plpgsql stable security definer
set search_path = pg_catalog, public
as $$
declare
  query text;
  codes text[];
  kind text := _filters->>'kind';
begin
  query := $q$
    select r._public_transaction_id::text, r.year::integer,
      public.transaction_search_date(r.eff_date, r.post_date),
      nullif(substr(r.org::text, 1, 3), ''), r.org::text, r.object::text,
      nullif(trim(r.description::text), ''), public.transaction_public_kind(r.object, r.amount),
      r.vendor_payee_public, r.description_public, r.amount::numeric
    from public.transactions_raw r
    where r.vendor_payee_public is not null and r.description_public is not null
      and r.year is not null and r.object is not null and r.amount is not null
      and upper(trim(coalesce(r.src, ''))) <> 'BUC'
      and coalesce(r.comments, '') !~* '^\s*ORIGINAL BUDGET'
  $q$;
  query := query || format(' and r._public_transaction_id > %L', coalesce(_after, ''));
  if nullif(_filters->>'vendor', '') is not null then
    query := query || format(' and r.vendor_payee_public = %L', _filters->>'vendor');
  end if;
  if nullif(_filters->>'year', '') is not null then
    query := query || format(' and r.year = %L::integer', _filters->>'year');
  end if;
  if kind = 'expense' then query := query || ' and left(trim(r.object),1)=''5'' and r.amount>0';
  elsif kind = 'expense_credit' then query := query || ' and (left(trim(r.object),1)=''5'' or trim(r.object)=''369300'') and r.amount<0';
  elsif kind = 'revenue' then query := query || ' and left(trim(r.object),1)=''3'' and trim(r.object)<>''369300'' and r.amount<0';
  elsif kind = 'revenue_refund' then query := query || ' and left(trim(r.object),1)=''3'' and trim(r.object)<>''369300'' and r.amount>0';
  elsif kind = 'adjustment' then query := query || ' and (r.amount=0 or left(trim(r.object),1) not in (''3'',''5'') or (trim(r.object)=''369300'' and r.amount>0))';
  end if;
  if jsonb_typeof(_filters->'departmentCodes') = 'array' then
    select array_agg(value) into codes from jsonb_array_elements_text(_filters->'departmentCodes');
    if cardinality(codes) > 0 then query := query || format(' and r.org = any(%L::text[])', codes); end if;
  end if;
  if nullif(_filters->>'accountCode', '') is not null then
    codes := regexp_split_to_array(_filters->>'accountCode', '\s*,\s*');
    query := query || format(' and r.object = any(%L::text[])', codes);
  end if;
  -- Departments sharing an org code and account are told apart by project
  -- code; '' in projectCodes means a blank project code.
  if jsonb_typeof(_filters->'projectCodes') = 'array' then
    select array_agg(value) into codes from jsonb_array_elements_text(_filters->'projectCodes');
    if cardinality(codes) > 0 then
      query := query || format(' and coalesce(nullif(trim(r.project::text), ), ) = any(%L::text[])', codes);
    end if;
  end if;
  query := query || format(' order by r._public_transaction_id limit %s', least(greatest(coalesce(_limit, 5000), 1), 5000));
  return query execute query;
end;
$$;
revoke all on function public.export_public_transactions(jsonb, text, integer) from public;
grant execute on function public.export_public_transactions(jsonb, text, integer) to anon, authenticated;

-- Teach the paged search an exact vendor filter. Vendor searches match first,
-- then sort, so a small vendor is not found by scanning every date.
do $patch$
declare definition text; updated text;
begin
  definition := pg_get_functiondef('public.search_public_transactions(jsonb,integer,integer)'::regprocedure);
  if strpos(definition, '_filters->>''vendor''') = 0 then
    updated := replace(definition,
      'if nullif(_filters->>''year'','''') is not null then',
      'if nullif(_filters->>''vendor'','''') is not null then
    query := query || format('' and r.vendor_payee_public=%L'',_filters->>''vendor'');
  end if;
  if nullif(_filters->>''year'','''') is not null then');
    if updated = definition then raise exception 'Unexpected search filters; no changes applied'; end if;
    definition := updated;
    updated := regexp_replace(definition,
      'if keyword is not null and kind=''expense_credit'' then',
      'if (keyword is not null and kind=''expense_credit'') or nullif(_filters->>''vendor'','''') is not null then');
    if updated = definition then raise exception 'Unexpected keyword clause; no changes applied'; end if;
    execute updated;
  end if;
end;
$patch$;

analyze public.transactions_raw;
notify pgrst, 'reload schema';
commit;

-- Check: top vendors for the latest year.
select * from public.search_public_vendors(null, (select max(fiscal_year) from public.public_vendor_year_totals), 10);
