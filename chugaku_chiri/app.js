const C={prefix:"jchiri:",title:"中学地理",vp:"g",pdf:u=>""};
const stripF=s=>s.replace(/\{([^:{}]+):[^{}]+\}/g,"$1").replace(/\*\*/g,"");
function sayText(x){
  const hasT=typeof TERMS!=="undefined";
  x=x.replace(/\[\[(.+?)\]\]/g,(m,a)=>{const [t,k]=a.split("=");return t})
     .replace(/\(\((.+?)\)\)/g,(m,a)=>a.split("=")[0])
     .replace(/\{([^:{}]+):([^{}]+)\}/g,"$2").replace(/\*\*/g,"");
  x=x.replace(/<span class="fr"><i>(.*?)<\/i><i>(.*?)<\/i><\/span>/g,(m,n,d)=>d+"ぶんの"+n);
  x=x.replace(/[＋+]極/g,"プラスきょく").replace(/[−－-]極/g,"マイナスきょく").replace(/[＋+]端子/g,"プラスたんし").replace(/[−－-]端子/g,"マイナスたんし");
  x=x.replace(/<sub>(.*?)<\/sub>/g,"$1").replace(/<[^>]+>/g,"");
  x=x.replace(/1\/1000/g,"1000分の1").replace(/R₁/g,"アールいち").replace(/R₂/g,"アールに").replace(/R₃/g,"アールさん").replace(/I₁/g,"アイいち").replace(/I₂/g,"アイに").replace(/I₃/g,"アイさん").replace(/I₄/g,"アイよん");
  x=x.replace(/(\d)\s*kWh/g,"$1キロワットアワー").replace(/(\d)\s*Wh/g,"$1ワットアワー").replace(/(\d)\s*mA/g,"$1ミリアンペア").replace(/(\d)\s*kW/g,"$1キロワット").replace(/(\d)\s*W/g,"$1ワット").replace(/(\d)\s*V/g,"$1ボルト").replace(/(\d)\s*A/g,"$1アンペア").replace(/(\d)\s*J/g,"$1ジュール").replace(/(\d)\s*Ω/g,"$1オーム").replace(/(\d)\s*℃/g,"$1度");
  x=x.replace(/Ω/g,"オーム").replace(/℃/g,"度").replace(/mA/g,"ミリアンペア").replace(/kWh/g,"キロワットアワー").replace(/Wh/g,"ワットアワー");
  x=x.replace(/\bV\b/g,"ブイ").replace(/\bA\b/g,"エー").replace(/\bW\b/g,"ダブリュー").replace(/\bR\b/g,"アール").replace(/\bI\b/g,"アイ").replace(/\bE\b/g,"イー");
  x=x.replace(/(アイ(?:いち|に|さん|よん)|アール(?:いち|に|さん))\s*＝/g,"$1 イコール ").replace(/(イコール\s*(?:アイ(?:いち|に|さん|よん)|アール(?:いち|に|さん)))\s*＝/g,"$1 イコール ").replace(/→/g,"、").replace(/＝/g,"は、").replace(/×/g,"かける").replace(/÷/g,"わる").replace(/＋/g,"たす").replace(/[−]/g,"ひく").replace(/[「」『』（）()【】]/g," ").replace(/〔|〕/g," ");
  return x.replace(/\s+/g," ").trim();
}
function sentences(s){
  const out=[];
  const push=(txt,label)=>{(txt.match(/[^。！？]+[。！？]?/g)||[]).forEach((x,i)=>{if(x.trim())out.push({t:x.trim(),label:i===0?label:""})})};
  s.p.forEach(p=>push(p,""));
  if(s.wide)push(s.wide,typeof COURSE!=="undefined"&&COURSE.wideLabel?COURSE.wideLabel:"横幅でイメージ");
  if(s.point)push(s.point,"つながりポイント");
  if(s.exam)push(s.exam,"テストに出る");
  return out;
}

