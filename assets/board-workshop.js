"use strict";
// Read-only presenter. Only the existing OMB status check unlocks the agenda.
window.startBoardWorkshop = function ({endpoint, codeKey, merge}) {

  const $ = id => document.getElementById(id);
  // The Board presentation section on Supporting Budget Documentation.
  const root = document.querySelector("[data-board-workshop]");
  const esc = x => String(x ?? "").replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;");
  const num = x => Number(String(x ?? "").replace(/[$,\s]/g,"")) || 0;
  const missing = x => x == null || x === "";
  const money = x => missing(x) ? "—" : num(x).toLocaleString("en-US",{style:"currency",currency:"USD",maximumFractionDigits:0});
  const delta = (x,y) => missing(x)||missing(y) ? "—" : (num(x)>num(y)?"+":"")+money(num(x)-num(y));
  const sum = (rows,key="amount") => rows.reduce((a,r)=>a+num(r[key]),0);
  // Site components: key-figure row (department pages), tiles and status
  // chips (request status board), cards with gold-bar headings.
  const figures = items => '<div class="wc-personnel-dept-summary wc-dept-beta-figures wc-bw-figures">'+items.map(([k,v,sub])=>'<div><span>'+esc(k)+'</span><b>'+esc(v)+'</b>'+(sub?'<small>'+esc(sub)+'</small>':"")+'</div>').join("")+'</div>';
  const tiles = items => items.map(([k,v,sub])=>'<div class="wc-rs-tile"><span>'+esc(k)+'</span><strong>'+esc(v)+'</strong>'+(sub?'<small>'+esc(sub)+'</small>':"")+'</div>').join("");
  const chip = status => '<span class="wc-rs-chip is-'+String(status).toLowerCase().replace(/\s+/g,"-")+'">'+esc(status)+'</span>';
  const panel = (title,html) => '<section class="wc-bw-card"><h3 class="wc-profile-section-title">'+esc(title)+'</h3>'+(html||'<p class="wc-bw-note">No details provided.</p>')+'</section>';
  const paragraph = x => x ? '<p class="wc-bw-text">'+esc(x)+'</p>' : "";
  const line = (name,value,note) => '<div class="wc-bw-line"><span>'+esc(name)+'</span><b>'+esc(value)+'</b></div>'+(note?'<p class="wc-bw-note">'+esc(note)+'</p>':"");
  const scope = () => ($("bw-scope").querySelector('[aria-selected="true"]')||{}).dataset?.scope||"Submitted";
  function setScope(value) { $("bw-scope").querySelectorAll("[data-scope]").forEach(b=>b.setAttribute("aria-selected",String(b.dataset.scope===value))); }
  let rows=[], queue=[], index=0, serial=0, code="", snapshot;
  const cache = new Map();
  async function read(action,key) {
    const response = await fetch(endpoint,{method:"POST",body:JSON.stringify({action,key,code}),signal:AbortSignal.timeout(45000)});
    if(!response.ok) throw Error("The budget sheet could not be reached.");
    const result = await response.json();
    if(!result.success) throw Error(result.error||"Unable to open request.");
    return result;
  }
  function view(id) {
    serial++;
    for(const name of ["bw-gate","bw-agenda","bw-slide"]) $(name).hidden=name!=="bw-"+id;
    $("bw-message").textContent="";
    // The department heading shows only while presenting.
    $("bw-head").hidden=id!=="slide";
    const top=root.getBoundingClientRect().top;
    if(top<0) root.scrollIntoView();
  }
  function filter() {
    const q=$("bw-search").value.trim().toLowerCase(), status=scope();
    const shown=rows.filter(r=>(status==="All"||r.status===status)&&r.department.toLowerCase().includes(q));
    shown.sort((a,b)=>a.department.localeCompare(b.department));
    queue=shown.filter(r=>r.status!=="Not started");
    $("bw-start").disabled=!queue.length;
    $("bw-list").innerHTML=shown.map(r=>'<tr><th scope="row">'+(queue.includes(r)?'<button type="button" class="wc-bw-open" data-open="'+queue.indexOf(r)+'">'+esc(r.department)+'</button>':esc(r.department))+'</th><td>'+chip(r.status)+'</td><td class="num">'+money(r.totalRequested)+'</td></tr>').join("")||'<tr><td colspan="3" class="wc-rs-empty">No matching requests. Try another status or department.</td></tr>';
  }
  function lock() {
    $("bw-content").onclick=null;
    code=""; sessionStorage.removeItem(codeKey); rows=[]; queue=[]; cache.clear();
    for(const name of ["bw-content","bw-list","bw-totals","bw-stamp","bw-search"]) { $(name).textContent=""; }
    $("bw-search").value=""; setScope("Submitted"); $("bw-gate").reset(); view("gate");
  }
  async function load() {
    const ticket=++serial;
    $("bw-message").textContent="Checking department requests…";
    try {
      const result=await read("status");
      if(ticket!==serial) return;
      sessionStorage.setItem(codeKey,code);
      rows=merge(result.requests||[]);
      cache.clear();
      const submitted=rows.filter(r=>r.status==="Submitted");
      $("bw-stamp").textContent="Updated "+new Date(result.checkedAt||Date.now()).toLocaleString("en-US",{month:"short",day:"numeric",hour:"numeric",minute:"2-digit"});
      $("bw-totals").innerHTML=tiles([["Submitted",submitted.length+" of "+rows.length,"Departments and offices"],["Submitted requests",submitted.some(r=>missing(r.totalRequested))?"—":money(sum(submitted,"totalRequested")),"FY 2028 request total"]]);
      $("bw-gate").reset(); filter(); view("agenda");
    } catch(e) { if(ticket===serial){ lock(); $("bw-message").textContent=e.message; } }
  }
  async function baseline(d,r) {
    const accounts=d.sections.accounts;
    if(accounts) return accounts.some(a=>!missing(a.currentBudget))?sum(accounts,"currentBudget"):null;
    if("adopted2027" in d) return d.adopted2027;
    // Older forms did not save the comparison. Only use a unique matching department.
    snapshot ||= fetch("../assets/static-data/budget.json?v=a3d0308ed2").then(res=>res.json()).then(x=>x.data.expenditures).catch(()=>[]);
    const matches=(await snapshot).filter(a=>a.Dept_Name===r.department && (/^(personnel|operating)/i.test(a.Object_Type)||/^564/.test(a.Object_Code)||a.ME_Type));
    return matches.length && new Set(matches.map(a=>a.Dept_Code)).size===1 ? sum(matches,"FY2027_Proposed") : null;
  }
  function render(r,d,base,tab=0) {
    const s=d.sections,n=d.narrative||{}, total=d.totalRequested;
    const positions=s.personnel||[], ops=s.accounts||s.operations||[];
    const fleet=(d.fleet||[]).filter(x=>!x.removed&&x.year==="2028");
    const equipment=[...fleet,...(s.capital||[]).map(x=>({...x,cost:num(x.quantity)*num(x.unitCost)}))];
    const eliminated=positions.filter(x=>x.status==="Vacant - eliminate"&&(num(x.currentBudget)>0||x.base&&num(missing(x.fteBefore)?x.fte:x.fteBefore)>0));
    const added=positions.filter(x=>x.status==="New position");
    const active=positions.filter(x=>x.status!=="Vacant - eliminate");
    const changes=ops.map(x=>({...x,diff:num(x.amount)-num(x.currentBudget)})).filter(x=>x.diff).sort((a,b)=>Math.abs(b.diff)-Math.abs(a.diff));
    const categories=s.accounts ? [...new Set(ops.map(x=>x.category))].map(k=>[k||"Other accounts",sum(ops.filter(x=>x.category===k))]) :
      [["Personnel",sum(active)],["Operations & contracts",sum(ops)],["Vehicles & equipment",sum(equipment,"cost")]];
    // One topic per tab so nothing is crowded.
    const tabs=["Overview",s.accounts?"Accounts":"Operating accounts","Revenue","Staffing","Equipment","Services & results","Funding choices"];
    if(s.accounts) tabs[3]=tabs[4]=tabs[5]=null;
    const percent=num(base)>0&&!missing(total)?" ("+((num(total)-num(base))/num(base)*100).toFixed(1)+"%)":"";
    $("bw-eyebrow").innerHTML=esc((r.groupName?r.groupName+" · ":"")+"FY 2028 Budget Request")+" "+chip(r.status);
    $("bw-title").textContent=r.department;
    let html=figures([["FY 2028 request",money(total),"Personnel, operations and equipment"],["FY 2027 comparable budget",money(base),"Adopted budget, same categories"],["Change from FY 2027",delta(total,base)+percent,""]])+
      '<div class="wc-click-through-tabs wc-bw-tabs" role="tablist" aria-label="Request topics">'+tabs.map((t,i)=>t?'<button type="button" role="tab" data-tab="'+i+'" aria-selected="'+(i===tab)+'">'+t+'</button>':"").join("")+'</div>';
    const accountRows = list=>list.map(x=>line(x.accountName||x.accountCode,delta(x.amount,x.currentBudget),(missing(x.actual2025)?"":"FY 2025 spent "+money(x.actual2025)+" · ")+"FY 2027 budget "+money(x.currentBudget)+" → FY 2028 request "+money(x.amount)+(x.notes?" · "+x.notes:""))).join("");
    const wide = (title,html) => panel(title,html).replace('class="wc-bw-card"','class="wc-bw-card wc-bw-wide"');
    // Each account with the items that make up its FY 2028 request.
    const accountTable = list=>'<div class="wc-data-table-scroll"><table class="wc-data-table wc-bw-accounts"><thead><tr><th scope="col">Account and items</th><th scope="col" class="wc-num">FY 2025 spent</th><th scope="col" class="wc-num">FY 2027 budget</th><th scope="col" class="wc-num">FY 2028 request</th><th scope="col" class="wc-num">Change</th></tr></thead><tbody>'+
      list.map(x=>'<tr class="is-account"><th scope="row">'+esc(x.accountName||x.accountCode)+(x.accountCode&&x.accountName?' <span class="wc-bw-code">'+esc(x.accountCode)+'</span>':"")+'</th><td class="wc-num">'+money(x.actual2025)+'</td><td class="wc-num">'+money(x.currentBudget)+'</td><td class="wc-num">'+money(x.amount)+'</td><td class="wc-num"><b>'+delta(x.amount,x.currentBudget)+'</b></td></tr>'+
        (x.items||[]).map(i=>'<tr class="is-item"><td colspan="3"><span class="wc-bw-item">'+esc(i.description||"Item")+(i.vendorName?'<span class="wc-bw-vendor">'+esc(i.vendorName)+'</span>':"")+'</span>'+(i.notes?'<span class="wc-bw-item-note">'+esc(i.notes)+'</span>':"")+'</td><td class="wc-num">'+money(i.amount)+'</td><td></td></tr>').join("")).join("")+'</tbody></table></div>';
    // Allocated countywide revenue carries a note meant for departments.
    const revenueNote = x => String(x||"").replace(/\s*OMB will assign your department's share\.?/i,"").trim();
    let body="";
    if(tab===0){
      const mix=categories.map(([k,v])=>line(k,money(v))+'<span class="wc-rs-bar is-done wc-bw-share"><span style="width:'+Math.max(0,Math.min(100,100*v/(num(total)||1)))+'%"></span></span>').join("");
      body=panel("Where the money goes",mix+(s.accounts?"":line("Full-time equivalents",sum(active,"fte").toFixed(2),added.length+" added positions · "+eliminated.length+" eliminated positions")))+
        panel("What changes?",(paragraph(n.changeSummary)||accountRows(changes.slice(0,3))||'<p class="wc-bw-note">No changes described.</p>'));
    }
    if(tab===1){
      const unchanged=ops.filter(x=>num(x.amount)===num(x.currentBudget));
      body=wide("Account changes · largest first",(changes.length?accountTable(changes):'<p class="wc-bw-note">No account changes reported.</p>')+
        (unchanged.length?'<details><summary>Unchanged accounts ('+unchanged.length+')</summary>'+accountTable(unchanged)+'</details>':""));
    }
    if(tab===2) body=wide("Estimated revenue · "+money(d.totalRevenue),(s.revenue||[]).map(x=>line(x.revenueName,money(x.amount),revenueNote(x.justification))).join(""));
    if(tab===3){
      const held=positions.filter(x=>x.status==="Vacant - hold");
      const table=(head,rows,numFrom=1)=>'<div class="wc-data-table-scroll"><table class="wc-data-table wc-bw-table-sm"><thead><tr>'+head.map((h,i)=>'<th scope="col"'+(i>=numFrom?' class="wc-num"':"")+'>'+h+'</th>').join("")+'</tr></thead><tbody>'+rows.join("")+'</tbody></table></div>';
      // Every position in the FY 2028 request, with its salary and benefits.
      const current=active.slice().sort((x,y)=>num(y.amount)-num(x.amount)||String(x.positionTitle).localeCompare(String(y.positionTitle)));
      const roster=current.length?table(["Position","Status","FTE","FY 2028 salary","FY 2028 benefits","FY 2028 request"],current.map(x=>'<tr><th scope="row">'+esc(x.positionTitle)+'</th><td>'+esc(x.status||"—")+'</td><td class="wc-num">'+num(x.fte).toFixed(2)+'</td><td class="wc-num">'+money(x.salary)+'</td><td class="wc-num">'+money(x.benefits)+'</td><td class="wc-num">'+money(x.amount)+'</td></tr>').concat(
        ['<tr class="is-total"><th scope="row">Total</th><td></td><td class="wc-num">'+sum(current,"fte").toFixed(2)+'</td><td class="wc-num">'+money(sum(current,"salary"))+'</td><td class="wc-num">'+money(sum(current,"benefits"))+'</td><td class="wc-num">'+money(sum(current))+'</td></tr>']),2):'<p class="wc-bw-note">No positions in the request.</p>';
      const changed=[...added,...eliminated,...held];
      const detail=changed.length?table(["Position","Status","FY 2027 cost","FY 2028 request"],changed.map(x=>'<tr><th scope="row">'+esc(x.positionTitle)+'</th><td>'+esc(x.status)+'</td><td class="wc-num">'+(x.status==="New position"?"—":money(x.currentBudget))+'</td><td class="wc-num">'+(x.status==="Vacant - eliminate"?"$0":money(x.amount))+'</td></tr>'),2):'<p class="wc-bw-note">No positions added, eliminated, or held.</p>';
      body=wide("FY 2028 positions · "+sum(active,"fte").toFixed(2)+" FTE",roster)+panel("Staffing changes",paragraph(n.staffingPlan)||'<p class="wc-bw-note">No explanation provided.</p>')+panel("Position changes",detail);
    }
    if(tab===4) body=panel("Vehicles & equipment · "+money(sum(equipment,"cost")),paragraph(n.fleetPlan)+equipment.map(x=>line(x.description||x.type,money(x.cost),x.justification||x.notes)).join(""))+
      (s.cip?.length?panel("Capital projects · separate from request",s.cip.map(x=>line(x.project,money(x.fy2028),x.notes)).join("")):"");
    if(tab===5) body=panel("Service priorities",paragraph(n.servicePriorities)+paragraph(n.goals))+panel("FY 2026 results → FY 2028 targets",(s.services||[]).map(x=>'<h4 class="wc-bw-subhead">'+esc(x.service)+'</h4>'+(x.items||[]).map(m=>line(m.measure,(m.actual2026||"—")+" → "+(m.target2028||"—"),m.notes)).join("")).join(""));
    if(tab===6) body=panel("If funding is limited",paragraph(n.fundingOptions)+line("10% exercise target",money(d.reductions?.target))+line("Reductions identified",money(d.reductions?.identified)))+panel("Possible cuts and service impacts",'<p class="wc-bw-note">These are options for discussion. They have not been deducted from the request.</p>'+(s.reductions||[]).map(x=>line(x.description||x.target,money(x.amount),x.impact)).join(""));
    $("bw-content").innerHTML=html+'<div class="wc-bw-grid">'+body+'</div>';
    $("bw-content").onclick=e=>{const t=e.target.closest("[data-tab]"); if(t){render(r,d,base,+t.dataset.tab);$("bw-content").querySelector('[aria-selected="true"]').focus();}};
  }

  async function show(i) {
    if(!queue[i]) return;
    view("slide"); index=i;
    const ticket=serial,r=queue[i];
    $("bw-counter").textContent=(i+1)+" of "+queue.length;
    $("bw-prev").disabled=i===0; $("bw-next").disabled=i===queue.length-1;
    $("bw-title").textContent=r.department;
    $("bw-content").innerHTML='<p class="wc-bw-note">Opening '+esc(r.department)+'…</p>';
    try {
      let data=cache.get(r.key);
      if(!data){
        const result=await read("load",r.key);
        if(ticket!==serial) return;
        const record=result.record;
        if(!result.isOmb||!record?.draft?.sections||record.revision!==r.revision||!!record.receipt!==(r.status==="Submitted")||String(record.omb?.total??"")!==String(r.ombRecommended??""))
          throw Error("Request changed or unavailable. Return to Departments and refresh.");
        data={draft:record.draft,base:await baseline(record.draft,r)};
        if(ticket!==serial) return;
        cache.set(r.key,data);
      }
      render(r,data.draft,data.base);
    } catch(e) { if(ticket===serial) $("bw-content").innerHTML='<p class="wc-rs-message">'+esc(e.message)+'</p>'; }
  }
  $("bw-gate").onsubmit=e=>{ e.preventDefault();code=$("bw-gate").querySelector("input").value.trim();load(); };
  $("bw-lock").onclick=lock;
  $("bw-refresh").onclick=load;
  $("bw-search").oninput=filter;
  $("bw-scope").onclick=e=>{ const b=e.target.closest("[data-scope]"); if(b){ setScope(b.dataset.scope); filter(); } };
  $("bw-list").onclick=e=>{ const b=e.target.closest("[data-open]"); if(b) show(+b.dataset.open); };
  $("bw-start").onclick=()=>show(0);
  $("bw-back").onclick=()=>view("agenda");
  $("bw-prev").onclick=()=>show(index-1);
  $("bw-next").onclick=()=>show(index+1);
  document.addEventListener("keydown",e=>{
    // Only while a slide is on screen (the Board presentation tab is open).
    if($("bw-slide").hidden||!$("bw-slide").offsetParent||e.altKey||e.ctrlKey||e.metaKey) return;
    if(e.target.closest&&e.target.closest("input,select,textarea")) return;
    if(e.key==="ArrowRight") show(index+1);
    if(e.key==="ArrowLeft") show(index-1);
    if(e.key==="Escape") view("agenda");
  });
  $("bw-print").onclick=()=>window.print();
  $("bw-expand").hidden=!document.fullscreenEnabled;
  $("bw-expand").onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen();
  document.onfullscreenchange=()=>{$("bw-expand").textContent=document.fullscreenElement?"Exit full screen":"Full screen";};
  code=sessionStorage.getItem(codeKey);
  if(code) load();
};
