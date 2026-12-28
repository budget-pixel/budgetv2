"use strict";
// FY 2028 Budget Workshop: a read-only slideshow of the submitted department
// requests. Only the existing OMB status check unlocks it. Each department is
// a set of slides, one topic each; a long list continues on another slide.
window.startBoardWorkshop = function ({endpoint, codeKey, merge}) {

  const $ = id => document.getElementById(id);
  const stage = $("bw-stage"), next = $("bw-next"), previous = $("bw-prev");
  const cache = new Map(), resultKey = "wc-omb-status-result", codePage = "fy2028-budget-requests.html?workshop";
  const esc = x => String(x ?? "").replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;");
  const num = x => Number(String(x ?? "").replace(/[$,\s]/g,"")) || 0;
  const missing = x => x == null || x === "";
  const money = x => missing(x) ? "—" : num(x).toLocaleString("en-US",{style:"currency",currency:"USD",maximumFractionDigits:0});
  const delta = (x,y) => missing(x)||missing(y) ? "—" : (num(x)>num(y)?"+":"")+money(num(x)-num(y));
  const sum = (rows,key="amount") => rows.reduce((a,r)=>a+num(r[key]),0);
  let queue=[], updated="", dept=-1, page=0, pages=[], serial=0, code="", snapshot;

  async function read(action,key) {
    const response = await fetch(endpoint,{method:"POST",body:JSON.stringify({action,key,code}),signal:AbortSignal.timeout(45000)});
    if(!response.ok) throw Error("The budget sheet could not be reached.");
    const result = await response.json();
    if(!result.success) throw Object.assign(Error(result.error||"Unable to open request."),{refused:true});
    return result;
  }
  const problem = e => e.name==="TimeoutError" ? "The budget sheet took too long to answer." : e.name==="TypeError" ? "The budget sheet could not be reached." : e.message;

  // The adopted FY 2027 budget to compare a request with.
  async function baseline(d,r) {
    const accounts=d.sections.accounts;
    if(accounts) return accounts.some(a=>!missing(a.currentBudget))?sum(accounts,"currentBudget"):null;
    if("adopted2027" in d) return d.adopted2027;
    // Older forms did not save the comparison. Only use a unique matching department.
    snapshot ||= fetch("../assets/static-data/budget.json?v=ba8c90ab63").then(res=>res.json()).then(x=>x.data.expenditures).catch(()=>[]);
    const matches=(await snapshot).filter(a=>a.Dept_Name===r.department && (/^(personnel|operating)/i.test(a.Object_Type)||/^564/.test(a.Object_Code)||a.ME_Type));
    return matches.length && new Set(matches.map(a=>a.Dept_Code)).size===1 ? sum(matches,"FY2027_Proposed") : null;
  }
  function request(i) {
    const r=queue[i];
    if(!r) return null;
    if(!cache.has(r.key)) {
      const asked=(async()=>{
        const result=await read("load",r.key), record=result.record;
        if(!result.isOmb||!record?.draft?.sections||record.revision!==r.revision||!record.receipt||String(record.omb?.total??"")!==String(r.ombRecommended??""))
          throw Error("This request changed after the slideshow was opened. Go back to the first slide and choose Refresh.");
        return {draft:record.draft,base:await baseline(record.draft,r)};
      })();
      asked.catch(()=>cache.delete(r.key));
      cache.set(r.key,asked);
    }
    return cache.get(r.key);
  }

  // Slides. Each is {title, before, rows, after}: the rows are what may
  // continue on another slide, and everything else repeats.
  const row = (name,value,note,extra="") => '<div class="wc-bw-row"><div class="wc-bw-line"><span>'+esc(name)+'</span><b>'+esc(value)+'</b></div>'+extra+(note?'<p class="wc-bw-note">'+esc(note)+'</p>':"")+'</div>';
  const text = x => String(x||"").split(/\n+/).map(t=>t.trim()).filter(Boolean).map(t=>/^[•*-]\s+/.test(t)?'<p class="wc-bw-text is-bullet">'+esc(t.replace(/^[•*-]\s+/,""))+'</p>':'<p class="wc-bw-text">'+esc(t)+'</p>');
  const heading = x => '<h3 class="wc-profile-section-title">'+esc(x)+'</h3>';
  const list = (title,rows,before="") => ({title,before,rows,after:""});
  const table = (title,head,rows,textColumns,before="") => ({title,rows,
    before:before+'<table class="wc-data-table wc-bw-table"><thead><tr>'+head.map((h,i)=>'<th scope="col"'+(i>=textColumns?' class="wc-num"':"")+'>'+h+'</th>').join("")+'</tr></thead><tbody>',after:"</tbody></table>"});
  const cells = (name,texts,amounts) => '<tr><th scope="row">'+esc(name)+'</th>'+texts.map(t=>'<td>'+esc(t||"—")+'</td>').join("")+amounts.map(a=>'<td class="wc-num">'+esc(a)+'</td>').join("")+'</tr>';

  function slides(d,base) {
    const s=d.sections, n=d.narrative||{}, total=d.totalRequested;
    const positions=[...(s.personnel||[]),...(d.deletedPositions||[])], ops=s.accounts||s.operations||[];
    const fleet=(d.fleet||[]).filter(x=>!x.removed&&x.year==="2028");
    const equipment=[...fleet,...(s.capital||[]).map(x=>({...x,cost:num(x.quantity)*num(x.unitCost)}))];
    const eliminated=positions.filter(x=>x.status==="Vacant - eliminate"&&(num(x.currentBudget)>0||x.base&&num(missing(x.fteBefore)?x.fte:x.fteBefore)>0));
    const added=positions.filter(x=>x.status==="New position"), held=positions.filter(x=>x.status==="Vacant - hold");
    const statusText=x=>x.status==="New position"&&x.startDate?x.status+", starts "+new Date(x.startDate+"T12:00:00").toLocaleDateString("en-US",{month:"long",day:"numeric",year:"numeric"}):x.status;
    const active=positions.filter(x=>x.status!=="Vacant - eliminate");
    const changes=ops.map(x=>({...x,diff:num(x.amount)-num(x.currentBudget)})).filter(x=>x.diff).sort((a,b)=>Math.abs(b.diff)-Math.abs(a.diff));
    const unchanged=ops.filter(x=>num(x.amount)===num(x.currentBudget)&&num(x.amount));
    const categories=(s.accounts ? [...new Set(ops.map(x=>x.category))].map(k=>[k||"Other accounts",sum(ops.filter(x=>x.category===k))]) :
      [["Personnel",sum(active)],["Operations & contracts",sum(ops)],["Vehicles & equipment",sum(equipment,"cost")]]).filter(c=>c[1]);
    const percent=num(base)>0&&!missing(total)?" ("+((num(total)-num(base))/num(base)*100).toFixed(1)+"%)":"";
    const figures='<div class="wc-personnel-dept-summary wc-bw-figures">'+[["FY 2028 request",money(total)],["FY 2027 budget",money(base)],["Change",delta(total,base)+percent]].map(([k,v])=>'<div><span>'+k+'</span><b>'+esc(v)+'</b></div>').join("")+'</div>';
    const share=v=>'<span class="wc-rs-bar is-done"><span style="width:'+Math.max(0,Math.min(100,100*v/(num(total)||1)))+'%"></span></span>';
    // Allocated countywide revenue carries a note meant for departments.
    const revenueNote=x=>String(x||"").replace(/\s*OMB will assign your department's share\.?/i,"").trim();
    const deck=[{...list("",categories.map(([k,v])=>row(k,money(v),"",share(v))),figures+(categories.length?heading("Where the money goes"):"")),first:true}];
    const add=slide=>{ if(slide.rows.length) deck.push(slide); };

    add(list("What changes",text(n.changeSummary)));
    if(changes.length) add(table(s.accounts?"Account changes":"Operating account changes",["Account","FY 2025 spent","FY 2027 budget","FY 2028 request","Change"],
      changes.flatMap(x=>['<tr class="is-account"><th scope="row">'+esc(x.accountName||x.accountCode)+'</th>'+[money(x.actual2025),money(x.currentBudget),money(x.amount),delta(x.amount,x.currentBudget)].map(a=>'<td class="wc-num">'+a+'</td>').join("")+'</tr>',
        ...(x.items||[]).map(i=>'<tr class="is-item"><td colspan="3">'+esc(i.description||"Item")+(i.vendorName?' <span class="wc-bw-vendor">'+esc(i.vendorName)+'</span>':"")+(i.costType==="One-time"?' <span class="wc-bw-vendor">One-time</span>':"")+(i.notes?'<span class="wc-bw-note">'+esc(i.notes)+'</span>':"")+'</td><td class="wc-num">'+money(i.amount)+'</td><td></td></tr>')])
        .concat(unchanged.length?'<tr class="is-item"><td colspan="3">'+unchanged.length+(unchanged.length===1?" other account does":" other accounts do")+' not change</td><td class="wc-num">'+money(sum(unchanged))+'</td><td></td></tr>':[]),1));
    add(list("Estimated revenue · "+money(d.totalRevenue),(s.revenue||[]).map(x=>row(x.revenueName,money(x.amount),revenueNote(x.justification)))));
    if(active.length) add(table("Positions · "+sum(active,"fte").toFixed(2)+" FTE · "+money(sum(active)),["Position","Status","FTE","Salary","Benefits","FY 2028 request"],
      active.slice().sort((x,y)=>num(y.amount)-num(x.amount)||String(x.positionTitle).localeCompare(String(y.positionTitle))).map(x=>cells(x.positionTitle,[statusText(x)],[num(x.fte).toFixed(2),money(x.salary),money(x.benefits),money(x.amount)])),2));
    add(list("Staffing plan",text(n.staffingPlan)));
    const moved=[...added,...eliminated,...held];
    if(moved.length) add(table("Positions added, eliminated or held",["Position","Status","FY 2027 cost","FY 2028 request"],moved.map(x=>cells(x.positionTitle,[statusText(x)],[x.status==="New position"?"—":money(x.currentBudget),x.status==="Vacant - eliminate"?"$0":money(x.amount)])),2));
    add(list("Vehicles & equipment"+(equipment.length?" · "+money(sum(equipment,"cost")):""),[...text(n.fleetPlan),...equipment.map(x=>row(x.description||x.type,money(x.cost),x.justification||x.notes))]));
    add(list("Capital projects",(s.cip||[]).map(x=>row(x.project,money(x.fy2028),x.notes)),'<p class="wc-bw-note">Separate from the department request.</p>'));
    add(list("Service priorities",[...text(n.servicePriorities),...text(n.goals)]));
    const results=(s.services||[]).flatMap(x=>(x.items||[]).map(m=>cells(m.measure,[x.service],[m.actual2026||"—",m.target2028||"—"])));
    if(results.length) add(table("Results and targets",["Measure","Service","FY 2026 result","FY 2028 target"],results,2));
    add(list("If funding is limited",text(n.fundingOptions)));
    if((s.reductions||[]).length) add(list("Possible reductions · "+money(d.reductions?.identified)+" identified",s.reductions.map(x=>row(x.description||x.target,money(x.amount),x.impact)),
      '<p class="wc-bw-note">Options for discussion, not deducted from the request.'+(d.reductions?.target?" The 10% goal is "+money(d.reductions.target)+".":"")+'</p>'));
    return deck;
  }

  // Slides are drawn for a 1280 by 720 screen and enlarged to fit the real one.
  const phone = matchMedia("(max-width:700px)");
  function resize() {
    const box=stage.getBoundingClientRect();
    stage.style.setProperty("--bw-zoom",phone.matches?1:Math.max(.7,Math.min(3,box.width/1280,box.height/600)).toFixed(3));
  }
  function draw(r,slide,part="") {
    const name=(r.groupName&&r.groupName!==r.department?r.groupName+" · ":"")+"FY 2028 Budget Request";
    stage.innerHTML='<div class="wc-bw-slide"><header><div class="page-eyebrow">'+esc(slide.first?name:r.department)+'</div><h2>'+esc(slide.first?r.department:slide.title)+(part?' <small>'+part+'</small>':"")+'</h2></header><div class="wc-bw-body">'+slide.before+slide.rows.join("")+slide.after+'</div></div>';
  }
  // Splits a slide whose rows do not fit into as many slides as it needs.
  function fit(r,slide) {
    if(phone.matches||slide.rows.length<2) return [slide];
    draw(r,slide,"(1 of 2)");
    const body=stage.querySelector(".wc-bw-body"), box=body.getBoundingClientRect();
    const items=[...(body.querySelector("tbody")?.children||body.querySelectorAll(":scope > .wc-bw-row, :scope > .wc-bw-text"))];
    const top=items[0].getBoundingClientRect().top, bottoms=items.map(x=>x.getBoundingClientRect().bottom), room=box.bottom-top-6;
    if(bottoms.at(-1)-top<=room) return [slide];
    const parts=[]; let start=0;
    for(let i=1;i<items.length;i++) {
      const from=start?bottoms[start-1]:top;
      if(bottoms[i]-from<=room) continue;
      // An account's name stays with its first item.
      const cut=i-1>start&&/is-account/.test(slide.rows[i-1])&&/is-item/.test(slide.rows[i])?i-1:i;
      parts.push(slide.rows.slice(start,cut)); start=cut;
    }
    parts.push(slide.rows.slice(start));
    return parts.map((rows,i)=>({...slide,rows,part:"("+(i+1)+" of "+parts.length+")"}));
  }

  function controls() {
    const last=dept===queue.length-1&&page>=pages.length-1;
    previous.disabled=dept<0; next.disabled=!queue.length||(dept>=0&&last);
    next.textContent=dept<0?"Begin →":"Next →";
    $("bw-count").textContent=dept<0||!pages.length?"":"Slide "+(page+1)+" of "+pages.length;
    if(phone.matches) scrollTo(0,0);
  }
  function title(message="") {
    serial++; dept=-1; page=0; pages=[];
    stage.innerHTML='<div class="wc-bw-slide wc-bw-title"><header><div class="page-eyebrow">FY 2028 Budget</div><h1 class="page-title">Budget Workshop</h1></header>'+
      '<p class="wc-bw-intro">Department budget requests for the Board of County Commissioners: compare each request with the FY 2027 budget, review what changes, and walk through the choices facing the Board.</p>'+
      '<p class="wc-bw-message" role="status">'+esc(message||(updated&&!queue.length?"No department has submitted a request yet.":""))+'</p>'+
      '<div class="wc-bw-title-actions"><a class="wc-request-secondary" href="fy2028-budget-requests.html">← Department requests</a><button type="button" class="wc-request-secondary" data-refresh>'+(message?"Try again":"Refresh")+'</button>'+(updated?'<span class="wc-bw-stamp">Updated '+esc(updated)+'</span>':"")+'</div></div>';
    resize(); controls();
  }
  function show() { draw(queue[dept],pages[page],pages[page].part); controls(); }
  async function open(i,where="first") {
    const ticket=++serial, r=queue[i];
    dept=i; page=0; pages=[];
    resize(); draw(r,{first:true,before:'<p class="wc-bw-note" role="status">Opening the request…</p>',rows:[],after:""}); controls();
    try {
      const data=await request(i);
      if(ticket!==serial) return;
      pages=slides(data.draft,data.base).flatMap(slide=>fit(r,slide));
      page=where==="last"?pages.length-1:0;
      show();
      request(i+1)?.catch(()=>{});
    } catch(e) {
      if(ticket!==serial) return;
      pages=[];
      draw(r,{first:true,before:'<p class="wc-bw-message" role="status">'+esc(problem(e))+'</p><button type="button" class="wc-request-secondary" data-retry>Try again</button>',rows:[],after:""}); controls();
    }
  }
  function forward() {
    if(next.disabled) return;
    if(dept>=0&&page<pages.length-1) { page++; show(); } else open(dept+1);
  }
  function back() {
    if(previous.disabled) return;
    if(page>0) { page--; show(); } else if(dept>0) open(dept-1,"last"); else title();
  }
  async function load() {
    if(!code) { location.replace(codePage); return; }
    const ticket=++serial;
    stage.querySelector(".wc-bw-message").textContent="Loading department requests…";
    try {
      // Arriving from the code popup: use the answer it already has.
      const ready=sessionStorage.getItem(resultKey);
      sessionStorage.removeItem(resultKey);
      const result=ready?JSON.parse(ready):await read("status");
      if(ticket!==serial) return;
      cache.clear();
      queue=merge(result.requests||[]).filter(r=>r.status==="Submitted").sort((a,b)=>a.department.localeCompare(b.department));
      updated=new Date(result.checkedAt||Date.now()).toLocaleString("en-US",{month:"short",day:"numeric",hour:"numeric",minute:"2-digit"});
      title();
    } catch(e) {
      if(ticket!==serial) return;
      // A code that no longer works is asked for again.
      if(e.refused) { sessionStorage.removeItem(codeKey); code=""; }
      title(problem(e));
    }
  }

  next.onclick=forward;
  previous.onclick=back;
  stage.onclick=e=>{ if(e.target.closest("[data-refresh]")) load(); if(e.target.closest("[data-retry]")) open(dept); };
  // Arrow keys, Page Up/Down (presentation remotes) and the space bar.
  document.addEventListener("keydown",e=>{
    if(e.altKey||e.ctrlKey||e.metaKey||e.target.closest("input,select,textarea")) return;
    if(e.key===" "&&e.target.closest("button,a")) return;
    const move={ArrowRight:forward,PageDown:forward," ":forward,ArrowLeft:back,PageUp:back,Home:title}[e.key];
    if(move) { e.preventDefault(); move===title?title():move(); }
  });
  // A different screen size changes what fits: lay the department out again.
  let timer;
  addEventListener("resize",()=>{ clearTimeout(timer); timer=setTimeout(async()=>{
    resize();
    if(dept<0||!pages.length) return;
    const ticket=serial, r=queue[dept], topic=pages[page].title, data=await request(dept);
    if(ticket!==serial) return;
    pages=slides(data.draft,data.base).flatMap(slide=>fit(r,slide));
    page=Math.max(0,pages.findIndex(p=>p.title===topic));
    show();
  },150); });

  document.documentElement.classList.add("wc-bw-page");
  code=sessionStorage.getItem(codeKey);
  title();
  load();
};