const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;");
const ruby=s=>s.replace(/\{([^:{}]+):([^{}]+)\}/g,"<ruby>$1<rt>$2</rt></ruby>");
function fmt(s){
  s=s.replace(/\*\*(.+?)\*\*/g,"<strong>$1</strong>");
  s=s.replace(/\[\[(.+?)\]\]/g,(m,x)=>{const [t,k]=x.split("=");return `<span class="rs" data-k="${esc(k||stripF(t))}" tabindex="0">${ruby(t)}</span>`});
  s=s.replace(/\(\((.+?)\)\)/g,(m,x)=>{const [t,k]=x.split("=");return `<span class="gl" data-k="${esc(k||stripF(t))}" tabindex="0">${ruby(t)}</span>`});
  return ruby(s);
}
const store={get(k,d){try{const v=localStorage.getItem(C.prefix+k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem(C.prefix+k,JSON.stringify(v));return true}catch(e){return false}}};
function toast(t){const el=$("#toast");el.textContent=t;el.classList.add("on");clearTimeout(toast.t);toast.t=setTimeout(()=>el.classList.remove("on"),1600)}
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const ansOf=q=>q.c[0];
/* 解説：手順（st）と図（f2）があれば、順番に見せる */
const expl=q=>(q.st?`<ol class="stp">${q.st.map(x=>`<li>${x}</li>`).join("")}</ol>`:esc(q.e||""))+(q.f2?`<div class="qfig fig">${q.f2.replace("@P@",()=>BASES.polar)}</div>`:"");

const MODES=[["flow","説明"],["quiz","一問一答"],["jisa","時差の問題"],["map","地図問題"],["graph","雨温図・グラフ"],["terms","用語"]];
const JLV=["① 経度の差と時差","② 時刻を求める","③ 応用"];let jl=0;
const hasM=(u,k)=>k==="jisa"?!!u.jq:k==="map"?mapQs(u).length>0:k==="graph"?(u.gq||[]).length>0:true;
let st={u:0,m:"flow",sheet:false};
{const h=(location.hash||"").slice(1).match(/^u(\d+)(?:-(\w+))?$/);
 if(h){const i=UNITS.findIndex(u=>u.no==h[1]);if(i>=0)st.u=i;if(h[2]&&MODES.some(m=>m[0]===h[2]))st.m=h[2]}}
const done=new Set(store.get("done",[]));

function renderTabs(){
  const u=UNITS[st.u];
  $("#units").innerHTML=(CHAPS.length>1?`<div class="chaps" role="tablist" aria-label="章">${CHAPS.map((c,i)=>`<button aria-selected="${u.ch===i}" data-ch="${i}">${c}</button>`).join("")}</div>`:"")+
   `<div class="erarow" role="tablist" aria-label="講">${UNITS.map((v,i)=>v.ch!==u.ch?"":`<button role="tab" aria-selected="${i==st.u}" data-u="${i}" title="第${v.no}講 ${esc(v.title)}"><b>${v.no}</b>${esc(v.short||v.title)}</button>`).join("")}</div>`;
  $("#modes").innerHTML=MODES.filter(([k])=>hasM(u,k)).map(([k,n])=>`<button role="tab" aria-selected="${k==st.m}" data-m="${k}">${k==="graph"&&u.gn||n}</button>`).join("");{const a=$("#modes [aria-selected=true]");if(a)$("#modes").scrollLeft=a.offsetLeft-$("#modes").offsetLeft-20}
}
const head=u=>`<h2>第${u.no}講　${esc(u.title)}</h2><p class="meta">${esc(u.era)}</p>`;

/* ----- 流れで学ぶ ----- */
/* 地図：土台(BASES)に絵と語句を重ねる。語句は赤シートでかくれる */
function mapSvg(f,pin){
  const b=BASES[f.b].replace(/data-c="([^"]+)" fill="[^"]+"/g,(m,c)=>f.f[c]?`fill="${f.f[c]}"`:m);
  const z=f.v.split(" ")[2]/900;
  const P=pin?`<g transform="translate(${pin[1]} ${pin[2]}) scale(${z})"><circle r="15" fill="none" stroke="#e2384a" stroke-width="5"/><circle r="4" fill="#e2384a"/><path d="M0 -17L-13 -40H13Z" fill="#e2384a"/><circle cy="-58" r="25" fill="#e2384a" stroke="#fff" stroke-width="4"/><text y="-46" font-size="34" font-weight="900" text-anchor="middle" style="fill:#fff">？</text></g>`:"";
  return `<svg viewBox="${f.v}" class="map" role="img" aria-label="${esc(f.cap)}">${b}${f.g}${pin&&f.ask?"":f.h}${pin?P:f.t}</svg>`}
