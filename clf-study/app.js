(()=>{
const KEY="clf-study-v1", PASS=0.8, EXAM_SEC=90*60, PRE_N=8, POST_N=8;
const EXAM_MIX={1:16,2:19,3:22,4:8};
const app=document.getElementById("app");
const D=window.DOMAINS, QB=window.QB;
let S=load();
function load(){try{const s=JSON.parse(localStorage.getItem(KEY));if(s&&s.d)return s}catch(e){}return {name:"",free:false,d:{},exam:{best:0,attempts:0,passed:false,last:null}}}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
function dd(id){return S.d[id]||(S.d[id]={pre:null,read:[],post:null})}
window.resetAll=()=>{if(confirm("ล้างความคืบหน้าทั้งหมด?")){localStorage.removeItem(KEY);S=load();go("/");render()}};

// ---------- helpers ----------
function h(tag,attrs,...kids){const e=document.createElement(tag);for(const k in(attrs||{})){const v=attrs[k];if(k==="class")e.className=v;else if(k.startsWith("on"))e.addEventListener(k.slice(2),v);else if(k==="html")e.innerHTML=v;else if(v!==false&&v!=null)e.setAttribute(k,v)}
 kids.flat().forEach(c=>{if(c==null||c===false)return;e.append(c.nodeType?c:document.createTextNode(c))});return e}
function seeded(seed){let s=seed*9301+49297;return()=>{s=(s*9301+49297)%233280;return s/233280}}
function shuffle(a,rnd=Math.random){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function prep(q){const opts=shuffle([...q.c.map(t=>({t,ok:1})),...q.w.map(t=>({t,ok:0}))]);return{...q,opts}}
function pool(d){return QB.filter(q=>q.d===d)}
function splitPool(d){const p=shuffle(pool(d),seeded(d*7+3));return{pre:p.slice(0,PRE_N),post:p.slice(PRE_N,PRE_N+POST_N)}}
function pct(a,b){return b?Math.round(a/b*100):0}
function domainDone(id){const x=dd(id);return !!(x.pre&&x.post&&x.read.length>=D[id-1].lessons.length)}
function unlocked(id){return S.free||id===1||domainDone(id-1)}
function allDone(){return D.every(d=>domainDone(d.id))}
function progress(){let n=0;D.forEach(d=>{const x=dd(d.id);if(x.pre)n++;if(x.read.length>=d.lessons.length)n++;if(x.post)n++});if(S.exam.passed)n++;return Math.round(n/13*100)}
function setBar(){const p=progress();document.getElementById("pb").style.width=p+"%";document.getElementById("pl").textContent="ความคืบหน้า "+p+"%"}
window.go=p=>{location.hash="#"+p};
function top(){window.scrollTo({top:0,behavior:"smooth"})}
function confetti(){const c=h("div",{class:"confetti"});const em=["🎉","⭐","✨","🎊","💙","💚"];for(let i=0;i<60;i++){c.append(h("i",{style:`left:${Math.random()*100}%;font-size:${14+Math.random()*20}px;animation-duration:${2.5+Math.random()*3}s;animation-delay:${Math.random()*1.2}s`},em[i%em.length]))}document.body.append(c);setTimeout(()=>c.remove(),7000)}

// ---------- router ----------
window.addEventListener("hashchange",render);
function render(){quizCleanup();const r=(location.hash.slice(1)||"/").split("/").filter(Boolean);setBar();app.innerHTML="";app.className="fade";
 if(!r.length)return home();
 if(r[0]==="d"){const id=+r[1];if(!D[id-1])return home();if(!unlocked(id)){return home()}
  if(r[2]==="pre")return domainQuiz(id,"pre");if(r[2]==="post"){if(dd(id).read.length<D[id-1].lessons.length&&!S.free){return hub(id)}return domainQuiz(id,"post")}
  if(r[2]==="learn"){if(!dd(id).pre&&!S.free)return hub(id);return learn(id)}
  return hub(id)}
 if(r[0]==="exam")return exam();
 if(r[0]==="cert")return cert();
 home()}

// ---------- home ----------
function home(){
 const p=progress(),doneN=D.filter(d=>domainDone(d.id)).length;
 app.append(h("section",{class:"hero"},
  h("div",{},h("span",{class:"tag"},"AWS Certified Cloud Practitioner"),h("h1",{},"เตรียมสอบ ",h("span",{class:"grad"},"CLF-C02")," แบบ interactive"),
   h("p",{},"เรียนเรียงตาม 4 โดเมนของข้อสอบจริง ทำแบบทดสอบก่อนและหลังเรียนทุกโดเมน แล้วพิสูจน์ความพร้อมด้วยข้อสอบจำลอง 65 ข้อ จับเวลา 90 นาที ผ่านเกณฑ์รับใบประกาศ"),
   h("div",{class:"row"},h("button",{class:"btn",onclick:()=>{const n=D.find(d=>unlocked(d.id)&&!domainDone(d.id));go(n?"/d/"+n.id:"/exam")}},doneN?"เรียนต่อ →":"เริ่มเรียนเลย →"),h("button",{class:"btn ghost",onclick:()=>go("/exam"),disabled:!allDone()&&!S.free},"ข้อสอบจำลอง"))),
  h("div",{class:"card"},h("div",{class:"stat"},h("div",{},h("b",{},p+"%"),h("span",{},"ความคืบหน้า")),h("div",{},h("b",{},doneN+"/4"),h("span",{},"โดเมนที่เรียนจบ")),h("div",{},h("b",{},S.exam.best?S.exam.best+"%":"–"),h("span",{},"คะแนนสอบสูงสุด"))),
   h("p",{class:"note",style:"margin:12px 0 0"},"ข้อสอบจริง: 65 ข้อ (50 ข้อนับคะแนน + 15 ข้อไม่นับ) · 90 นาที · ผ่าน 700/1000 คะแนน · เว็บนี้ตั้งเกณฑ์ใบประกาศที่ ≥ 80% เพื่อให้มั่นใจว่าผ่านจริง"))));
 app.append(h("h2",{},"เส้นทางการเรียน"));
 const g=h("div",{class:"grid"});
 D.forEach(d=>{const x=dd(d.id),lk=!unlocked(d.id);
  const s=[!!x.pre,x.read.length>=d.lessons.length,!!x.post];
  g.append(h("div",{class:"card dc"+(lk?" lock":""),onclick:()=>{if(!lk)go("/d/"+d.id)}},
   h("span",{class:"w"},d.weight+"%"),h("div",{class:"ic",style:`background:${d.color}22`},d.icon),
   h("small",{},"โดเมน "+d.id),h("h3",{},d.name),h("small",{},d.th),
   h("div",{class:"steps"},s.map(v=>h("span",{class:v?"on":""}))),
   h("div",{style:"margin-top:10px"},lk?h("span",{class:"tag no"},"🔒 เรียนโดเมนก่อนหน้าให้จบ"):domainDone(d.id)?h("span",{class:"tag ok"},"✓ เรียนจบแล้ว"):h("span",{class:"tag wt"},"กำลังเรียน / พร้อมเริ่ม"))))});
 const ok=allDone()||S.free;
 g.append(h("div",{class:"card dc"+(ok?"":" lock"),style:"background:linear-gradient(135deg,#fff,#eef6ff)",onclick:()=>{if(ok)go("/exam")}},
  h("span",{class:"w"},"65 ข้อ"),h("div",{class:"ic",style:"background:#6366f122"},"🏁"),h("small",{},"ด่านสุดท้าย"),h("h3",{},"ข้อสอบจำลองเต็มรูปแบบ"),h("small",{},"จับเวลา 90 นาที สัดส่วนตามน้ำหนักโดเมนจริง"),
  h("div",{style:"margin-top:10px"},ok?(S.exam.passed?h("span",{class:"tag ok"},"✓ ผ่านแล้ว รับใบประกาศได้"):h("span",{class:"tag wt"},"พร้อมสอบ")):h("span",{class:"tag no"},"🔒 เรียนครบ 4 โดเมนก่อน"))));
 app.append(g);
 if(!S.free&&!allDone())app.append(h("p",{class:"note",style:"margin-top:18px"},"อยากข้ามลำดับ? ",h("a",{href:"#",onclick:e=>{e.preventDefault();S.free=true;save();render()}},"ปลดล็อกทุกโดเมน (โหมดอิสระ)")));
 if(S.exam.passed)app.append(h("div",{class:"card",style:"margin-top:18px"},h("b",{},"🎓 คุณผ่านเกณฑ์แล้ว "),h("button",{class:"btn sm ok",onclick:()=>go("/cert")},"ดูใบประกาศ")))}

// ---------- domain hub ----------
function hub(id){
 const d=D[id-1],x=dd(id),tot=d.lessons.length,rd=x.read.length;
 app.append(h("div",{class:"crumb"},h("a",{onclick:()=>go("/")},"หน้าแรก")," › โดเมน "+id));
 app.append(h("div",{class:"row"},h("div",{class:"ic",style:`font-size:36px;background:${d.color}22;border-radius:18px;width:64px;height:64px;display:grid;place-items:center`},d.icon),h("div",{},h("h1",{style:"margin:0;font-size:30px"},`โดเมน ${id}: ${d.name}`),h("span",{class:"tag"},"น้ำหนักข้อสอบ "+d.weight+"%"),h("span",{class:"tag"},d.th))));
 app.append(h("p",{class:"note"},"หัวข้อตาม Exam Guide: "+d.tasks));
 const pathEl=h("div",{class:"path"});
 const gain=x.pre&&x.post?(pct(x.post.score,x.post.total)-pct(x.pre.score,x.pre.total)):null;
 pathEl.append(
  stepCard(1,"ทดสอบก่อนเรียน (Pre-test)",x.pre?`ได้ ${x.pre.score}/${x.pre.total} (${pct(x.pre.score,x.pre.total)}%)`:`${PRE_N} ข้อ · วัดพื้นฐานก่อนเริ่ม`,!!x.pre,x.pre?"ทำซ้ำ":"เริ่มทำ",()=>go("/d/"+id+"/pre"),true),
  stepCard(2,"เรียนเนื้อหา",`อ่านแล้ว ${rd}/${tot} หัวข้อ`,rd>=tot,rd?"อ่านต่อ":"เริ่มเรียน",()=>go("/d/"+id+"/learn"),!!x.pre||S.free),
  stepCard(3,"ทดสอบหลังเรียน (Post-test)",x.post?`ได้ ${x.post.score}/${x.post.total} (${pct(x.post.score,x.post.total)}%)`+(gain!=null?` · พัฒนา ${gain>=0?"+":""}${gain}%`:""):`${POST_N} ข้อ · ชุดใหม่ไม่ซ้ำกับ Pre-test`,!!x.post,x.post?"ทำซ้ำ":"เริ่มทำ",()=>go("/d/"+id+"/post"),rd>=tot||S.free));
 app.append(pathEl);
 if(domainDone(id)){app.append(h("div",{class:"card",style:"text-align:center"},h("h3",{},"🎉 จบโดเมนนี้แล้ว"),h("div",{class:"row c",style:"margin-top:10px"},id<4?h("button",{class:"btn",onclick:()=>go("/d/"+(id+1))},"ไปโดเมน "+(id+1)+" →"):h("button",{class:"btn ok",onclick:()=>go("/exam")},"ไปข้อสอบจำลอง →"))))}}
function stepCard(n,t,sub,done,label,fn,en){return h("div",{class:"card step"+(done?" done":"")},h("div",{class:"n"},done?"✓":n),h("div",{class:"tx"},h("h3",{},t),h("small",{},sub)),h("button",{class:"btn"+(en?"":" ghost"),disabled:!en,onclick:fn},en?label:"🔒 ยังไม่ปลดล็อก"))}

// ---------- learn ----------
function learn(id){
 const d=D[id-1],x=dd(id);
 app.append(h("div",{class:"crumb"},h("a",{onclick:()=>go("/")},"หน้าแรก")," › ",h("a",{onclick:()=>go("/d/"+id)},"โดเมน "+id)," › เรียนเนื้อหา"));
 app.append(h("h1",{style:"font-size:30px"},`${d.icon} ${d.name}`));
 const bar=h("p",{class:"note",id:"lp"});app.append(bar);
 const upd=()=>{bar.textContent=`อ่านแล้ว ${x.read.length}/${d.lessons.length} หัวข้อ — กด "เข้าใจแล้ว" ทุกหัวข้อเพื่อปลดล็อก Post-test`;save();setBar()};
 d.lessons.forEach((l,i)=>{
  const btn=h("button",{class:"btn sm "+(x.read.includes(i)?"ok":"ghost")},x.read.includes(i)?"✓ เข้าใจแล้ว":"เข้าใจแล้ว");
  btn.onclick=()=>{const k=x.read.indexOf(i);if(k<0)x.read.push(i);else x.read.splice(k,1);btn.className="btn sm "+(x.read.includes(i)?"ok":"ghost");btn.textContent=x.read.includes(i)?"✓ เข้าใจแล้ว":"เข้าใจแล้ว";upd();fin()};
  app.append(h("div",{class:"card lesson",style:`--c:${d.color};margin:14px 0`},
   h("span",{class:"tag"},`หัวข้อ ${i+1}/${d.lessons.length}`),h("h3",{},l.t),h("ul",{},l.pts.map(p=>h("li",{},p))),h("div",{class:"ex"},h("b",{},"💡 ตัวอย่างใช้งาน AWS จริง: "),l.ex),h("div",{style:"margin-top:12px"},btn)))});
 const foot=h("div",{class:"row c",style:"margin-top:22px"});app.append(foot);
 function fin(){foot.innerHTML="";if(x.read.length>=d.lessons.length)foot.append(h("button",{class:"btn ok",onclick:()=>go("/d/"+id+"/post")},"ไปทำ Post-test →"));else foot.append(h("button",{class:"btn ghost",onclick:()=>go("/d/"+id)},"← กลับ"))}
 upd();fin()}

// ---------- quiz engine ----------
let QZ=null,tick=null;
function quizCleanup(){if(tick){clearInterval(tick);tick=null}window.onbeforeunload=null;QZ=null}
function startQuiz(cfg){ // cfg:{title,sub,questions,timer,onDone,back}
 QZ={cfg,qs:cfg.questions.map(prep),ans:cfg.questions.map(()=>new Set()),flag:new Set(),i:0,left:cfg.timer||0,done:false};
 if(cfg.timer){tick=setInterval(()=>{QZ.left--;const t=document.getElementById("tm");if(t){t.textContent=fmt(QZ.left);t.classList.toggle("low",QZ.left<300)}if(QZ.left<=0)finish(true)},1000);window.onbeforeunload=()=>"ข้อสอบกำลังดำเนินอยู่"}
 drawQ()}
function fmt(s){s=Math.max(0,s);return String(Math.floor(s/60)).padStart(2,"0")+":"+String(s%60).padStart(2,"0")}
function drawQ(){
 const z=QZ,q=z.qs[z.i],n=z.qs.length,multi=q.c.length>1;app.innerHTML="";
 app.append(h("div",{class:"crumb"},z.cfg.crumb));
 app.append(h("div",{class:"meta"},h("b",{},z.cfg.title),h("span",{},`ข้อ ${z.i+1} / ${n}`),z.cfg.timer?h("span",{class:"timer"+(z.left<300?" low":""),id:"tm"},fmt(z.left)):null,z.cfg.flagging?h("button",{class:"btn sm ghost",onclick:()=>{z.flag.has(z.i)?z.flag.delete(z.i):z.flag.add(z.i);drawQ()}},z.flag.has(z.i)?"🚩 ยกเลิกธง":"🏳️ ปักธงทบทวน"):null));
 app.append(h("div",{class:"qp"},h("i",{style:`width:${(z.i+1)/n*100}%`})));
 const card=h("div",{class:"card"});
 card.append(h("div",{class:"q"},q.q));
 if(multi)card.append(h("div",{class:"tag wt",style:"margin-bottom:8px"},`เลือก ${q.c.length} ข้อ`));
 q.opts.forEach((o,k)=>{const sel=z.ans[z.i].has(k);
  card.append(h("div",{class:"opt"+(sel?" sel":""),onclick:()=>{const a=z.ans[z.i];if(multi){if(a.has(k))a.delete(k);else if(a.size<q.c.length)a.add(k);else{a.clear();a.add(k)}}else{a.clear();a.add(k)}drawQ()}},h("span",{class:"k"},String.fromCharCode(65+k)),h("span",{},o.t)))});
 app.append(card);
 if(z.cfg.flagging){const nv=h("div",{class:"nav"});z.qs.forEach((_,k)=>nv.append(h("button",{class:(z.ans[k].size?"an ":"")+(z.flag.has(k)?"fl ":"")+(k===z.i?"cur":""),onclick:()=>{z.i=k;drawQ()}},k+1)));app.append(nv)}
 const last=z.i===n-1,unans=z.ans.filter(s=>!s.size).length;
 app.append(h("div",{class:"row",style:"margin-top:14px;justify-content:space-between"},
  h("button",{class:"btn ghost",disabled:z.i===0,onclick:()=>{z.i--;drawQ();top()}},"← ก่อนหน้า"),
  last?h("button",{class:"btn ok",onclick:()=>{if(unans&&!confirm(`ยังไม่ได้ตอบ ${unans} ข้อ ส่งข้อสอบเลยหรือไม่?`))return;finish(false)}},"ส่งคำตอบ ✓"):h("button",{class:"btn",onclick:()=>{z.i++;drawQ();top()}},"ถัดไป →")));
 if(!last)app.append(h("p",{class:"note",style:"text-align:right;margin:8px 0 0"},unans?`ยังไม่ได้ตอบ ${unans} ข้อ`:"ตอบครบทุกข้อแล้ว"))}
function grade(){const z=QZ;let score=0;const per={};z.qs.forEach((q,i)=>{const a=z.ans[i];const ok=a.size===q.c.length&&[...a].every(k=>q.opts[k].ok);if(ok)score++;const p=per[q.d]||(per[q.d]={ok:0,n:0});p.n++;if(ok)p.ok++;q._ok=ok});return{score,total:z.qs.length,per}}
function finish(timeout){const z=QZ;if(z.done)return;z.done=true;if(tick){clearInterval(tick);tick=null}window.onbeforeunload=null;const g=grade();z.cfg.onDone(g,timeout);const mode=z.cfg.onResult;showResult(g,timeout)}
function showResult(g,timeout){
 const z=QZ,p=pct(g.score,g.total);app.innerHTML="";top();
 app.append(h("div",{class:"crumb"},z.cfg.crumb));
 const res=z.cfg.resultHead?z.cfg.resultHead(g,p,timeout):null;
 app.append(h("div",{class:"card",style:"text-align:center"},timeout?h("div",{class:"tag no"},"หมดเวลา — ระบบส่งคำตอบให้อัตโนมัติ"):null,
  h("div",{class:"ring",style:`--p:${p};--c:${p>=80?"#10b981":p>=60?"#f59e0b":"#f43f5e"}`},h("div",{},p+"%")),
  h("h2",{style:"margin:.5em 0 0"},`${g.score} / ${g.total} ข้อถูก`),res,
  h("div",{class:"row c",style:"margin-top:14px"},...(z.cfg.actions?z.cfg.actions(g,p):[]))));
 if(z.cfg.breakdown){const bars=h("div",{class:"card bars",style:"margin-top:16px"},h("h3",{},"คะแนนแยกตามโดเมน"));D.forEach(d=>{const x=g.per[d.id];if(!x)return;const q=pct(x.ok,x.n);bars.append(h("div",{class:"b"},h("div",{class:"t"},h("span",{},`${d.icon} โดเมน ${d.id}: ${d.name}`),h("b",{},`${x.ok}/${x.n} (${q}%)`)),h("div",{class:"tr"},h("i",{style:`width:${q}%;background:${d.color}`}))))});app.append(bars)}
 app.append(h("h2",{},"เฉลยและคำอธิบาย"));
 const wrongOnly=h("label",{class:"note"},h("input",{type:"checkbox",onchange:e=>{document.querySelectorAll(".rev.good").forEach(el=>el.style.display=e.target.checked?"none":"")}})," แสดงเฉพาะข้อที่ตอบผิด");app.append(wrongOnly);
 z.qs.forEach((q,i)=>{const a=z.ans[i];
  app.append(h("div",{class:"card rev"+(q._ok?" good":""),style:"margin:12px 0"},
   h("div",{class:"meta"},h("b",{},"ข้อ "+(i+1)),q._ok?h("span",{class:"tag ok"},"ถูก"):h("span",{class:"tag no"},a.size?"ผิด":"ไม่ได้ตอบ"),h("span",{class:"tag"},"โดเมน "+q.d)),
   h("div",{class:"q",style:"font-size:17px"},q.q),
   q.opts.map((o,k)=>h("div",{class:"opt rv "+(o.ok?"c":(a.has(k)?"x":""))},h("span",{class:"k"},String.fromCharCode(65+k)),h("span",{},o.t+(a.has(k)?"  ← คำตอบของคุณ":"")))),
   h("div",{class:"exp"},"💡 "+q.e)))});
 app.append(h("div",{class:"row c",style:"margin-top:20px"},...(z.cfg.actions?z.cfg.actions(g,p):[])))}

// ---------- domain tests ----------
function domainQuiz(id,kind){
 const d=D[id-1],sp=splitPool(id),qs=kind==="pre"?sp.pre:sp.post,x=dd(id);
 startQuiz({title:(kind==="pre"?"ก่อนเรียน":"หลังเรียน")+` · ${d.icon} ${d.name}`,crumb:h("span",{},h("a",{onclick:()=>go("/")},"หน้าแรก")," › ",h("a",{onclick:()=>go("/d/"+id)},"โดเมน "+id)," › "+(kind==="pre"?"Pre-test":"Post-test")),questions:qs,
  onDone:g=>{x[kind]={score:g.score,total:g.total,at:Date.now()};save();setBar()},
  resultHead:(g,p)=>{if(kind==="pre")return h("p",{class:"note"},p>=80?"พื้นฐานแน่นมาก! ลองเรียนเพื่อเก็บรายละเอียดที่เหลือ":"ไม่เป็นไร นี่คือจุดเริ่มต้น ไปเรียนเนื้อหาแล้วเทียบผลกับ Post-test");
   const pre=x.pre;const gain=pre?p-pct(pre.score,pre.total):null;return h("p",{style:"font-size:17px"},gain!=null?`เทียบกับก่อนเรียน: ${gain>=0?"+":""}${gain}% `:"",p>=70?"🎉 ผ่านเกณฑ์ 70% ของโดเมนนี้":"ลองทบทวนบทเรียนแล้วทำซ้ำได้")},
  actions:(g,p)=>kind==="pre"?[h("button",{class:"btn",onclick:()=>go("/d/"+id+"/learn")},"ไปเรียนเนื้อหา →"),h("button",{class:"btn ghost",onclick:()=>domainQuiz(id,kind)},"ทำซ้ำ")]:
   [id<4?h("button",{class:"btn",onclick:()=>go("/d/"+(id+1))},"ไปโดเมน "+(id+1)+" →"):h("button",{class:"btn ok",onclick:()=>go("/exam")},"ไปข้อสอบจำลอง →"),h("button",{class:"btn ghost",onclick:()=>go("/d/"+id+"/learn")},"ทบทวนบทเรียน"),h("button",{class:"btn ghost",onclick:()=>domainQuiz(id,kind)},"ทำซ้ำ")]})}

// ---------- final exam ----------
function exam(){
 if(!allDone()&&!S.free)return home();
 app.append(h("div",{class:"crumb"},h("a",{onclick:()=>go("/")},"หน้าแรก")," › ข้อสอบจำลอง"));
 app.append(h("h1",{style:"font-size:32px"},"🏁 ข้อสอบจำลองเต็มรูปแบบ"));
 app.append(h("div",{class:"card"},h("ul",{},h("li",{},"65 ข้อ สุ่มจากคลังข้อสอบตามสัดส่วนโดเมนจริง (24% / 30% / 34% / 12%)"),h("li",{},"จับเวลา 90 นาที หมดเวลาระบบส่งอัตโนมัติ"),h("li",{},"มีข้อเลือกตอบเดียวและข้อเลือกตอบหลายข้อ (Choose two) ให้คะแนนเมื่อถูกทั้งหมด"),h("li",{},"ปักธงข้อที่ไม่แน่ใจและข้ามไปมาได้ผ่านตารางเลขข้อ"),h("li",{},h("b",{},"เกณฑ์รับใบประกาศ: ≥ 80% (52/65 ข้อ)"))),
  S.exam.attempts?h("p",{class:"note"},`ทำมาแล้ว ${S.exam.attempts} ครั้ง · คะแนนสูงสุด ${S.exam.best}%`):null,
  h("div",{class:"row"},h("button",{class:"btn",onclick:startExam},"เริ่มสอบ ▶"),h("button",{class:"btn ghost",onclick:()=>go("/")},"ยังก่อน"))));
 }
function startExam(){
 let qs=[];D.forEach(d=>{qs=qs.concat(shuffle(pool(d.id)).slice(0,EXAM_MIX[d.id]))});qs=shuffle(qs);
 startQuiz({title:"ข้อสอบจำลอง CLF-C02",crumb:h("span",{},h("a",{onclick:()=>{if(confirm("ออกจากข้อสอบ? คำตอบจะหายไป"))go("/")}},"ออกจากข้อสอบ")),questions:qs,timer:EXAM_SEC,flagging:true,breakdown:true,
  onDone:g=>{const p=pct(g.score,g.total);S.exam.attempts++;S.exam.best=Math.max(S.exam.best,p);S.exam.last={p,at:Date.now(),score:g.score,total:g.total,per:g.per};if(p>=PASS*100){S.exam.passed=true;S.exam.passData=S.exam.last}save();setBar()},
  resultHead:(g,p)=>{const est=Math.round(100+900*p/100);if(p>=PASS*100)setTimeout(confetti,300);return h("div",{},h("p",{style:"font-size:17px;margin:.3em 0"},"คะแนนจำลองโดยประมาณ ",h("b",{},est+" / 1000")," (ข้อสอบจริงผ่านที่ 700)"),p>=PASS*100?h("div",{class:"tag ok",style:"font-size:15px"},"🎉 ผ่านเกณฑ์ใบประกาศ (≥ 80%)"):h("div",{class:"tag no",style:"font-size:15px"},`ยังไม่ถึงเกณฑ์ 80% (ขาดอีก ${Math.max(0,Math.ceil(PASS*g.total)-g.score)} ข้อ)`))},
  actions:(g,p)=>[p>=PASS*100?h("button",{class:"btn ok",onclick:()=>go("/cert")},"🎓 รับใบประกาศ"):h("button",{class:"btn",onclick:()=>go("/d/"+weakest(g)+"")},"ทบทวนโดเมนที่อ่อนสุด"),h("button",{class:"btn ghost",onclick:()=>exam()},"สอบอีกครั้ง"),h("button",{class:"btn ghost",onclick:()=>go("/")},"หน้าแรก")]});
 }
function weakest(g){let w=1,m=2;D.forEach(d=>{const x=g.per[d.id];if(x){const r=x.ok/x.n;if(r<m){m=r;w=d.id}}});return w}
// confetti on pass
const _fin=finish;

// ---------- certificate ----------
function cert(){
 const pd=S.exam.passData;
 app.append(h("div",{class:"crumb"},h("a",{onclick:()=>go("/")},"หน้าแรก")," › ใบประกาศ"));
 if(!pd){app.append(h("div",{class:"card"},h("h3",{},"ยังไม่มีใบประกาศ"),h("p",{},"ทำข้อสอบจำลองให้ได้ ≥ 80% ก่อน"),h("button",{class:"btn",onclick:()=>go(allDone()||S.free?"/exam":"/")},"ไปที่ข้อสอบ")));return}
 confetti();
 app.append(h("h1",{style:"font-size:30px"},"🎓 ยินดีด้วย! คุณผ่านเกณฑ์"));
 const inp=h("input",{class:"nm",placeholder:"พิมพ์ชื่อ-นามสกุลของคุณ",value:S.name||"",maxlength:"60"});
 const cv=h("canvas",{class:"cv",width:1600,height:1130});
 const draw=()=>drawCert(cv,inp.value.trim()||"ชื่อ-นามสกุล",pd);
 inp.oninput=()=>{S.name=inp.value;save();draw()};
 app.append(h("div",{class:"card noprint"},h("div",{class:"row"},inp,h("button",{class:"btn ok",onclick:()=>{const a=document.createElement("a");a.download="CLF-C02-certificate.png";a.href=cv.toDataURL("image/png");a.click()}},"⬇ ดาวน์โหลด PNG"),h("button",{class:"btn ghost",onclick:()=>{const w=window.open("");w.document.write(`<img src="${cv.toDataURL("image/png")}" style="width:100%" onload="print()">`);w.document.close()}},"🖨 พิมพ์"))));
 app.append(h("div",{style:"margin-top:16px;text-align:center"},cv));
 app.append(h("p",{class:"note",style:"text-align:center"},"ใบประกาศนี้ออกโดย CLF-C02 Study Hub เพื่อรับรองผลการทดสอบจำลอง ไม่ใช่ใบรับรองอย่างเป็นทางการจาก AWS · ผู้สอบจริงต้องสมัครสอบผ่าน AWS Certification"));
 (document.fonts&&document.fonts.load?Promise.all([document.fonts.load('700 60px "Noto Sans Thai"'),document.fonts.load('400 30px "Noto Sans Thai"'),document.fonts.load('800 60px "Nunito"')]).catch(()=>{}):Promise.resolve()).then(draw);draw()}
function drawCert(cv,name,pd){
 const c=cv.getContext("2d"),W=cv.width,H=cv.height,F='"Noto Sans Thai","Nunito",sans-serif';
 const g=c.createLinearGradient(0,0,W,H);g.addColorStop(0,"#eaf7ff");g.addColorStop(.5,"#ffffff");g.addColorStop(1,"#efeaff");c.fillStyle=g;c.fillRect(0,0,W,H);
 [[200,150,260,"#bae6fd88"],[1450,980,320,"#c7d2fe88"],[1400,120,200,"#bbf7d088"],[160,1000,220,"#fde68a88"]].forEach(([x,y,r,col])=>{c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,7);c.fill()});
 const bg=c.createLinearGradient(0,0,W,0);bg.addColorStop(0,"#0ea5e9");bg.addColorStop(.5,"#6366f1");bg.addColorStop(1,"#ec4899");
 c.lineWidth=14;c.strokeStyle=bg;c.strokeRect(40,40,W-80,H-80);c.lineWidth=3;c.strokeStyle="#c7d2fe";c.strokeRect(68,68,W-136,H-136);
 c.textAlign="center";c.fillStyle="#0f172a";
 c.font=`800 28px ${F}`;c.fillStyle="#6366f1";c.fillText("CLF-C02 STUDY HUB",W/2,150);
 c.font=`800 74px ${F}`;c.fillStyle="#0f172a";c.fillText("ใบประกาศนียบัตร",W/2,260);
 c.font=`600 34px ${F}`;c.fillStyle="#475569";c.fillText("Certificate of Achievement",W/2,315);
 c.font=`400 32px ${F}`;c.fillText("ขอมอบใบประกาศนี้เพื่อแสดงว่า",W/2,410);
 let fs=96;c.font=`800 ${fs}px ${F}`;while(c.measureText(name).width>W-300&&fs>40){fs-=4;c.font=`800 ${fs}px ${F}`}
 c.fillStyle=bg;c.fillText(name,W/2,540);
 c.strokeStyle="#cbd5e1";c.lineWidth=2;c.beginPath();c.moveTo(300,575);c.lineTo(W-300,575);c.stroke();
 c.fillStyle="#334155";c.font=`400 34px ${F}`;c.fillText("ผ่านการเรียนครบ 4 โดเมนและสอบจำลอง",W/2,650);
 c.font=`800 52px ${F}`;c.fillStyle="#0f172a";c.fillText("AWS Certified Cloud Practitioner (CLF-C02)",W/2,725);
 const p=pd.p,est=Math.round(100+900*p/100);
 c.font=`600 38px ${F}`;c.fillStyle="#0369a1";c.fillText(`คะแนน ${pd.score}/${pd.total} (${p}%) · คะแนนจำลองประมาณ ${est}/1000`,W/2,795);
 // domain chips
 let x0=W/2-4*170,y=845;D.forEach((d,i)=>{const r=pd.per[d.id];const q=r?pct(r.ok,r.n):0;const cx=x0+i*340+170;c.fillStyle=d.color+"33";rr(c,cx-150,y,300,70,18);c.fill();c.fillStyle="#0f172a";c.font=`700 24px ${F}`;c.fillText(`โดเมน ${d.id}  ${q}%`,cx,y+44)});
 const dt=new Date(pd.at).toLocaleDateString("th-TH",{year:"numeric",month:"long",day:"numeric"});
 const id="CLF-"+hash(name+pd.at).toString(36).toUpperCase().slice(0,8);
 c.font=`400 28px ${F}`;c.fillStyle="#475569";c.textAlign="left";c.fillText("วันที่ "+dt,160,1000);c.textAlign="right";c.fillText("รหัสใบประกาศ "+id,W-160,1000);
 c.textAlign="center";c.font=`400 22px ${F}`;c.fillStyle="#94a3b8";c.fillText("ออกโดย CLF-C02 Study Hub — ไม่ใช่ใบรับรองจาก Amazon Web Services",W/2,1060);
 c.font="60px serif";c.fillText("🎓",W/2,1000)}
function rr(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()}
function hash(s){let h=5381;for(let i=0;i<s.length;i++)h=((h<<5)+h+s.charCodeAt(i))>>>0;return h}

render();
})();
