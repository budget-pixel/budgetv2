// Regression checks against the frozen publication data; no network required.
const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
process.chdir(require('node:path').resolve(__dirname,'..'));
const data=JSON.parse(fs.readFileSync('assets/static-data/budget.json'));
const window={location:{pathname:'/pages/libraries.html',href:'http://localhost/pages/libraries.html'},addEventListener(){}};
const document={readyState:'loading',addEventListener(){},getElementById(){return null},querySelector(){return null},querySelectorAll(){return[]}};
const budgetSource=fs.readFileSync('assets/js/budget-data.js','utf8').replace('  function renderBudgetLinesToggle(', '  window.__renderBudgetLines = renderBudgetLinesToggle;\n  function renderBudgetLinesToggle(');
vm.runInNewContext(budgetSource,{window,document,URL,URLSearchParams,Map,Set,Intl,fetch:async()=>({ok:true,json:async()=>data}),console,setTimeout,clearTimeout});
(async()=>{
 const d=await window.WCBudgetData.loadBudgetData();const links=[];
 for(const [kind,rows] of [['expense',d.expenditures],['revenue',d.revenues]]) for(const row of rows) for(let year=2020;year<=2025;year++){
 const href=window.WCBudgetData[kind==='expense'?'getExpenseTransactionHref':'getRevenueTransactionHref'](row,year);
 if(!href)continue;
 const p=new URL(href,'http://localhost/pages/').searchParams;
 if(p.has('allocatedRevenue')||!p.has('selectedActual'))continue;
 links.push({kind,year,dept:row.Dept_Name,objectName:row.Object_Name||row.Revenue_Name,href,...Object.fromEntries(p)});
 }
 const find=(dept,code,year)=>links.find(l=>l.dept===dept&&l.objectCode===code&&l.year===year);
 const beach=find('Beach Operations','563000',2025);
 assert.ok(beach); assert.equal(Object.hasOwn(beach,'projectCode'),false);
 const compliance=find('Code Compliance Beach','512000',2025);
 assert.ok(compliance); assert.equal(Object.hasOwn(compliance,'projectCode'),false);
 const library=find('Libraries','334700',2025);
 assert.ok(library); assert.equal(library.projectCode,'10029');
 const interest=find('Board of County Commissioners','361100',2022);
 assert.ok(interest); assert.equal(Number(interest.selectedActual),-569388.29);
 const recipient=links.find(l=>l.payee&&l.projectCode==='');
 assert.ok(recipient,'Legacy recipient links retain their blank-project scope');
 const bcc=d.expenditures.filter(r=>r.Dept_Code==='00101000'&&r.Object_Code==='552000');
 const original=JSON.parse(fs.readFileSync('assets/static-data/budget.json')).data.expenditures.filter(r=>r.Dept_Code==='00101000'&&r.Object_Code==='552000');
 for(let year=2020;year<=2025;year++) {
   const field='FY'+year+'_Actual';
   assert.ok(Math.abs(bcc.reduce((n,r)=>n+(r[field]||0),0)-original.reduce((n,r)=>n+(r[field]||0),0))<0.01);
   const accountLinks=links.filter(l=>l.dept==='Board of County Commissioners'&&l.objectCode==='552000'&&l.year===year);
   assert.equal(accountLinks.length,1,'Shared historical account links once per year');
 }
 assert.equal(Number(find('Board of County Commissioners','552000',2025).selectedActual),279150.32);
 assert.equal(find('Planning','564000',2025).excludeProjects,'10639');
 const opioid=links.find(l=>l.dept==='Statutory & Other'&&l.program==='Opioid Settlement'&&l.year===2025);
 assert.ok(opioid); assert.ok(JSON.parse(opioid.projectCodes).includes('10493')); assert.equal(opioid.payee,undefined);
 // Exercise the actual prior-year table grouping, not only raw row helpers.
 for(const dept of ['Board of County Commissioners','Planning','Statutory & Other']) {
   const rendered=window.__renderBudgetLines(d.expenditures.filter(r=>r.Dept_Name===dept),'Note','expense',false,false,false);
   const urls=[...rendered.detail.matchAll(/href="([^"]*transactions.html[^"]*)"/g)].map(m=>new URL(m[1].replaceAll('&amp;','&'),'http://localhost/pages/').searchParams);
   assert.ok(urls.length,'Rendered transaction links for '+dept);
   if(dept==='Board of County Commissioners') assert.ok(urls.some(p=>p.get('objectCode')==='552000'&&p.get('fy')==='2025'&&Number(p.get('selectedActual'))===279150.32));
   if(dept==='Planning') assert.ok(urls.some(p=>p.get('excludeProjects')==='10639'));
   if(dept==='Statutory & Other') assert.ok(urls.some(p=>p.get('projectCodes')===opioid.projectCodes&&!p.has('payee')));
 }
 // Check that the transaction data layer carries both scopes to its query.
 const calls=[];const query={};for(const method of ['select','eq','order','in','or'])query[method]=(...args)=>{calls.push([method,...args]);return query;};query.range=async()=>({data:[],error:null});
 const layerWindow={supabase:{createClient:()=>({from:()=>query})}};
 vm.runInNewContext(fs.readFileSync('assets/js/supabase-data.js','utf8'),{window:layerWindow,console});
 await layerWindow.WCSupabaseData.loadTransactions({excludeProjects:['10639']});
 assert.ok(calls.some(c=>c[0]==='or'&&c[1]==='program_code.is.null,program_code.not.in.("10639")'));
 calls.length=0;
 await layerWindow.WCSupabaseData.loadTransactions({projectCodes:['10493','10760']});
 assert.ok(calls.some(c=>c[0]==='in'&&c[1]==='program_code'&&c[2].includes('10493')&&c[2].includes('10760')));
 console.log('Passed project/sign regressions, BCC total preservation, rendered grouping, opioid scope, and transaction-query filters.');
})().catch(e=>{console.error(e);process.exitCode=1});