function figs(s){
  const m=(s.figs||[]).map(f=>`<figure class="fig${f.b?" mapf":""}"><figcaption>${esc(f.cap)}</figcaption>${f.b?`<div class="scroll">${mapSvg(f)}</div>`+(f.l||""):`<div class="scroll">${f.svg}</div>`}</figure>`).join("");
  const i=(s.ill||[]).length?`<div class="ills">${s.ill.map(x=>`<figure>${x.svg}<figcaption>${fmt(x.cap)}</figcaption></figure>`).join("")}</div>`:"";
  return m.replace(/(<figure class="fig"><figcaption>[^<]*<\/figcaption><div class="scroll"><svg[^>]*class="clim">.*?<\/figure>)+/g,x=>`<div class="duo">${x}</div>`)+i}
/* 地図から問う問題を、地図の語句から自動でつくる */
const KQ={w:"川・海・湾など",m:"山脈・高原など",p:"平野・半島・砂漠など",c:"都市",i:"工業地域など",n:"国・地域",g:"農業・産物"};
const DECOY=()=>{if(!DECOY.c){const o={};UNITS.forEach(u=>u.secs.forEach(s=>(s.figs||[]).forEach(f=>{if(f.b&&!f.ask)(f.q||[]).forEach(q=>(o[q[3]]=o[q[3]]||new Set()).add(q[0]))})));DECOY.c=o}return DECOY.c};
function mapQs(u,si){
  const out=[];
  u.secs.forEach((s,k)=>{if(si!=null&&k!==si)return;(s.figs||[]).forEach(f=>{if(!f.b)return;(f.q||[]).forEach(q=>{
    const same=x=>x[0]!==q[0]&&!x[0].includes(q[0])&&!q[0].includes(x[0]);
    let pool=[...new Set(f.q.filter(x=>x[3]===q[3]&&same(x)).map(x=>x[0]))];
    if(f.ask)pool=[...new Set(f.q.filter(same).map(x=>x[0]).concat(f.ask.more||[]))].filter(x=>x!==q[0]);
    else if(pool.length<3){pool=pool.concat(shuffle([...(DECOY()[q[3]]||[])]).filter(x=>x!==q[0]&&!pool.includes(x)))}
    if(pool.length<2)return;
    const t=TERMS[q[0]];
    out.push({s:k,q:(f.ask&&f.ask.q)||`地図の「？」が指しているのは、どれか。（${KQ[q[3]]}）`,c:[q[0]].concat(shuffle(pool).slice(0,3)),e:t?q[0]+"："+short(t.d):`「${f.cap}」の地図でたしかめよう。`,f:mapSvg(f,q)})})})});
  return out}
const keysIn=o=>{const strs=[];(function w(x){if(typeof x==="string")strs.push(x);else if(x&&typeof x==="object"&&!Array.isArray(x)||Array.isArray(x))Object.values(x).forEach(w)})(o&&o.p?{p:o.p,point:o.point,exam:o.exam,wide:o.wide}:o);
  return [...new Set((strs.join("\n").match(/\[\[(.+?)\]\]/g)||[]).map(m=>{const x=m.slice(2,-2).split("=");return x[1]||stripF(x[0])}))].filter(k=>TERMS[k])};
const unitKeys=u=>[...new Set(u.secs.flatMap(s=>keysIn(s)))];
const short=d=>{const i=d.indexOf("。");return i>0?d.slice(0,i+1):d};
function kpTable(s){const r=keysIn(s);if(!r.length)return "";
  return `<details class="kp"><summary>📋 重要ポイントの整理（${r.length}語）</summary><div class="scroll"><table><thead><tr><th>重要語句</th><th>ポイント</th></tr></thead><tbody>${r.map(k=>`<tr><td>${esc(k)}<br><small>${esc(TERMS[k].r)}</small></td><td>${esc(short(TERMS[k].d))}</td></tr>`).join("")}</tbody></table></div>${s.point?`<div class="point">${fmt(s.point)}</div>`:""}</details>`}
