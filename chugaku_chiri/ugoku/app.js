/* 動く地図：声に合わせて、地図に印をつけ、赤シートをはがす。台本の書き方は README.md */
{
const $=s=>document.querySelector(s),N="①②③④⑤⑥⑦⑧⑨";
const st={u:0,s:0,i:-1,play:false,self:false,rate:1,run:0,op:new Set(),quiz:null,sheet:false};
const store={get(k){try{return JSON.parse(localStorage.getItem("jchiri:ug:"+k))}catch(e){return null}},set(k,v){try{localStorage.setItem("jchiri:ug:"+k,JSON.stringify(v))}catch(e){}}};
const U=()=>UGOKU[st.u],S=()=>U().secs[st.s],plain=t=>t.replace(/\[\[|\]\]/g,"");
const CITY={松江:["k21",485,130],高松:["k21",624,320],高知:["k21",553,453],福岡:["k20",404,159],鹿児島:["k20",423,498],那覇:["k20o",659,164],舞鶴:["k22",415,124],大阪:["k22",436,287],尾鷲:["k22",554,417],金沢:["k23",331,323],松本:["k23",496,378],静岡:["k23",550,575],...CITY2};
const VB={k20:[900,720],k20o:[900,500],k21:[900,656],k22:[900,613],k23:[900,689],k24:[900,649],k25:[900,628],k26:[900,560],asia:[900,618],tounan:[900,645],eu:[900,804],af:[900,850],na:[900,879],us:[900,584],sa:[900,830],oc:[900,583],au:[900,655]};

/* ---- ふりがな・字幕 ---- */
const YR=new RegExp(Object.keys(YOMI).sort((a,b)=>b.length-a.length).join("|"),"g");
const ruby=t=>t.replace(YR,m=>`<ruby>${m}<rt>${YOMI[m]}</rt></ruby>`);
const cap=t=>t.split(/(\[\[.+?\]\][、。]?)/).map(x=>{const m=x.match(/^\[\[(.+?)\]\](.?)$/);return m?`<span class="nb"><span class="k" data-k="${m[1]}">${ruby(m[1])}</span>${m[2]}</span>`:ruby(x)}).join("");

/* ---- 音 ---- */
const A=new Audio();A.preload="auto";let AC=null,clock=null,raf=0;
const VB_=window.VOICE_BASE||"ugoku/voice/";
function tone(f,t0,d,v,type){if(!AC)return;const o=AC.createOscillator(),g=AC.createGain(),t=AC.currentTime+t0;o.type=type||"sine";o.frequency.setValueAtTime(f[0],t);o.frequency.exponentialRampToValueAtTime(f[1],t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(AC.destination);o.start(t);o.stop(t+d)}
const sfx={pin(){tone([900,240],0,.16,.1);tone([240,420],.15,.1,.08)},peel(){tone([300,1100],0,.18,.05,"triangle")},ok(){[523,659,784,1047].forEach((f,i)=>tone([f,f],i*.08,.22,.08,"triangle"))},ng(){tone([260,170],0,.28,.09,"triangle")}};
const wake=()=>{if(!AC){try{AC=new (window.AudioContext||window.webkitAudioContext)()}catch(e){}}if(AC&&AC.state==="suspended")AC.resume()};
/* 声を出す。声が出ないときは、同じ長さの時計で進める */
function speak(t,onTick,onEnd){
  stopVoice();const id=VID(t),c=CUES[id]||{d:Math.max(2,plain(t).length*.17),c:{}},run=++st.run;
  clock={t0:0,at:0,fake:false,on:true,now(){return this.fake?this.at+(this.on?(performance.now()-this.t0)/1000*st.rate:0):A.currentTime}};const ck=clock;
  const end=()=>{if(run!==st.run)return;cancelAnimationFrame(raf);$("#say").classList.remove("talk");clock=null;onEnd&&onEnd()};
  const fake=()=>{if(run!==st.run||ck.fake)return;ck.fake=true;ck.t0=performance.now();ck.on=true};
  A.onended=end;A.onerror=fake;A.src=VB_+id+".mp3";A.playbackRate=st.rate;const p=A.play();if(p&&p.catch)p.catch(e=>{if(e.name!=="AbortError")fake()});
  $("#say").classList.add("talk");
  const tick=()=>{if(run!==st.run)return;const n=ck.now();if(onTick)onTick(n,c);if(ck.fake&&n>=c.d)return end();raf=requestAnimationFrame(tick)};raf=requestAnimationFrame(tick)}
function stopVoice(){st.run++;cancelAnimationFrame(raf);A.onended=A.onerror=null;A.pause();clock=null;$("#say").classList.remove("talk")}
function hold(){if(!clock)return;if(clock.fake){clock.at=clock.now();clock.on=false}else A.pause();$("#say").classList.remove("talk")}
function unhold(){if(!clock)return;if(clock.fake){clock.t0=performance.now();clock.on=true}else{const p=A.play();if(p&&p.catch)p.catch(()=>{})}$("#say").classList.add("talk")}

/* ---- 地図 ---- */
let vb=[0,0,900,720],anim=0,base=null;const mapEl=$("#map");
const px=()=>mapEl.clientWidth||360;
function setMap(m,f){$("#stage").style.setProperty("--ar",VB[m][0]/VB[m][1]);const key=m+(f?"f":"");if(base===key)return;base=key;const F=f||{};
  mapEl.innerHTML=`<g id="lb">${BASES[m].replace(/data-c="([^"]+)" fill="[^"]+"/g,(x,c)=>`data-c="${c}" fill="${F[c]||x.match(/fill="([^"]+)"/)[1]}"`)}</g><g id="la"></g><g id="lp"></g>`;vb=[0,0,...VB[m]];applyVB()}
function applyVB(){mapEl.setAttribute("viewBox",vb.map(x=>x.toFixed(1)).join(" "));const z=vb[2]/px();mapEl.querySelectorAll(".sc").forEach(g=>g.setAttribute("transform",`scale(${z.toFixed(4)})`))}
function cam(to,now){cancelAnimationFrame(anim);const a=vb.slice(),t0=performance.now();if(now||matchMedia("(prefers-reduced-motion:reduce)").matches){vb=to;return applyVB()}
  const f=()=>{const k=Math.min(1,(performance.now()-t0)/750),e=k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2;vb=a.map((x,i)=>x+(to[i]-x)*e);applyVB();if(k<1)anim=requestAnimationFrame(f)};f()}
/* 点が全部入る四角。w＝いちばん寄るときの幅 */
function fit(P,m,w){const [W,H]=VB[m];if(!P.length)return [0,0,W,H];const xs=P.map(p=>p[0]),ys=P.map(p=>p[1]),x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys);
  const ww=Math.min(W,Math.max(w,(x1-x0)*1.75,(y1-y0)*2*W/H)),hh=ww*H/W;return [Math.max(0,Math.min(W-ww,(x0+x1)/2-ww/2)),Math.max(0,Math.min(H-hh,(y0+y1)/2-hh/2)),ww,hh]}
/* 印のことば：重ならない向きをさがす。大きさは画面の px */
function layout(L,to){const z=to[2]/px(),W=px(),H=W*to[3]/to[2],small=W<560,boxes=[],dots=L.map(p=>[(p.x-to[0])/z,(p.y-to[1])/z]);
  const card=!$("#card").classList.contains("on")?null:$("#card").classList.contains("lt")?[0,H*.5,W*.47,H]:[W*.53,H*.5,W,H];
  /* 1回目で仮に置き、あと3回、ほかのことばを見ながら置き直す */
  const ord=[...L.keys()].sort((a,b)=>L[b].cur-L[a].cur);for(let n=0;n<4;n++)ord.forEach(i=>{const p=L[i],cur=p.cur,fs=cur?(small?17:21):(small?12:15.5),sf=cur&&p.sub?(small?12.5:15):0;
    const w=Math.max(p.k.length*fs,(p.sub&&sf?p.sub.length*sf:0))+14,h=fs+9+(sf?sf+5:0),r=(p.ic?(cur?27:small?14:18):9)+3,[X,Y]=dots[i];let best=null;
    [[0,-1],[1,0],[-1,0],[0,1],[1,-1],[-1,-1],[1,1],[-1,1]].forEach(([a,b],o)=>{const cx=X+a*(w/2+(b?0:r)),cy=Y+b*(h/2+r),B=[cx-w/2,cy-h/2,cx+w/2,cy+h/2];
      let c=p.fx&&b<1?90:o*.6;const ov=(q,k)=>{const x=Math.min(B[2],q[2])-Math.max(B[0],q[0]),y=Math.min(B[3],q[3])-Math.max(B[1],q[1]);if(x>0&&y>0)c+=k*(4+x*y/60)};
      boxes.forEach((q,j)=>{if(j!==i)ov(q,3)});if(card)ov(card,2);dots.forEach((d,j)=>{const e=L[j].ic?(small?14:19):9;if(j!==i)ov([d[0]-e,d[1]-e,d[0]+e,d[1]+e],2)});
      c+=(Math.max(0,3-B[0])+Math.max(0,B[2]-W+3)+Math.max(0,3-B[1])+Math.max(0,B[3]-H+3))*3;if(!best||c<best.c)best={c,cx,cy,B}});
    boxes[i]=best.B;Object.assign(p,{w,h,fs,sf,lx:best.cx-X,ly:best.cy-Y})})}
function pinHtml(p,i,cls){const s=p.cur?1.15:px()<560?.56:.74,ic=p.ic&&ICON[p.ic];
  const body=ic?`<g transform="translate(${-24*s} ${-24*s}) scale(${s})"><circle cx="24" cy="24" r="29" fill="#fff" opacity=".88"/>${ic}</g>`:`<circle r="${p.cur?9:6}" fill="#e2384a" stroke="#fff" stroke-width="3"/>`;
  return `<g class="pin ${cls}" data-p="${i}" transform="translate(${p.x} ${p.y})"><g class="sc" transform="scale(${(vb[2]/px()).toFixed(4)})"><circle class="rp" r="6" fill="none" stroke="#e2384a" stroke-width="5"/><g class="dr">${p.fx?ash():""}${body}</g><g transform="translate(${p.lx.toFixed(1)} ${p.ly.toFixed(1)})"><g class="lb"><rect x="${-p.w/2}" y="${-p.h/2}" width="${p.w}" height="${p.h}" rx="8" fill="#fff" stroke="#e2384a" stroke-width="2"/><text y="${-p.h/2+p.fs+1}" font-size="${p.fs}" text-anchor="middle" fill="#c4202f">${p.k}</text>${p.sf?`<text y="${p.h/2-6}" font-size="${p.sf}" text-anchor="middle" fill="#44424b">${p.sub}</text>`:""}</g><g class="sh"><rect x="${-p.w/2}" y="${-p.h/2}" width="${p.w}" height="${p.h}" rx="8" fill="#e2384a" stroke="#fff" stroke-width="2"/><text y="${p.fs*.36}" font-size="${p.fs}" text-anchor="middle" fill="#fff">？</text></g></g></g></g>`}
const ash=()=>Array.from({length:14},(_,i)=>`<circle class="ash" style="--x:${10+i*17%80}px;--y:${-50-i*13%60}px;animation-delay:${i*.14}s" cx="0" cy="-26" r="${8+i%3*4}" fill="${i%3?"#8f8f99":"#f0592a"}"/>`).join("");
const MT=(x,y,d)=>`<g class="mt" style="animation-delay:${d}s"><path d="M${x-19} ${y+14}L${x} ${y-20}L${x+19} ${y+14}Z" fill="#c98552" stroke="#8a4a1e" stroke-width="1.6"/><path d="M${x} ${y-20}l-7 12l7 -4l7 4z" fill="#fff"/></g>`;
const prefPath=n=>{const e=[...mapEl.querySelectorAll("[data-c]")].find(x=>x.dataset.c===n);return e?e.getAttribute("d"):""};
const ARW=`<defs>${["e2384a","1573c9"].map(c=>`<marker id="fa${c}" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="3.2" markerHeight="3.2" orient="auto"><path d="M0 0L10 5L0 10Z" fill="#${c}"/></marker>`).join("")}</defs>`;
const FLOW=([d,c])=>`<path d="${d}" fill="none" stroke="#fff" stroke-width="12" stroke-linecap="round" opacity=".8"/><path class="fl" d="${d}" fill="none" stroke="${c}" stroke-width="7" stroke-linecap="round" marker-end="url(#fa${c.slice(1)})"/>`;
/* i 番目の説明の地図をかく（前の説明の印は、小さくして残す） */
let PINS=[];
function drawMap(i,now){const s=S();
  if(s.cl){const k=s.steps[i].g||s.cl[0],[m]=CITY[k];setMap(m);const L=s.cl.filter(c=>CITY[c][0]===m).map(c=>({k:c,x:CITY[c][1],y:CITY[c][2],cur:c===k?1:0,ic:"",sub:""}));const to=fit([],m);layout(L,to);PINS=L;$("#la").innerHTML=(s.steps[i].fl||[]).length?ARW+s.steps[i].fl.map(FLOW).join(""):"";$("#lp").innerHTML=L.map((p,j)=>pinHtml(p,j,"op old")).join("");return cam(to,now)}
  setMap(s.m,s.f);const x=s.steps[i],L=[],pos=[];let a="";
  s.steps.slice(0,i+1).forEach((q,j)=>{const cur=j===i;if(!cur&&(x.so||q.so))return;/* so＝この説明だけの印 */
    if(cur)(q.pr||[]).forEach(n=>{const d=prefPath(n);if(d)a+=`<path class="hi" d="${d}"/>`});
    if(q.ar)a+=`<path class="${cur?"ar":""}" d="${q.ar}" fill="#fff" fill-opacity="${cur?.75:.35}" stroke="#e2384a" stroke-width="${cur?3:1.5}" stroke-dasharray="8 5"/>`;
    (q.fl||[]).forEach(f=>a+=FLOW(f));
    (q.rv||[]).forEach(n=>a+=`<path d="${RIV[n]}" fill="none" stroke="#fff" stroke-width="${cur?11:0}" stroke-linejoin="round" opacity=".8"/><path class="${cur?"br":""}" pathLength="1" d="${RIV[n]}" fill="none" stroke="#1573c9" stroke-width="${cur?6:3}" stroke-linejoin="round" stroke-linecap="round"/>`);
    (q.ln||[]).forEach(d=>a+=`<path d="${d}" fill="none" stroke="#e2384a" stroke-width="${cur?5:3}" stroke-dasharray="14 8"/>`);
    (q.mt||[]).forEach(([X,Y],n)=>a+=cur&&!now?MT(X,Y,.6+n*.12):MT(X,Y,0).replace('class="mt"',""));
    if(q.br)a+=`<path d="${q.br}" fill="none" stroke="#fff" stroke-width="13" stroke-linecap="round"/><path class="${cur?"br":""}" pathLength="1" d="${q.br}" fill="none" stroke="#e2384a" stroke-width="8" stroke-linecap="round"/>`;
    (q.p||[]).forEach(p=>{const o=L.findIndex(y=>y.x===p[1]&&y.y===p[2]);if(o>=0)L.splice(o,1);L.push({k:p[0],x:p[1],y:p[2],ic:p[3],sub:p[4],cur:cur?1:0,fx:cur&&q.fx})});
    if(cur){(q.p||[]).forEach(p=>pos.push([p[1],p[2]]));(q.mt||[]).forEach(p=>pos.push(p))}});
  if(x.x&&!pos.length)L.forEach(p=>p.cur=0);
  const all=()=>L.length>1?fit(L.map(p=>[p.x,p.y]).concat(pos),s.m,560):fit([],s.m);
  const to=x.fl&&x.z===0?fit([],s.m):x.z===0||!pos.length&&!x.z?all():fit(pos,s.m,x.z||430);if(x.z&&!pos.length){const e=(x.fl||[["M450 300"]])[0][0].match(/-?\d+/g).map(Number),P=[];for(let j=0;j+1<e.length;j+=2)P.push([e[j],e[j+1]]);Object.assign(to,fit(P,s.m,x.z))}
  if(x.il&&(x.p||[]).length){/* 絵カードと印が重ならないように、地図をずらし、カードの左右をえらぶ */
    const [W,H]=VB[s.m];to[0]=Math.max(0,Math.min(W-to[2],to[0]+to[2]*.17));to[1]=Math.max(0,Math.min(H-to[3],to[1]+to[3]*.17));
    const side=lt=>pos.filter(([X,Y])=>{const a=(X-to[0])/to[2],b=(Y-to[1])/to[3];return b>.45&&(lt?a<.52:a>.48)}).length;$("#card").classList.toggle("lt",side(true)<side(false))}
  else $("#card").classList.remove("lt");
  layout(L,to);PINS=L;$("#la").innerHTML=ARW+a;
  $("#lp").innerHTML=L.map((p,j)=>pinHtml(p,j,p.cur?"wait":"op old")).join("");
  $("#lp").querySelectorAll(".wait").forEach(g=>g.style.display=now?"":"none");cam(to,now)}

/* ---- 説明を進める ---- */
function reveal(k){if(st.op.has(k))return;st.op.add(k);let hit=false;
  $("#sub").querySelectorAll(".k").forEach(e=>{if(e.dataset.k===k){e.classList.add("op");hit=true}});
  PINS.forEach((p,j)=>{if(p.cur&&p.k===k){const g=$(`#lp [data-p="${j}"]`);if(g){showPin(g);setTimeout(()=>g.classList.add("op"),st.self?30:330);hit=true}}});if(hit)sfx.peel()}
function showPin(g){if(g.style.display==="none"){g.style.display="";sfx.pin()}}
function step(i,quiet){const s=S(),x=s.steps[i];clearTimeout(step.t);st.quiz=null;document.body.classList.remove("qz");st.sheet=false;st.i=i;st.op=new Set();st.wait=null;$("#peel").classList.remove("on");$("#end").classList.remove("on");$("#start").style.display="none";
  $("#sub").innerHTML=cap(x.t);drawBar();
  $("#card").classList.remove("on");if(x.il){const c=$("#card");c.innerHTML=ILL[x.il];void c.offsetWidth;
    c.classList.add("on")}
  const sc=$("#scene"),old=sc.dataset.k||"",o={baiu:x.baiu,ty:x.ty},key=x.cut?`cut${x.cut}${x.g}${x.baiu}${x.ty}${i}`:x.sc?x.sc+(x.ty||"")+(x.sn||"")+(s.cl?x.g:""):"";
  $("#stage").classList.toggle("clm",!!s.cl);$("#stage").classList.toggle("all",!!x.gs);
  if(key!==old){sc.innerHTML=x.cut?cutScene(s,x.cut[0],x.cut[1],x.g,o):x.sc?SCENES[x.sc](o,x):"";sc.dataset.k=key}sc.classList.toggle("on",!!key);
  $("#graph").innerHTML=x.gs?`<div class="three">${s.cl.map(c=>`<div>${climMini(c,s.mx)}<span${c.length>5?` class="ln"`:""}>${c}</span></div>`).join("")}</div>`:x.g?climSvg(x.g,{mx:s.mx,hl:x.hl,hT:x.hT}):s.cl?`<div class="three">${s.cl.map(c=>`<div>${climMini(c,s.mx)}<span${c.length>5?` class="ln"`:""}>${c}</span></div>`).join("")}</div>`:"";
  if(!x.gs)drawMap(i);
  if(quiet){finishStep();return}
  const names=[...new Set([...x.t.matchAll(/\[\[(.+?)\]\]/g)].map(m=>m[1]).concat(s.cl?[]:(x.p||[]).map(p=>p[0])))];
  const nx=s.steps[i+1];if(nx)fetch(VB_+VID(nx.t)+".mp3").catch(()=>{});
  speak(x.t,(t,c)=>{if(st.wait)return;names.forEach(k=>{if(st.op.has(k)||st.wait)return;const at=c.c[k]??0,isPin=PINS.find(p=>p.cur&&p.k===k);
      if(isPin&&!s.cl&&t>=at-.55){const g=$(`#lp [data-p="${PINS.indexOf(isPin)}"]`);if(g&&t>.35)showPin(g)}
      if(t>=at-.03){if(st.self&&x.t.includes("[["+k+"]]")){st.wait=k;hold();$("#peel").classList.add("on")}else if(t>.3||!isPin)reveal(k)}})},
   ()=>{finishStep();if(st.play)step.t=setTimeout(()=>{if(!st.play)return;i+1<s.steps.length?step(i+1):sectionEnd()},x.sc==="caldera"?1400:650)});
  setPlay(true)}
function finishStep(){$("#sub").querySelectorAll(".k:not(.op)").forEach(e=>e.classList.add("was"));$("#lp")&&$("#lp").querySelectorAll(".wait").forEach(g=>{g.style.display="";g.classList.add("op")})}
function peelNow(){if(!st.wait)return;const k=st.wait;st.wait=null;$("#peel").classList.remove("on");reveal(k);if(st.play)unhold()}
function setPlay(p){st.play=p;$("#play").textContent=p?"一時停止":st.i<0?"▶ はじめる":"▶ つづき"}
function sectionEnd(){setPlay(false);$("#play").textContent="▶ もう一度";const s=S(),q=quizList().length,nx=U().secs[st.s+1];
  if(!s.cl){$("#card").classList.remove("on");$("#scene").classList.remove("on");PINS.forEach(p=>p.cur=0);const to=PINS.length>1?fit(PINS.map(p=>[p.x,p.y]),s.m,560):fit([],s.m);layout(PINS,to);$("#lp").innerHTML=PINS.map((p,j)=>pinHtml(p,j,"op old")).join("");cam(to)}
  $("#end").innerHTML=`<p>おしまい！よくがんばりました。</p><div class="ctl">${q?`<button class="b f" data-a="quiz">${s.cl?"雨温図クイズ":"地図タップクイズ"}（${q}問）</button>`:""}${!s.cl&&PINS.length?`<button class="b" data-a="sheet">赤シートで おさらい</button>`:""}${nx?`<button class="b" data-a="nx">つぎの説明へ</button>`:""}</div>`;$("#end").classList.add("on")}
/* おさらい：地図のことばを、もう一度赤シートでかくす */
function review(){st.sheet=true;$("#lp").querySelectorAll(".pin").forEach(g=>g.classList.add("cov"));$("#sub").innerHTML="赤シートをタップすると、1まいずつ、はがれます。何と書いてあったかな？"}

/* ---- クイズ ---- */
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
function quizList(){const s=S();if(s.cl)return s.cl.map(k=>({k,t:s.cq[k]}));const o=[];s.steps.forEach(x=>(x.p||[]).forEach(p=>{if(p[5]&&!o.some(y=>y.x===p[1]&&y.y===p[2]))o.push({k:p[0],x:p[1],y:p[2],ic:p[3],sub:p[4],t:p[5]})}));return o.length>1||(s.dq&&o.length)?o:[]}
const say1=k=>COMMON[k][Math.floor(Math.random()*COMMON[k].length)];
function quizStart(){clearTimeout(step.t);stopVoice();setPlay(false);const s=S(),all=quizList();st.quiz={L:shuffle(all).slice(0,6),all,i:-1,ok:0,miss:0,lock:true};document.body.classList.add("qz");$("#end").classList.remove("on");$("#card").classList.remove("on");$("#scene").classList.remove("on");$("#scene").dataset.k="";$("#peel").classList.remove("on");st.wait=null;
  const t=COMMON[s.cl?"cstart":"qstart"][0];$("#sub").innerHTML=cap(t);quizBoard();speak(t,null,quizNext)}
function quizBoard(){const s=S(),q=st.quiz;if(s.cl){$("#stage").classList.add("clm","all");q.G=shuffle(s.cl);$("#graph").innerHTML=`<div class="three">${q.G.map(k=>`<button data-g="${k}" aria-label="雨温図">${climMini(k,s.mx)}？</button>`).join("")}</div>`;return}
  setMap(s.m,s.f);q.C=q.all.map(p=>({...p})).concat((s.dq||[]).map(d=>({k:"",x:d[0],y:d[1]})));$("#la").innerHTML="";cam(fit(q.C.map(p=>[p.x,p.y]),s.m,420));quizDots()}
function quizDots(){const q=st.quiz,z=(vb[2]/px()).toFixed(4);$("#lp").innerHTML=q.C.map((p,j)=>`<g class="cd" data-c="${j}" transform="translate(${p.x} ${p.y})"><g class="sc" transform="scale(${z})"><circle r="24" fill="transparent"/><circle r="${px()<560?12:16}" fill="#fff" stroke="#e2384a" stroke-width="4"/><text y="6" font-size="17" text-anchor="middle" fill="#e2384a">？</text></g></g>`).join("")}
function quizNext(){const q=st.quiz;if(!q)return;q.i++;q.miss=0;if(q.i>=q.L.length)return quizEnd();const x=q.L[q.i];q.lock=false;if(S().cl){if(q.i)quizBoard()}else quizDots();
  $("#sub").innerHTML=`<small>第${q.i+1}問／${q.L.length}</small><br>`+ruby(x.t);speak(x.t)}
function quizHit(good,el,x){const q=st.quiz;if(q.lock)return;
  if(good){q.lock=true;if(!q.miss)q.ok++;sfx.ok();confetti(el);const t=say1("ok");$("#sub").innerHTML=`<b style="color:var(--red)">正解！</b>　${ruby(x.k)}${x.sub?"（"+ruby(x.sub)+"）":""}`;quizShow(x);speak(t,null,()=>setTimeout(()=>st.quiz===q&&quizNext(),900))}
  else{q.miss++;sfx.ng();el.classList.remove("sk","ng");void el.getBoundingClientRect();el.classList.add(S().cl?"ng":"sk");
    if(q.miss>=2){q.lock=true;$("#sub").innerHTML=`答えは、ここです。<b style="color:var(--red)">${ruby(x.k)}</b>`;quizShow(x);speak(COMMON.show[0],null,()=>setTimeout(()=>st.quiz===q&&quizNext(),1100))}
    else speak(say1("ng"))}}
function quizShow(x){if(S().cl){document.querySelectorAll("#graph button").forEach(b=>{if(b.dataset.g===x.k){b.classList.add("ok");b.lastChild.textContent=x.k}});return}
  const j=st.quiz.C.findIndex(p=>p.x===x.x&&p.y===x.y),L=[{...x,cur:1}];layout(L,vb);PINS=L;const g=$(`#lp [data-c="${j}"]`);if(g)g.outerHTML=pinHtml(L[0],0,"");setTimeout(()=>{const p=$("#lp .pin");if(p)p.classList.add("op")},350)}
function quizEnd(){const q=st.quiz,n=q.L.length,all=q.ok===n,key=U().no+"-"+st.s;const b=store.get(key);if(!b||q.ok/n>b)store.set(key,q.ok/n);tabs();
  const t=COMMON[all?"perfect":"fin"][0];$("#sub").innerHTML=cap(t);speak(t);if(all)confetti($("#stage"));
  $("#end").innerHTML=`<div class="star">${"★".repeat(q.ok)}<span style="opacity:.3">${"★".repeat(n-q.ok)}</span></div><p>${n}問中 ${q.ok}問、1回で正解</p><div class="ctl"><button class="b f" data-a="quiz">もう一度クイズ</button><button class="b" data-a="again">説明を見る</button>${U().secs[st.s+1]?`<button class="b" data-a="nx">つぎの説明へ</button>`:""}</div>`;$("#end").classList.add("on");st.quiz=null;document.body.classList.remove("qz")}
function confetti(el){if(matchMedia("(prefers-reduced-motion:reduce)").matches)return;const r=el.getBoundingClientRect();for(let i=0;i<26;i++){const c=document.createElement("i");c.className="cf";c.style.cssText=`left:${r.left+r.width/2}px;top:${r.top+r.height/2}px;background:${["#e2384a","#ffb84d","#2fa36b","#2f7fd6","#ff8fb0"][i%5]};--x:${Math.random()*320-160}px;--y:${Math.random()*300-190}px`;document.body.append(c);setTimeout(()=>c.remove(),1300)}}

/* ---- 画面 ---- */
function tabs(){$("#units").innerHTML=UGOKU.map((u,i)=>`<button role="tab" data-u="${i}" aria-selected="${i===st.u}">${u.title}</button>`).join("");
  $("#secs").innerHTML=U().secs.map((s,i)=>`<button role="tab" class="${s.cl?"cl":""}" data-s="${i}" aria-selected="${i===st.s}">${N[i]} ${s.h.replace(/（.*/,"")}${store.get(U().no+"-"+i)===1?" ★":""}</button>`).join("");
  for(const id of ["#units","#secs"]){const p=$(id),a=p.querySelector("[aria-selected=true]");p.scrollLeft=a.offsetLeft-p.offsetLeft-16}$("#back").href="index.html#u"+U().no+"-flow"}
function drawBar(){$("#bar").innerHTML=S().steps.map((_,i)=>`<button data-i="${i}" class="${i<st.i?"d":i===st.i?"n":""}" aria-label="${i+1}番目の説明"><i></i></button>`).join("")}
function open(u,s){clearTimeout(step.t);stopVoice();st.quiz=null;document.body.classList.remove("qz");st.sheet=false;st.u=u;st.s=s;st.i=-1;st.wait=null;tabs();base=null;const x=S();
  $("#stage").classList.toggle("clm",!!x.cl);$("#stage").classList.toggle("all",!!x.cl);$("#scene").classList.remove("on");$("#scene").dataset.k="";$("#card").classList.remove("on");$("#peel").classList.remove("on");$("#end").classList.remove("on");
  $("#graph").innerHTML=x.cl?`<div class="three">${x.cl.map(c=>`<div>${climMini(c,x.mx)}${c}</div>`).join("")}</div>`:"";
  if(!x.cl){drawMap(0,true)}$("#sub").innerHTML=ruby(`${N[s]} ${x.h}`)+"<br><small>「はじめる」をおすと、四国めたんの説明が始まります。</small>";$("#start").style.display="";setPlay(false);drawBar();
  try{history.replaceState(null,"",`#u${U().no}-${s+1}`)}catch(e){}}
function toggle(){wake();if(st.quiz)return;const n=S().steps.length;if(st.i<0||(!st.play&&$("#end").classList.contains("on")))return st.sheet=false,step(0);
  if(st.play){setPlay(false);clearTimeout(step.t);hold()}else{setPlay(true);if(clock){if(!st.wait)unhold()}else st.i+1<n?step(st.i+1):sectionEnd()}}
document.addEventListener("click",e=>{const c=s=>e.target.closest(s);let b;wake();
  if(b=c("[data-u]"))return open(+b.dataset.u,0);if(b=c("[data-s]"))return open(st.u,+b.dataset.s);
  if(c("#start")||c("#play"))return toggle();
  if(b=c("#bar [data-i]"))return step(+b.dataset.i);
  if(c("#prev")){return st.quiz?0:step(Math.max(0,st.i-1))}
  if(c("#next")){if(st.quiz)return;return st.i+1<S().steps.length?step(st.i+1):(stopVoice(),finishStep(),sectionEnd())}
  if(b=c("#self")){st.self=!st.self;b.setAttribute("aria-pressed",st.self);b.textContent=st.self?"自分でめくる：オン":"自分でめくる";if(!st.self)peelNow();return}
  if(b=c("#rate")){st.rate=st.rate===1?1.25:st.rate===1.25?.8:1;if(clock&&clock.fake){clock.at=clock.now();clock.t0=performance.now()}A.playbackRate=st.rate;b.textContent=`速さ ${st.rate}倍`;return}
  if(c("#peel"))return peelNow();if(c("#quit"))return open(st.u,st.s);
  if(b=c("[data-a]")){const a=b.dataset.a;if(a==="quiz")quizStart();if(a==="sheet")review();if(a==="nx"){open(st.u,st.s+1);step(0);scrollTo({top:0,behavior:"smooth"})}if(a==="again")step(0);return}
  if(st.quiz&&!st.quiz.lock){const q=st.quiz,x=q.L[q.i];
    if(b=c("[data-g]"))return quizHit(b.dataset.g===x.k,b,x);
    if(c("#map")){const r=mapEl.getBoundingClientRect(),k=r.width/vb[2];let m=null;q.C.forEach((p,j)=>{const d=Math.hypot(r.left+(p.x-vb[0])*k-e.clientX,r.top+(p.y-vb[1])*k-e.clientY);if(d<48&&(!m||d<m.d))m={d,j,p}});if(m){const g=$(`#lp [data-c="${m.j}"]`);if(g)quizHit(m.p.x===x.x&&m.p.y===x.y,g,x)}}return}
  if(st.sheet&&(b=c(".pin"))){b.classList.remove("cov","old");b.classList.add("op");sfx.peel();return}
  if(st.wait&&(c(".k")||c(".pin")))peelNow();
});
document.addEventListener("keydown",e=>{if(e.target.closest("button,a")&&(e.key===" "||e.key==="Enter"))return;if(e.key===" "){e.preventDefault();st.wait?peelNow():toggle()}else if(e.key==="ArrowRight")$("#next").click();else if(e.key==="ArrowLeft")$("#prev").click()});
let rz;addEventListener("resize",()=>{clearTimeout(rz);rz=setTimeout(()=>{if(st.quiz){if(!S().cl){applyVB();if(!st.quiz.lock)quizDots()}}else if(!S().cl&&PINS.length){layout(PINS,vb);applyVB()}},150)});
const h=(location.hash||"").match(/^#u(\d+)(?:-(\d+))?$/),ui=h?UGOKU.findIndex(u=>u.no==h[1]):-1;
open(Math.max(0,ui),ui>=0&&h[2]&&UGOKU[ui].secs[h[2]-1]?h[2]-1:0);
window.__ug={st,step,open,quizStart,sectionEnd,stopVoice,review};
}
