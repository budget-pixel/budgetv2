-- Run once in the Supabase SQL Editor after add_vendor_search_and_export.sql.
-- 1. The bulk download pages through rows by _public_transaction_id, which is
--    a text column, so the page marker is text rather than a number.
-- 2. Vendor search and Top Vendors skip the "Not available" placeholder payee.
-- Quick: only replaces two functions; no table scans or data changes.
begin;

drop function if exists public.export_public_transactions(jsonb, bigint, integer);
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
      query := query || format(' and coalesce(nullif(trim(r.project::text), ''''), '''') = any(%L::text[])', codes);
    end if;
  end if;
  query := query || format(' order by r._public_transaction_id limit %s', least(greatest(coalesce(_limit, 5000), 1), 5000));
  return query execute query;
end;
$$;
revoke all on function public.export_public_transactions(jsonb, text, integer) from public;
grant execute on function public.export_public_transactions(jsonb, text, integer) to anon, authenticated;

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

notify pgrst, 'reload schema';
commit;