function flow(u){
  return head(u)+`<div class="catch">${esc(u.catch)}</div>`+
  `<section class="illus"><div class="steps">${u.flowSteps.map(s=>`<div><span>${esc(s)}</span></div>`).join("")}</div></section>`+
  `<p class="howto">赤い字と、地図の中の語句が重要語句。右下の「赤シート」でかくし、タップで1つずつめくれます。語句をタップすると説明が出ます。🎀をおすと、四国めたんの声と字幕の解説が始まります。</p>`+
  u.secs.map((s,si)=>`<section class="card"><h3>${esc(s.h)}</h3>${s.p.map(p=>`<p>${fmt(p)}</p>`).join("")}${s.wide?`<div class="wide">${fmt(s.wide)}</div>`:""}${figs(s)}${s.tbl||""}${s.html||""}${wbHtml(s,u,si)}${s.point?`<div class="point">${fmt(s.point)}</div>`:""}${s.exam?`<div class="exam">${fmt(s.exam)}</div>`:""}${kpTable(s)}<div class="secbtns"><button class="btn vobtn" data-act="voice" data-sec="${si}">${s.vo?"🎀 めたんの解説を聞く":"🔊 音声解説"}</button>${secQs(u,si).length>=2?`<button class="btn secmini" data-act="mini" data-sec="${si}">${"①②③④⑤⑥⑦⑧⑨⑩"[si]} のミニテスト</button>`:""}${(u.jq||[]).some(q=>q.s===si)?`<button class="btn fill" data-m="jisa">✏️ 時差の問題（${u.jq.length}問）</button>`:""}</div></section>`).join("")+
  `<div class="row" style="justify-content:center;margin:20px 0 0"><button class="btn" style="border-color:var(--gold);color:var(--gold)" data-act="mini">ミニテスト（5問）</button>${hasM(u,"map")?`<button class="btn fill" data-m="map">🗾 地図問題へ</button>`:""}</div>`+
  (C.pdf(u)?`<p class="howto" style="text-align:center">この講の印刷用プリント：<a href="${C.pdf(u)}" target="_blank" rel="noopener">PDF（A4表裏）</a></p>`:"");
}


/* ----- 語群から選んで当てはめる問題（図の①②③に語句を入れる） ----- */
function wbHtml(s,u,si){
  if(!s.wb||!s.wb.length)return "";
  return s.wb.map((w,k)=>{
    const bank=shuffle(w.bank||w.blanks.map(b=>b.a));
    return `<div class="wb" data-wb="${u.no}-${si}-${k}"><div class="wbh">🧩 図を見て、語群から選んで当てはめよう</div>${w.fig?`<figure class="fig"><div class="scroll">${w.fig}</div></figure>`:""}
    <p class="wbq">${fmt(w.q)}</p>
    <div class="wbrows">${w.blanks.map((b,i)=>`<div class="wbr"><span class="wbn">${esc(b.m)}</span><button class="wbs" data-i="${i}" data-a="${esc(b.a)}">　</button>${b.s?`<span class="wbsfx">${fmt(b.s)}</span>`:""}</div>`).join("")}</div>
    <div class="wbbank">${bank.map(t=>`<button class="wbc" data-t="${esc(t)}">${esc(t)}</button>`).join("")}</div>
    <div class="row"><button class="btn fill" data-act="wbcheck">✓ 判定</button><button class="btn" data-act="wbreset">↻ やりなおし</button></div>
    <div class="wbres"></div>${w.note?`<div class="wbnote" hidden>${fmt(w.note)}</div>`:""}</div>`}).join("")}
function wbPick(box,chip){box.querySelectorAll(".wbc.sel").forEach(x=>x.classList.remove("sel"));if(!chip.disabled)chip.classList.add("sel")}
function wbPut(box,slot){
  if(slot.dataset.v){const c=[...box.querySelectorAll(".wbc")].find(x=>x.dataset.t===slot.dataset.v&&x.disabled);if(c)c.disabled=false;slot.dataset.v="";slot.textContent="　";slot.classList.remove("ok","ng");return}
  const c=box.querySelector(".wbc.sel");if(!c){toast("先に、下の語群から語句をタップしてね");return}
  slot.dataset.v=c.dataset.t;slot.textContent=c.dataset.t;c.disabled=true;c.classList.remove("sel")}
function wbCheck(box){
  let ok=0;const slots=[...box.querySelectorAll(".wbs")];
  slots.forEach(s=>{const g=s.dataset.v===s.dataset.a;s.classList.toggle("ok",g);s.classList.toggle("ng",!g);if(g)ok++});
  const r=box.querySelector(".wbres");r.innerHTML=ok===slots.length?"🎉 すべて正解！":`${ok} / ${slots.length} 正解。まちがいは赤くなっています。タップして入れかえてみよう。`;
  if(ok===slots.length){const n=box.querySelector(".wbnote");if(n)n.hidden=false;burst(box)}}
function wbReset(box){box.querySelectorAll(".wbs").forEach(s=>{s.dataset.v="";s.textContent="　";s.classList.remove("ok","ng")});box.querySelectorAll(".wbc").forEach(c=>{c.disabled=false;c.classList.remove("sel")});box.querySelector(".wbres").textContent="";const n=box.querySelector(".wbnote");if(n)n.hidden=true}


/* ----- ミニテスト ----- */
let mt=null;
function termQ(k,u,keys){
  const t=TERMS[k],re=new RegExp([k,t.r].filter(Boolean).map(x=>x.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")).join("|"),"g");
  const def=t.d.replace(re,"〇〇"),ok=x=>x!==k&&!x.includes(k)&&!k.includes(x);
  let pool=shuffle((keys||[]).filter(x=>ok(x)&&TERMS[x].c===t.c));
  const add=l=>{pool=pool.concat(shuffle(l.filter(x=>ok(x)&&!pool.includes(x))))};
  if(pool.length<3)add(unitKeys(u).filter(x=>TERMS[x].c===t.c));
  if(pool.length<3)add(Object.keys(TERMS).filter(x=>TERMS[x].c===t.c));
  if(pool.length<3)add(Object.keys(TERMS));
  const lead={単位:"この説明にあてはまる単位は？",器具:"この説明にあてはまる器具は？",法則:"この説明にあてはまる法則は？"}[t.c]||"この説明にあてはまる語句は？";
  return {q:lead+"\n「"+def+"」",c:[k].concat(pool.slice(0,3)),e:k+"（"+t.r+"）"+(t.tip?"　"+t.tip:"")};
}
function secQs(u,si){
  const own=u.quiz.filter(q=>q.s===si);const jq=(u.jq||[]).filter(q=>q.s===si);if(jq.length)return shuffle(own).slice(0,1).concat([0,1].flatMap(lv=>shuffle(jq.filter(q=>q.lv===lv)).slice(0,2)));const ks=keysIn(u.secs[si]);
  const qs=shuffle(own).slice(0,3).concat(shuffle(mapQs(u,si)).slice(0,2),shuffle((u.gq||[]).filter(q=>q.s===si)).slice(0,1)).slice(0,5);
  shuffle(ks).forEach(k=>{if(qs.length<5)qs.push(termQ(k,u,ks))});
  return shuffle(qs);
}
function miniOpen(u,sec){
  let qs,title;
  if(sec!=null){title=u.secs[sec].h;qs=secQs(u,sec)}else{title="第"+u.no+"講　"+u.title;qs=shuffle(u.quiz).slice(0,5)}
  mt={u:u.no,sec,title,items:qs.map(q=>({q,ch:shuffle(q.c),ans:null}))};
  miniRender();$("#pop").classList.add("on");$("#popBox").scrollTop=0;
}
function miniRender(){
  const dn=mt.items.filter(x=>x.ans!=null),ok=dn.filter(x=>x.ans===ansOf(x.q)).length,n=mt.items.length;
  $("#popBox").innerHTML=`<span class="chip">ミニテスト</span><h4 style="font-size:21px">${esc(mt.title)}</h4><p class="rd">${n}問をいっぺんに。答えをタップしよう。</p>`+
   mt.items.map((x,k)=>{const q=x.q,A=ansOf(q),d=x.ans!=null;
    return `<div class="mtq">${q.f?`<div class="qfig fig">${q.f}</div>`:""}<p class="q">${k+1}. ${esc(q.q)}</p><div class="choices">${x.ch.map((c,j)=>{let cl="";if(d){if(c===A)cl="ok";else if(c===x.ans)cl="ng"}return `<button class="${cl}" data-mt="${k}:${j}" ${d?"disabled":""}><b>${"アイウエ"[j]}</b>${esc(c)}</button>`}).join("")}</div>${d?`<div class="fb ${x.ans===A?"ok":"ng"}"><strong>${x.ans===A?"⭕ 正解！":"✖ 正解は「"+esc(A)+"」"}</strong><br>${expl(q)}</div>`:""}</div>`}).join("")+
   (dn.length===n?`<div class="card" style="text-align:center;margin-top:12px"><div class="score">${ok} / ${n}</div><p>${ok===n?"全問正解！すばらしい！":ok>=n*0.6?"いい調子！":"説明をもう一度読んでみよう。"}</p></div>`:"")+
   `<div class="row" style="justify-content:flex-end;margin-top:10px">${dn.length===n?`<button class="btn" data-act="mini" ${mt.sec!=null?`data-sec="${mt.sec}"`:""}>別の問題でもう一度</button>`:""}<button class="btn fill" data-act="close">とじる</button></div>`;
}

/* ----- 語句ポップ ----- */
function popTerm(k){
  const t=TERMS[k];if(!t)return;
  $("#popBox").innerHTML=`<span class="chip ${t.c}">${t.c}</span><h4>${esc(k)}</h4><p class="rd">${esc(t.r)}</p><p>${esc(t.d)}</p>${t.tip?`<div class="exam">${esc(t.tip)}</div>`:""}${t.rel?`<div class="dl"><b>あわせて見よう</b><div class="rels">${t.rel.filter(x=>TERMS[x]).map(x=>`<button class="relb" data-k="${esc(x)}">${esc(x)}</button>`).join("")}</div></div>`:""}<div class="row" style="justify-content:flex-end;margin-top:10px"><button class="btn fill" data-act="close">とじる</button></div>`;
  $("#pop").classList.add("on");
}

/* ----- 4択テスト・用語 ----- */
let qz=null;
function quizStart(){const u=UNITS[st.u],src=st.m==="jisa"?u.jq.filter(q=>q.lv===jl):st.m==="map"?shuffle(mapQs(u)).slice(0,10):st.m==="graph"?u.gq:u.quiz;qz={items:(st.m==="jisa"?src:shuffle(src)).map(q=>({q,ch:shuffle(q.c),ans:null})),i:0};}
function quizView(){
  const u=UNITS[st.u];if(!qz)quizStart();
  const lv=st.m==="jisa"?`<div class="jlv" role="tablist" aria-label="問題の段階">${JLV.map((t,i)=>`<button role="tab" aria-selected="${i===jl}" data-jl="${i}">${t}<small>${u.jq.filter(q=>q.lv===i).length}問</small></button>`).join("")}</div><p class="howto">答えると、計算の手順と図が出ます。紙に式を書きながら、ゆっくり解きましょう。サマータイム（夏だけ時刻を1時間進めるしくみ）は考えません。</p>`:"";
  if(qz.i>=qz.items.length){const ok=qz.items.filter(x=>x.ans===ansOf(x.q)).length,n=qz.items.length;
    return head(u)+lv+`<section class="card" style="text-align:center"><div class="score">${ok} / ${n}</div><p>${ok===n?"全問正解！すばらしい！":ok>=n*.7?"よくできました！まちがえたところを見直そう。":"説明にもどって、もう一度ためそう。"}</p><div class="row" style="justify-content:center"><button class="btn fill" data-act="qretry">もう一度</button><button class="btn" data-m="flow">説明にもどる</button></div></section>`}
  const x=qz.items[qz.i],q=x.q,A=ansOf(q),d=x.ans!=null,n=qz.items.length;
  return head(u)+lv+`<section class="card"><div class="qhead"><span>第${qz.i+1}問 / ${n}</span><span>正解 ${qz.items.filter(y=>y.ans===ansOf(y.q)).length}</span></div><div class="bar"><i style="width:${qz.i/n*100}%"></i></div>${q.f?`<div class="qfig fig">${q.f}</div>`:""}<p class="q">${esc(q.q)}</p><div class="choices">${x.ch.map((c,j)=>{let cl="";if(d){if(c===A)cl="ok";else if(c===x.ans)cl="ng"}return `<button class="${cl}" data-q="${j}" ${d?"disabled":""}><b>${"アイウエ"[j]}</b>${esc(c)}</button>`}).join("")}</div>${d?`<div class="fb ${x.ans===A?"ok":"ng"}"><strong>${x.ans===A?"⭕ 正解！":"✖ 正解は「"+esc(A)+"」"}</strong><br>${expl(q)}</div><div class="row" style="justify-content:flex-end"><button class="btn fill" data-act="qnext">${qz.i+1>=n?"結果を見る":"つぎへ"}</button></div>`:""}</section>`;
}
function termsView(){const u=UNITS[st.u],ks=unitKeys(u);
  return head(u)+`<p class="howto">タップすると説明が出ます。この講で出てきた語句です。</p><div class="terms">${ks.map(k=>`<button data-k="${esc(k)}">${esc(k)}<small>${esc(TERMS[k].r)}</small></button>`).join("")}</div>`}

function burst(el){const r=el.getBoundingClientRect();"⚡🎉✨⭐".split("").forEach((c,k)=>{const b=document.createElement("span");b.className="burst";b.textContent=c;b.style.left=(r.left+r.width/2)+"px";b.style.top=(r.top)+"px";b.style.setProperty("--dx",(k-1.5)*50+"px");b.style.setProperty("--dy","-70px");document.body.appendChild(b);setTimeout(()=>b.remove(),950)})}

/* ----- 音声解説 ----- */
let vo=null,voAudio=null,voNext=null;
const SYN=window.speechSynthesis;
function voStop(){if(voAudio){voAudio.onended=voAudio.onerror=null;voAudio.pause();voAudio=null}if(SYN)SYN.cancel();clearTimeout(voStop.t)}
function voOpen(si){
  const u=UNITS[st.u],s=u.secs[si];
  vo={u:u.no,si,sents:s.vo||sentences(s),fg:-1,i:-1,pops:[],play:true};
  $("#vo").innerHTML=`<div class="voin"><div class="vohead"><h4>${s.vo?"🎀 四国めたんの解説　":"🔊 "}${esc(s.h)}</h4><button class="btn fill" data-act="voclose">とじる</button></div><div class="vobar"><i id="vobar" style="width:0"></i></div><div id="vofig"></div><div class="vosub" id="vosub"></div><div class="voctl"><button class="btn" data-act="voprev">⏮ もどる</button><button class="btn fill" data-act="voplay" id="voplay">⏸ 一時停止</button><button class="btn" data-act="vonext">つぎへ ⏭</button></div><div class="vopops" id="vopops"></div>${s.vo?"":figs(s)+(s.tbl||"")}<p class="credit">${s.vo?"音声：VOICEVOX:四国めたん（音声が出ないときは、この端末の読み上げ機能を使います）":"音声：この端末の読み上げ機能を使います"}</p></div>`;
  $("#vo").classList.add("on");voGo(0);
}
function voClose(){voStop();$("#vo").classList.remove("on");vo=null}
function voGo(i){
  if(!vo)return;voStop();
  if(i>=vo.sents.length){$("#vosub").innerHTML="🎉 おしまい。つぎは、ミニテストにちょうせんしよう！";$("#vobar").style.width="100%";vo.play=false;$("#voplay").textContent="▶ もう一度";vo.i=vo.sents.length;return}
  i=Math.max(0,i);vo.i=i;const s=vo.sents[i];
  $("#vosub").innerHTML=(s.label?`<span class="chip">${s.label}</span><br>`:"")+fmt(s.t);
  if(s.f!=null&&s.f!==vo.fg){vo.fg=s.f;const z=UNITS.find(u=>u.no===vo.u).secs[vo.si],f=(z.figs||[]).concat(z.ill||[])[s.f];$("#vofig").innerHTML=f?`<p>${fmt(f.cap)}</p>`+(f.b?mapSvg(f):f.svg):""}
  $("#vobar").style.width=(i/vo.sents.length*100)+"%";
  (s.t.match(/\[\[(.+?)\]\]|\(\((.+?)\)\)/g)||[]).forEach(m=>{const x=m.slice(2,-2).split("=");const k=x[1]||stripF(x[0]);if(TERMS[k]&&!vo.pops.includes(k)){vo.pops.push(k);const t=TERMS[k];$("#vopops").insertAdjacentHTML("afterbegin",`<div class="vopop"><b>${esc(k)}</b><small>${esc(t.r)}</small><p>${esc(short(t.d))}</p></div>`)}});
  if(vo.play)voSpeak(s,i);
}
function voSpeak(s,i){
  const txt=sayText(s.t),next=()=>{if(vo&&vo.play)voGo(vo.i+1)};
  const tts=()=>{
    if(SYN&&window.SpeechSynthesisUtterance){const ut=new SpeechSynthesisUtterance(txt);ut.lang="ja-JP";ut.rate=.95;ut.onend=next;ut.onerror=()=>{voStop.t=setTimeout(next,Math.max(2000,txt.length*180))};SYN.cancel();SYN.speak(ut)}
    else voStop.t=setTimeout(next,Math.max(2000,txt.length*180))};
  if(!UNITS.find(u=>u.no===vo.u).secs[vo.si].vo)return tts();
  const src=x=>(window.VOICE_BASE||"voice/")+x.n+".mp3",a=voNext&&voNext.dataset.n===s.n?voNext:new Audio(src(s));voAudio=a;a.onended=next;voNext=null;
  const w=vo.sents[i+1];if(w){voNext=new Audio(src(w));voNext.preload="auto";voNext.dataset.n=w.n}
  const fb=()=>{if(voAudio===a){voAudio=null;tts()}};a.onerror=fb;const pr=a.play();if(pr&&pr.catch)pr.catch(fb);
}

/* ----- 描画 ----- */
function render(){
  const u=UNITS[st.u];if(!hasM(u,st.m))st.m="flow";
  renderTabs();
  $("#view").innerHTML=st.m==="flow"?flow(u):st.m==="terms"?termsView():quizView();
  document.title=`第${u.no}講 ${u.title}｜${C.title}｜江原予備校`;
  document.body.classList.toggle("sheet",st.sheet&&st.m==="flow");
  $("#fabSheet").classList.toggle("hide",st.m!=="flow");
  $("#fabSheet").textContent=st.sheet?"赤シート OFF":"赤シート ON";
  try{history.replaceState(null,"","#u"+u.no+"-"+st.m)}catch(e){}
}

function go(u,m){st.u=u;st.m=m;qz=null;render();window.scrollTo(0,0)}

document.addEventListener("click",e=>{
  const t=e.target,c=s=>t.closest(s);
  let b;
  if(b=c("[data-u]")){go(+b.dataset.u,"flow");return}
  if(b=c("[data-ch]")){go(UNITS.findIndex(u=>u.ch===+b.dataset.ch),"flow");return}
  if(b=c("[data-jl]")){jl=+b.dataset.jl;go(st.u,"jisa");return}
  if(b=c("[data-m]")){go(st.u,b.dataset.m);return}
  if(b=c(".wbc")){wbPick(c(".wb"),b);return}
  if(b=c(".wbs")){wbPut(c(".wb"),b);return}
  if(b=c("[data-act='wbcheck']")){wbCheck(c(".wb"));return}
  if(b=c("[data-act='wbreset']")){wbReset(c(".wb"));return}
  if(b=c(".rs,.gl")){const k=b.dataset.k;if(document.body.classList.contains("sheet")&&b.classList.contains("rs")&&!b.classList.contains("open")){b.classList.add("open");return}if(c("#vosub"))return;popTerm(k);return}
  if(b=c("[data-k]")){popTerm(b.dataset.k);return}
  if(b=c("[data-mt]")){const [k,j]=b.dataset.mt.split(":").map(Number),x=mt.items[k];if(x.ans==null){x.ans=x.ch[j];miniRender()}return}
  if(b=c("[data-q]")){const x=qz.items[qz.i];if(x.ans==null){x.ans=x.ch[+b.dataset.q];$("#view").innerHTML=quizView()}return}
  if(b=c("[data-act]")){
    const a=b.dataset.act,u=UNITS[st.u];
    if(a==="close")$("#pop").classList.remove("on");
    else if(a==="mini")miniOpen(u,b.dataset.sec!=null?+b.dataset.sec:null);
    else if(a==="qnext"){qz.i++;$("#view").innerHTML=quizView();window.scrollTo(0,0)}
    else if(a==="qretry"){quizStart();$("#view").innerHTML=quizView()}
    else if(a==="voice")voOpen(+b.dataset.sec);
    else if(a==="voclose")voClose();
    else if(a==="vonext")voGo(vo.i+1);
    else if(a==="voprev")voGo(vo.i-1);
    else if(a==="voplay"){if(vo.i>=vo.sents.length){vo.pops=[];$("#vopops").innerHTML="";vo.play=true;b.textContent="⏸ 一時停止";voGo(0)}else if(vo.play){vo.play=false;voStop();b.textContent="▶ つづき"}else{vo.play=true;b.textContent="⏸ 一時停止";voGo(vo.i)}}
    return}
  if(t.id==="pop")$("#pop").classList.remove("on");
});
document.addEventListener("keydown",e=>{
  if((e.key==="Enter"||e.key===" ")&&e.target.matches(".rs,.gl")){e.preventDefault();e.target.click()}
  if(e.key==="Escape"){$("#pop").classList.remove("on");if(vo)voClose()}
});
$("#fabSheet").addEventListener("click",()=>{st.sheet=!st.sheet;if(!st.sheet)document.querySelectorAll(".rs.open").forEach(x=>x.classList.remove("open"));render()});
render();

