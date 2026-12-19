/* 中学数学「面積と体積」GAMBA：例題の音声ポップ解説（動く図つき）  VOICEVOX:四国めたん
   vx_data.js が window.VXM={例題タイトル:{title,q,steps:[{b,say,a,r,clr,quiz,f}]}} を入れる。
   f は図の場面 {k:'場面名',…}。その STEP に入ると図が動き出す（f がない STEP は前の図のまま）。 */
(function(){
const D=window.VXM||{};
const css=`
.vxb{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:10px 0 12px;padding:8px 12px;border:2px solid #f5a3c7;border-radius:14px;background:linear-gradient(135deg,#fff0f6,#fff9db)}
.vxb .ava,.vxp .ava{width:38px;height:38px;border-radius:50%;background:#e64980;color:#fff;font-weight:700;display:flex;align-items:center;justify-content:center;font-size:11px;letter-spacing:-.05em;flex:0 0 auto;box-shadow:0 2px 0 #a61e4d}
.vxb .t{font-weight:700;color:#a61e4d;font-size:.95em}
.vxb button,.vxp button{font-family:inherit;font-size:.92em;font-weight:700;border:none;border-radius:999px;padding:7px 14px;cursor:pointer;background:#e64980;color:#fff;box-shadow:0 2px 0 #a61e4d}
.vxb button:active,.vxp button:active{transform:translateY(2px);box-shadow:none}
.vxb .cr{font-size:10.5px;color:#868e96;margin-left:auto}
.vxo{position:fixed;inset:0;background:rgba(30,41,59,.55);z-index:9999;display:flex;align-items:center;justify-content:center;padding:10px;animation:vxfade .2s}
@keyframes vxfade{from{opacity:0}to{opacity:1}}
.vxp{background:#fff;border-radius:20px;width:min(980px,100%);max-height:96vh;overflow:auto;box-shadow:0 20px 60px rgba(0,0,0,.35);border:3px solid #f5a3c7;animation:vxin .35s cubic-bezier(.3,1.5,.6,1);font-family:'BIZ UDPGothic','BIZ UDP Gothic','Meiryo',sans-serif;color:#1e293b}
@keyframes vxin{from{transform:scale(.8);opacity:0}to{transform:scale(1);opacity:1}}
.vxp .hd{display:flex;align-items:center;gap:10px;padding:10px 14px;background:linear-gradient(135deg,#fff0f6,#fff9db);border-bottom:1px solid #fcc2d7;position:sticky;top:0;z-index:2}
.vxp .hd .tt{font-weight:700;color:#a61e4d;flex:1;line-height:1.35}
.vxp .hd .x{background:#fff;color:#a61e4d;border:1.5px solid #f5a3c7;box-shadow:none;padding:4px 11px}
.vxp.play .hd .ava{animation:vxbob .5s ease-in-out infinite alternate}
@keyframes vxbob{from{transform:translateY(0)}to{transform:translateY(-4px)}}
.vxp .qq{margin:12px 14px 0;padding:10px 14px;border-radius:12px;background:#dbeafe;color:#1a56a0;font-weight:700;font-size:1.05em;line-height:1.9}
.vxp .bd{margin:10px 14px 0;padding:12px 14px;min-height:96px;border-radius:12px;background:#24423a;color:#f8f9fa;font-size:1.22em;line-height:2.05;box-shadow:inset 0 0 0 4px #8d6e4a}
.vxp .bd .ln{padding:2px 8px;border-radius:8px;transition:background .3s}
.vxp .bd .ln.now{background:rgba(255,236,153,.18);box-shadow:inset 3px 0 0 #ffd43b}
.vxp .bd .ln.pop{animation:vxpop .45s cubic-bezier(.3,1.7,.6,1)}
@keyframes vxpop{0%{transform:scale(.6);opacity:0}100%{transform:scale(1);opacity:1}}
.vxp .bd .y{color:#ffd43b;font-weight:700}.vxp .bd .p{color:#ff8fab;font-weight:700}.vxp .bd .c{color:#74c0fc;font-weight:700}.vxp .bd .g{color:#8ce99a;font-weight:700}
.vxp .bd .ans{display:inline-block;margin-top:4px;padding:2px 12px;border:2px solid #ffd43b;border-radius:10px;color:#ffd43b;font-weight:700}
.vxp .bd .sm{font-size:.8em;opacity:.9}
.vxp .vf{display:inline-flex;flex-direction:column;vertical-align:middle;text-align:center;line-height:1.08;margin:0 .14em;font-size:.92em}
.vxp .vf>span{display:block;padding:0 .2em}
.vxp .vf>span:first-child{border-bottom:2px solid currentColor}
.vxp .bub{margin:10px 14px 0;background:#fff;border:1.5px solid #fcc2d7;border-radius:14px;padding:9px 13px;font-size:1.02em;line-height:1.85;min-height:3.8em;position:relative}
.vxp .bub:before{content:'';position:absolute;top:-9px;left:22px;border:8px solid transparent;border-bottom-color:#fcc2d7;border-top:0}
.vxp .bub .rest{color:#c9ced6}
.vxp .qz{margin:8px 14px 0;display:none;gap:8px;flex-wrap:wrap;align-items:center}
.vxp .qz.on{display:flex;animation:vxpop .4s cubic-bezier(.3,1.7,.6,1)}
.vxp .qz .k{font-weight:700;color:#d9480f;width:100%;font-size:.95em}
.vxp .qz button{background:#fff;color:#1a56a0;border:2px solid #74c0fc;box-shadow:0 2px 0 #74c0fc;font-size:1.05em}
.vxp .qz button.ok{background:#d3f9d8;border-color:#40c057;color:#2b8a3e}
.vxp .qz button.ng{background:#ffe3e3;border-color:#fa5252;color:#c92a2a;animation:vxshake .35s}
@keyframes vxshake{25%{transform:translateX(-5px)}75%{transform:translateX(5px)}}
.vxp .qz .hint{width:100%;color:#c92a2a;font-size:.92em}
.vxp .ctl{display:flex;align-items:center;gap:7px;flex-wrap:wrap;padding:10px 14px 4px}
.vxp .ctl .g{background:#fff;color:#a61e4d;border:1.5px solid #f5a3c7;box-shadow:none}
.vxp .dots{display:flex;gap:5px;margin-left:auto;flex-wrap:wrap}
.vxp .dots i{width:10px;height:10px;border-radius:50%;background:#fcc2d7;cursor:pointer}
.vxp .dots i.on{background:#e64980;transform:scale(1.3)}
.vxp .bar{height:4px;background:#fcc2d7;border-radius:2px;margin:4px 14px 0;overflow:hidden}
.vxp .bar b{display:block;height:100%;width:0;background:#e64980}
.vxp .ft{display:flex;align-items:center;gap:8px;padding:8px 14px 12px}
.vxp .ft .cr{font-size:10.5px;color:#868e96;margin-left:auto}
.vxp .try{display:none;background:#16a34a;box-shadow:0 2px 0 #0f7a36}
.vxp .try.on{display:inline-block;animation:vxpop .45s cubic-bezier(.3,1.7,.6,1)}

.vxp .stg{display:grid;grid-template-columns:minmax(0,1.05fr) minmax(0,1fr);gap:10px;margin:10px 14px 0;align-items:start}
@media(max-width:720px){.vxp .stg{grid-template-columns:1fr}}
.vxp .stg .bd{margin:0}
.vxp .fg{background:#fff;border:2px solid #d0ebff;border-radius:12px;padding:6px;text-align:center}
.vxp .fg svg{width:100%;height:auto;max-height:46vh;border:none;background:#fff}
.vxp .fg .fi{font-size:1em;line-height:2;color:#1e293b;text-align:left;padding:2px 8px}
.vxp .fg .fi b{color:#e64980}
.vxp .fg .fc{display:flex;gap:8px;align-items:center;justify-content:center;flex-wrap:wrap;margin-top:4px}
.vxp .fg .fc button{background:#fff;color:#1971c2;border:1.5px solid #74c0fc;box-shadow:none;padding:4px 12px;font-size:.9em}
.vxp .fg .fc label{font-weight:700;color:#1971c2;font-size:.95em;display:flex;align-items:center;gap:6px}
.vxp .fg .fc input[type=range]{width:180px}
.vxp .fi .vf,.vxp .bd .vf{font-size:.92em}
`;
const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
const base=(document.currentScript&&document.currentScript.src)||'';
const LIB=base.replace(/[^\/]*$/,'');
const esc=t=>t.replace(/&/g,'&amp;').replace(/</g,'&lt;');
/* ===== 図のしくみ ===== */
const K={ink:'#343a40',fill:'#d0ebff',fill2:'#a5d8ff',red:'#e03131',blue:'#1971c2',or:'#e8590c',pink:'#e64980',grn:'#2f9e44',gray:'#adb5bd',pale:'#f1f3f5',yel:'#fab005'};
const rad=d=>d*Math.PI/180;
const pt=(cx,cy,r,a)=>[cx+r*Math.cos(rad(a)),cy+r*Math.sin(rad(a))];
const f1=v=>Math.round(v*10)/10;
function secD(cx,cy,r,a0,a1){if(a1-a0>=359.99)return `M${f1(cx-r)},${f1(cy)} a${r},${r} 0 1 0 ${2*r},0 a${r},${r} 0 1 0 ${-2*r},0Z`;const s=pt(cx,cy,r,a0),e=pt(cx,cy,r,a1);return `M${f1(cx)},${f1(cy)} L${f1(s[0])},${f1(s[1])} A${r},${r} 0 ${a1-a0>180?1:0} 1 ${f1(e[0])},${f1(e[1])}Z`}
function arcD(cx,cy,r,a0,a1){if(a1-a0>=359.99)return `M${f1(cx-r)},${f1(cy)} a${r},${r} 0 1 0 ${2*r},0 a${r},${r} 0 1 0 ${-2*r},0`;const s=pt(cx,cy,r,a0),e=pt(cx,cy,r,a1);return `M${f1(s[0])},${f1(s[1])} A${r},${r} 0 ${a1-a0>180?1:0} 1 ${f1(e[0])},${f1(e[1])}`}
const sec=(cx,cy,r,a0,a1,fl,sk,sw,ex)=>`<path d="${secD(cx,cy,r,a0,a1)}" fill="${fl||K.fill}" stroke="${sk||'none'}" stroke-width="${sw||1}" ${ex||''}/>`;
const arc=(cx,cy,r,a0,a1,sk,sw,ex)=>`<path d="${arcD(cx,cy,r,a0,a1)}" fill="none" stroke="${sk}" stroke-width="${sw||3}" stroke-linecap="round" ${ex||''}/>`;
const L=(x1,y1,x2,y2,c,w,da)=>`<line x1="${f1(x1)}" y1="${f1(y1)}" x2="${f1(x2)}" y2="${f1(y2)}" stroke="${c||K.ink}" stroke-width="${w||2}" stroke-linecap="round" ${da?`stroke-dasharray="${da}"`:''}/>`;
const T=(x,y,s,c,sz,an,w)=>`<text x="${f1(x)}" y="${f1(y)}" fill="${c||K.ink}" font-size="${sz||15}" text-anchor="${an||'middle'}" font-weight="${w||700}" ${c==='#fff'?'':'paint-order="stroke" stroke="#fff" stroke-width="4" stroke-linejoin="round"'}>${s}</text>`;
const Ci=(cx,cy,r,fl,sk,sw,ex)=>`<circle cx="${f1(cx)}" cy="${f1(cy)}" r="${f1(r)}" fill="${fl||'none'}" stroke="${sk||'none'}" stroke-width="${sw||2}" ${ex||''}/>`;
const cl=(v,a,b)=>Math.max(a,Math.min(b,v));
const sg=(t,a,b)=>cl((t-a)/(b-a),0,1);
const ez=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;
const lerp=(a,b,u)=>a+(b-a)*u;
function gcd(a,b){a=Math.abs(a);b=Math.abs(b);while(b){[a,b]=[b,a%b]}return a||1}
const vf=(n,d)=>`<span class="vf"><span>${n}</span><span>${d}</span></span>`;
function frPi(n,d){const g=gcd(n,d);n/=g;d/=g;return d===1?(n===1?'π':n+'π'):vf(n,d)+'π'}
function frN(n,d){const g=gcd(n,d);n/=g;d/=g;return d===1?String(n):vf(n,d)}
/* 円を細かいおうぎ形に切って並べかえる（circle:true＝円、それ以外は中心角 A のおうぎ形） */
function slices(p,t){const n=p.n||16,A=p.A||360,R0=p.R||62,dA=A/n,w=R0*rad(dA);
  const totalW=(A===360?n/2:Math.ceil(n/2))*w+w/2;const cx=170,cy=118,x0=170-totalW/2,yT=82;
  const pc=d=>{const a=dA/2;const s=pt(0,0,R0,-a),e=pt(0,0,R0,a);return `M0,0 L${f1(s[0])},${f1(s[1])} A${R0},${R0} 0 0 1 ${f1(e[0])},${f1(e[1])}Z`};
  const u=ez(sg(t,.18,.78));let b='';const a00=p.a0!=null?p.a0:-90-(A===360?0:A/2);
  for(let i=0;i<n;i++){const thc=a00+i*dA+dA/2;let down,j;
    if(A===360){down=i<n/2;j=down?i:i-n/2}else{down=i%2===0;j=Math.floor(i/2)}
    let tr=down?90:-90;tr+=360*Math.round((thc-tr)/360);
    const tx=down?x0+j*w+w/2:x0+j*w+w,ty=down?yT:yT+R0;
    const X=lerp(cx,tx,u),Y=lerp(A===360?cy:cy+20,ty,u),R=lerp(thc,tr,u);
    const col=A===360?(down?'#74c0fc':'#ffa94d'):(i%2?'#a5d8ff':'#74c0fc');
    b+=`<path d="${pc()}" transform="translate(${f1(X)},${f1(Y)}) rotate(${f1(R)})" fill="${col}" stroke="#fff" stroke-width="1"/>`}
  const v=sg(t,.82,1);
  if(v>0){b+=`<g opacity="${v}">`+L(x0-8,yT,x0-8,yT+R0,K.or,3)+T(x0-14,yT+R0/2+5,p.lh||'半径',K.or,15,'end')+
    L(x0+w/2,yT+R0+12,x0+totalW,yT+R0+12,K.red,3)+T(x0+totalW/2+w/4,yT+R0+34,p.lw||'円周の半分',K.red,15)+`</g>`}
  if(t<.2&&A===360)b+=T(cx,cy-R0-12,n+'こに切ります',K.blue,14);
  return b}
const FG={
 circ(p,t){const cx=170,cy=118,R0=80,u=ez(sg(t,0,.6));let b=Ci(cx,cy,R0,K.fill,K.ink,2.5)+Ci(cx,cy,3,K.ink);
  if(p.d){b+=L(cx-R0,cy,lerp(cx-R0,cx+R0,u),cy,K.or,4);if(t>.6)b+=T(cx,cy-10,'直径 '+p.d+'cm',K.or,16)}
  else{b+=L(cx,cy,lerp(cx,cx+R0,u),cy,K.or,4);if(t>.6)b+=T(cx+R0/2,cy-10,'半径 '+p.r+'cm',K.or,16)}
  if(p.two===1){const v=ez(sg(t,.5,1));b+=L(cx-R0,cy+3,lerp(cx-R0,cx+R0,v),cy+3,K.pink,3,'6 4');if(v>.9)b+=T(cx,cy+R0+28,'直径は、半径の何倍？',K.pink,17)}
  if(p.two===2){const v=ez(sg(t,.4,.9));b+=L(cx,cy,lerp(cx,cx-R0,v),cy,K.blue,4);if(v>.9){b+=T(cx-R0/2,cy-10,'半径',K.blue,16)+T(cx,cy+R0+28,'直径 ＝ 半径 × 2',K.pink,17)}}
  return b},
 roll(p,t){const R0=30,x0=36,gy=150,u=ez(sg(t,0,.6)),phi=u*360,cx=x0+2*Math.PI*R0*u,cy=gy-R0;let b=L(14,gy,326,gy,K.gray,1.5);
  b+=L(x0,gy,cx,gy,K.red,5);b+=Ci(cx,cy,R0,'#fff',K.gray,1.5);
  if(phi<359.5)b+=arc(cx,cy,R0,90+phi,450,K.red,5);
  const P0=pt(cx,cy,R0,90+phi);b+=L(cx,cy,P0[0],P0[1],K.ink,1.5)+Ci(P0[0],P0[1],4,K.ink)+Ci(x0,gy,4,K.ink);
  b+=L(cx-R0,cy,cx+R0,cy,K.blue,2,'4 3');
  if(t<.62)b+=T(170,40,'円を1回ころがすと…',K.ink,16);
  const v=sg(t,.62,1);if(v>0){const k=v*3.4;const d=2*R0;
   for(let i=0;i<3;i++){const q=cl(k-i,0,1);if(q>0){b+=`<rect x="${x0+i*d+1}" y="${gy+12}" width="${f1(Math.max(0,d*q-2))}" height="14" rx="4" fill="${K.blue}"/>`;if(q>.9)b+=T(x0+i*d+d/2,gy+46,'直径',K.blue,14)}}
   if(k>3.1){b+=`<rect x="${x0+3*d+1}" y="${gy+12}" width="${f1(d*.14)}" height="14" rx="2" fill="${K.or}"/>`;b+=T(x0+3*d+d*.07,gy+64,'少し',K.or,13)}
   if(v>.95)b+=T(170,40,'円周 ＝ 直径 × 3.14',K.red,20)}
  return b},
 slice:slices,
 rect(p,t){const x0=60,y0=70,W=220,H=90,u=ez(sg(t,0,.5));let b=`<rect x="${x0}" y="${y0}" width="${W}" height="${H}" fill="${K.fill2}" stroke="${K.ink}" stroke-width="2"/>`;
  b+=`<g opacity="${u}">`+T(x0-8,y0+H/2+5,p.lh||'半径',K.or,16,'end')+T(x0+W/2,y0+H+28,p.lw||'半径 × 3.14',K.red,16)+`</g>`;
  if(t>.6)b+=T(170,y0-22,p.lt||'面積 ＝ 半径 × 半径 × 3.14',K.pink,18);return b},
 s360(p,t){const cx=170,cy=118,R0=92,n=Math.round(360*ez(sg(t,0,.85)));let b=Ci(cx,cy,R0,'#fff',K.gray,1);
  for(let i=0;i<n;i++)b+=sec(cx,cy,R0,-90+i,-90+i+1,i%2?'#d0ebff':'#a5d8ff');
  b+=Ci(cx,cy,R0,'none',K.ink,2);b+=T(cx,20,n+' こ',K.blue,18);
  if(t>.9)b+=T(cx,cy+6,'1こ ＝ 1°',K.ink,18);return b},
 spick(p,t){const cx=170,cy=118,R0=92,th=p.th,k=Math.round(th*ez(sg(t,.05,.85)));let b='';
  for(let i=0;i<360;i++)b+=sec(cx,cy,R0,-90+i,-90+i+1,i<k?(i%2?'#f783ac':'#e64980'):(i%2?'#e9ecef':'#dee2e6'));
  b+=Ci(cx,cy,R0,'none',K.ink,2);b+=T(cx,20,`360こ のうち ${k}こ`,K.pink,18);
  if(t>.9&&p.lab)b+=T(cx,cy+R0+20,p.lab,K.ink,15);return b},
 scopy(p,t){const cx=170,cy=118,R0=88,th=p.th,n=Math.round(360/th),k=Math.min(n,Math.floor(n*sg(t,0,.85))+1);let b=Ci(cx,cy,R0,'#fff',K.gray,1.5,'stroke-dasharray="4 3"');
  for(let i=0;i<k;i++){const a=-90+i*th;b+=sec(cx,cy,R0,a,a+th,i===0?'#e64980':(i%2?'#ffd8a8':'#ffe8cc'),'#fff',1.5);const m=pt(cx,cy,R0*.72,a+th/2);b+=i===0?`<text x="${f1(m[0])}" y="${f1(m[1]+5)}" fill="#fff" font-size="14" font-weight="700" text-anchor="middle">1</text>`:T(m[0],m[1]+5,i+1,K.or,13)}
  if(t>.9)b+=T(cx,18,`${n}こ で 円1つ分`,K.pink,18);return b},
 sarc(p,t){const cx=170,cy=122,R0=86,th=p.th,u=ez(sg(t,0,.5)),v=ez(sg(t,.45,.95));let b=Ci(cx,cy,R0,'#fff',K.gray,1.5);
  b+=arc(cx,cy,R0,-90,-90+360*u,K.blue,4);b+=L(cx,cy,cx,cy-R0,K.or,2)+T(cx-4,cy-R0/2,p.r+'cm',K.or,14,'end');
  if(u>.95)b+=T(cx+R0*.72,cy+R0+14,'円周 '+p.cl,K.blue,15);
  if(v>0){b+=sec(cx,cy,R0,-90,-90+th*v,'rgba(230,73,128,.15)');b+=arc(cx,cy,R0,-90,-90+th*v,K.red,8);const m=pt(cx,cy,R0+18,-90+th*v/2);if(v>.9)b+=T(m[0],m[1]+5,p.al||'弧',K.red,16)}
  return b},
 sarea(p,t){const cx=170,cy=122,R0=86,th=p.th,u=ez(sg(t,0,.4)),v=ez(sg(t,.45,.95));let b=Ci(cx,cy,R0*u,'#dbe4ff',K.ink,2);
  if(u>.95)b+=T(cx,cy+R0+18,'円の面積 '+p.ca,K.blue,15);
  if(v>0){b+=sec(cx,cy,R0,-90,-90+th*v,'#e64980','#fff',1.5);}
  if(v>.9&&p.al){const m=pt(cx,cy,R0*.55,-90+th/2);b+=T(m[0],m[1]+5,p.al,'#fff',14)}return b},
 quart(p,t){const cx=170,cy=122,R0=86,th=p.th,n=Math.round(360/th),k=Math.min(n,Math.floor(n*sg(t,0,.85))+1);let b=Ci(cx,cy,R0,'#fff',K.gray,1.5);
  for(let i=0;i<k;i++){const a=-90+i*th;b+=arc(cx,cy,R0,a+1.5,a+th-1.5,i===0?K.red:K.or,7);const m=pt(cx,cy,R0+18,a+th/2);b+=T(m[0],m[1]+5,p.al,i===0?K.red:K.or,14)}
  b+=T(cx,cy+6,'円周 '+p.cl,K.blue,16);if(t>.9)b+=T(cx,16,`${p.al} が ${n}こ で 円周`,K.pink,17);return b},
 secfig(p,t){const cx=170,cy=p.cy||150,R0=p.R||110,th=p.th,a0=-90-th/2,u=ez(sg(t,0,.6));let b=sec(cx,cy,R0,a0,a0+th*u,K.fill,K.ink,2);
  b+=arc(cx,cy,R0,a0,a0+th*u,K.red,5);if(u>.95){const m=pt(cx,cy,R0+16,-90);b+=T(m[0],m[1],p.al||'',K.red,16);const s=pt(cx,cy,R0/2,a0);b+=T(s[0]-10,s[1],p.rl||'',K.or,15,'end');if(p.tl)b+=T(cx,cy-18,p.tl,K.blue,15)}
  return b},
 pi(p,t){const u=sg(t,0,.5),v=ez(sg(t,.5,.9));const s='3.14159265358979…';const n=Math.round(s.length*u);let b=T(170,95,s.slice(0,n),K.ink,26);
  b+=T(170,40,'円周 ÷ 直径 ＝',K.blue,18);if(v>0)b+=`<g opacity="${v}">`+T(170,165,'＝ π',K.pink,54)+T(170,215,'（パイ ＝ 円周率）',K.pink,17)+`</g>`;return b},
 /* ページの図をそのまま使う（fn＝ページの関数名） */
 pg(p,t){const f=window[p.fn];if(!f)return '';let h=f(p.o||{});h=h.replace(/<svg([^>]*?)width="[^"]*"([^>]*?)height="[^"]*"/,'<svg$1width="340"$2height="250"');return `<g opacity="${ez(sg(t,0,.4))}">${h}</g>`},
 condev(p,t){const l=p.l,r=p.r,th=360*r/l,Lp=p.L||105,rr=Lp*r/l,cx=170,ay=p.ay||16,a0=90-th/2,u=ez(sg(t,0,.5));let b='';
  const arcY=ay+Lp,ccy=arcY+rr;const hs=p.hl==='side',hb=p.hl==='base',ha=p.hl==='arc';
  b+=sec(cx,ay,Lp,a0,a0+th,hs?'#f783ac':K.fill,K.ink,2);b+=Ci(cx,ccy,rr,hb?'#f783ac':'#e7f5ff',K.ink,2);
  if(ha){b+=arc(cx,ay,Lp,a0,a0+th*u,K.red,6);b+=arc(cx,ccy,rr,-90-180*u,-90+180*u,K.red,6);if(u>.95)b+=T(cx+Lp*.95,arcY-10,'弧',K.red,16)+T(cx+rr+50,ccy+6,'底面の円周',K.red,15)}
  const e=pt(cx,ay,Lp,a0);b+=T((cx+e[0])/2+12,(ay+e[1])/2,p.ll||('母線 '+l+'cm'),K.or,14,'start');
  b+=L(cx,ccy,cx+rr,ccy,K.blue,2.5)+T(cx+rr/2,ccy-6,p.rl||(r+'cm'),K.blue,13);
  if(p.tl)b+=T(cx,ay+30,p.tl,K.pink,15);return b},
 coneunroll(p,t){const l=p.l,r=p.r,th=360*r/l,Lp=105,rr=Lp*r/l,cx=170,ay=16,u=ez(sg(t,0,.3)),v=ez(sg(t,.35,.9)),w=ez(sg(t,.9,1));let b='';
  if(v<1){const o=1-v;const h=Math.sqrt(l*l-r*r)/l*Lp*1.2,bx=rr*1.3,by=ay+20+h,ry=bx*.3;
   b+=`<g opacity="${o}">`+`<path d="M${cx},${ay+20} L${cx-bx},${by} A${bx},${ry} 0 0 0 ${cx+bx},${by} Z" fill="${K.fill}" stroke="${K.ink}" stroke-width="2"/>`+
   `<ellipse cx="${cx}" cy="${by}" rx="${bx}" ry="${ry}" fill="none" stroke="${K.ink}" stroke-width="1.5" stroke-dasharray="4 3"/>`+L(cx,ay+20,cx+bx,by,K.or,3)+T(cx+bx/2+30,(ay+20+by)/2,'母線',K.or,14)+`</g>`}
  if(v>0){const tv=th*v,a0=90-tv/2,arcY=ay+Lp;b+=`<g opacity="${v}">`+sec(cx,ay,Lp,a0,a0+tv,K.fill,K.ink,2)+arc(cx,ay,Lp,a0,a0+tv,K.red,5)+
   Ci(cx,arcY+rr+(1-v)*30,rr,'#e7f5ff',K.red,4)+`</g>`;
   if(w>0)b+=`<g opacity="${w}">`+T(cx,ay+Lp*.55,'側面',K.blue,16)+T(cx,arcY+rr+6,'底面',K.blue,15)+T(cx,arcY+2*rr+22,'弧 ＝ 底面の円周',K.red,15)+`</g>`}
  return b},
 cylunroll(p,t){const r=p.r,h=p.h,k=Math.min(226/(2*Math.PI*r),72/h*1.0,12),rr=r*k,H=h*k,W=2*Math.PI*r*k,cx=170,y0=125-H/2,u=ez(sg(t,.35,.85)),w=sg(t,.88,1);let b='';
  if(u<1){const o=1-u,ry=rr*.3,ty=110-H/2,by=110+H/2;b+=`<g opacity="${o}">`+`<path d="M${cx-rr},${ty} L${cx-rr},${by} A${rr},${ry} 0 0 0 ${cx+rr},${by} L${cx+rr},${ty}" fill="${K.fill}" stroke="${K.ink}" stroke-width="2"/>`+
   `<ellipse cx="${cx}" cy="${ty}" rx="${rr}" ry="${ry}" fill="#e7f5ff" stroke="${K.ink}" stroke-width="2"/>`+`</g>`}
  if(u>0){const Wn=lerp(2*rr,W,u),x0=cx-W/2;b+=`<g opacity="${Math.min(1,u*2)}">`+`<rect x="${f1(x0)}" y="${f1(y0)}" width="${f1(Wn)}" height="${f1(H)}" fill="${K.fill}" stroke="${K.ink}" stroke-width="2"/>`+
   L(x0,y0,x0+Wn,y0,K.red,4)+Ci(x0+rr+4,y0-rr,rr,'#e7f5ff',K.red,3)+Ci(x0+rr+4,y0+H+rr,rr,'#e7f5ff',K.ink,2)+`</g>`;
   if(w>0)b+=`<g opacity="${w}">`+T(x0+W,y0-8,p.wl||'横 ＝ 底面の円周',K.red,14,'end')+T(x0+W+6,y0+H/2+5,p.hl||'高さ',K.or,14,'start')+T(x0+W/2+rr/2,y0+H/2+5,p.sl||'側面',K.blue,15)+`</g>`}
  return b},
 fill3(p,t){let b='';const bx=40,cw=100,ty=60,by=200,ry=14,cx2=245;
  const k=Math.min(3,Math.floor(t*3.3)),part=cl(t*3.3-k,0,1),lev=Math.min(1,(k+(k<3?ez(part):0))/3);
  b+=`<path d="M${bx+cw/2},${ty} L${bx},${by} A${cw/2},${ry} 0 0 0 ${bx+cw},${by} Z" fill="#74c0fc" stroke="${K.ink}" stroke-width="2"/>`+`<ellipse cx="${bx+cw/2}" cy="${by}" rx="${cw/2}" ry="${ry}" fill="none" stroke="${K.ink}" stroke-width="1.5" stroke-dasharray="4 3"/>`+T(bx+cw/2,by+34,'円すい',K.blue,15);
  const wy=by-(by-ty)*lev;b+=`<path d="M${cx2-50},${wy} L${cx2-50},${by} A50,${ry} 0 0 0 ${cx2+50},${by} L${cx2+50},${wy}" fill="#a5d8ff"/>`+`<ellipse cx="${cx2}" cy="${wy}" rx="50" ry="${ry}" fill="#74c0fc"/>`;
  b+=`<path d="M${cx2-50},${ty} L${cx2-50},${by} A50,${ry} 0 0 0 ${cx2+50},${by} L${cx2+50},${ty}" fill="none" stroke="${K.ink}" stroke-width="2"/><ellipse cx="${cx2}" cy="${ty}" rx="50" ry="${ry}" fill="none" stroke="${K.ink}" stroke-width="2"/>`;
  for(let i=1;i<3;i++){const y=by-(by-ty)*i/3;b+=L(cx2-50,y,cx2-38,y,K.gray,1.5)}
  b+=T(cx2,by+34,'円柱',K.blue,15);b+=T(170,30,k>=3?'3杯で いっぱい！':`${Math.min(3,k+1)}杯目`,K.pink,18);return b},
 sph4(p,t){let b='';const sx=85,sy=125,R=58;b+=Ci(sx,sy,R,'#ffd8a8',K.ink,2)+`<ellipse cx="${sx}" cy="${sy}" rx="${R}" ry="${R*.28}" fill="none" stroke="${K.ink}" stroke-width="1.2" stroke-dasharray="4 3"/>`+L(sx,sy,sx+R,sy,K.or,2.5)+T(sx+R/2,sy-8,'r',K.or,15)+T(sx,sy+R+26,'球の表面',K.or,15);
  const P=[[215,80],[290,80],[215,165],[290,165]];const n=Math.floor(sg(t,.1,.9)*4.99);
  P.forEach((q,i)=>{if(i<n)b+=Ci(q[0],q[1],33,'#ffd8a8',K.ink,1.5)+T(q[0],q[1]+6,'πr²',K.ink,15);else b+=Ci(q[0],q[1],33,'none',K.gray,1,'stroke-dasharray="3 3"')});
  if(t>.92)b+=T(252,232,'円 4つ分 ＝ 4πr²',K.pink,17);return b},
 sphcyl(p,t){let b='';const cx=170,cy=125,R=72,ry=18,u=ez(sg(t,0,.5)),v=ez(sg(t,.5,1));
  b+=`<path d="M${cx-R},${cy-R} L${cx-R},${cy+R} A${R},${ry} 0 0 0 ${cx+R},${cy+R} L${cx+R},${cy-R}" fill="#e7f5ff" stroke="${K.ink}" stroke-width="2"/><ellipse cx="${cx}" cy="${cy-R}" rx="${R}" ry="${ry}" fill="#f1f3f5" stroke="${K.ink}" stroke-width="2"/>`;
  b+=`<g opacity="${u}">`+Ci(cx,cy,R,'#ffa94d',K.ink,2)+`<ellipse cx="${cx}" cy="${cy}" rx="${R}" ry="${ry}" fill="none" stroke="${K.ink}" stroke-width="1" stroke-dasharray="4 3"/>`+L(cx,cy,cx+R,cy,K.blue,2.5)+T(cx+R/2,cy-8,'r',K.blue,15)+`</g>`;
  if(v>0)b+=`<g opacity="${v}">`+T(cx,22,'球 ＝ ぴったり入る円柱の 3分の2',K.pink,16)+T(cx+R+8,cy+5,'高さ 2r',K.ink,13,'start')+`</g>`;return b},
 rot(p,t){const ax=p.ax||130,by=205;let pts;const r=p.r,h=p.h||p.r;
  if(p.shape==='rect')pts=[[0,0],[r,0],[r,h],[0,h]];else if(p.shape==='tri')pts=[[0,0],[r,0],[0,h]];else{pts=[[0,0]];for(let a=0;a<=90;a+=7.5)pts.push([r*Math.cos(rad(a)),r*Math.sin(rad(a))])}
  const k=Math.min(100/r,150/h),e=.28,phi=360*ez(sg(t,.12,.85)),fin=sg(t,.86,1);
  const S=(x,y,ph)=>[ax+x*k*Math.cos(rad(ph)),by-y*k+x*k*e*Math.sin(rad(ph))];let b=L(ax,by+18,ax,by-h*k-22,K.ink,1.8,'8 4')+T(ax-8,by-h*k-26,'ℓ',K.ink,16,'end');
  const tr=p.shape==='quarter'?pts.filter((q,i)=>i%2===1||i===pts.length-1):pts;
  tr.forEach(q=>{if(q[0]<=0.001)return;const st=fin>0?360:phi;if(st<1)return;let d='';for(let a=0;a<=st;a+=6){const s=S(q[0],q[1],a);d+=(a?'L':'M')+f1(s[0])+','+f1(s[1])}b+=`<path d="${d}" fill="none" stroke="${K.blue}" stroke-width="1.6" opacity=".8"/>`});
  if(fin>0){const m=pts.map(q=>S(q[0],q[1],180));b+=`<polygon points="${m.map(s=>s.map(f1).join(',')).join(' ')}" fill="rgba(165,216,255,${.6*fin})" stroke="${K.blue}" stroke-width="1.5"/>`}
  const sp=pts.map(q=>S(q[0],q[1],fin>0?0:phi));b+=`<polygon points="${sp.map(s=>s.map(f1).join(',')).join(' ')}" fill="rgba(255,169,77,.75)" stroke="${K.or}" stroke-width="2"/>`;
  if(t<.12||fin>0){if(p.rl)b+=T(ax+r*k/2,by+18,p.rl,K.or,14);if(p.hl)b+=T(ax+(p.shape==='tri'?-10:r*k+8),by-h*k/2,p.hl,K.or,14,p.shape==='tri'?'end':'start')}
  if(fin>.5&&p.lab)b+=T(330,28,'→ '+p.lab,K.pink,20,'end');return b},
 hemi(p,t){const cx=170,cy=150,R=100,ry=28,u=ez(sg(t,0,.5)),v=ez(sg(t,.5,1));let b='';
  b+=`<path d="M${cx-R},${cy} A${R},${R} 0 0 1 ${cx+R},${cy} A${R},${ry} 0 0 1 ${cx-R},${cy}Z" fill="${p.hl!=='lid'&&u>0?'rgba(247,131,172,'+(.7*u)+')':K.fill}" stroke="${K.ink}" stroke-width="2"/>`;
  b+=`<ellipse cx="${cx}" cy="${cy}" rx="${R}" ry="${ry}" fill="${p.hl!=='dome'&&v>0?'rgba(255,212,59,'+(.9*v)+')':'#e7f5ff'}" stroke="${K.ink}" stroke-width="2"/>`+L(cx,cy,cx+R,cy,K.or,2.5)+T(cx+R/2,cy-6,p.r+'cm',K.or,14);
  if(p.hl!=='lid'&&u>.9)b+=T(cx,cy-R-10+20,'球面の半分',K.pink,16);if(p.hl!=='dome'&&v>.9)b+=T(cx,cy+ry+28,'ふた（円）',K.or,16);return b},
 /* 中心角を動かせるおうぎ形（スライダー） */
 sdial:{ctl:[{k:'th',lab:'中心角',min:1,max:360,step:1,u:'°'}],
  draw(p,t,v){const cx=170,cy=118,R0=92,th=v.th;let b='';
   const st=p.step||10;for(let i=0;i<360;i+=st)b+=L(cx,cy,...pt(cx,cy,R0,-90+i),'#ced4da',.8);
   b=Ci(cx,cy,R0,'#f8f9fa',K.gray,1)+b+sec(cx,cy,R0,-90,-90+th,'rgba(230,73,128,.55)','#e64980',2)+arc(cx,cy,R0,-90,-90+th,K.red,6)+Ci(cx,cy,R0,'none',K.ink,2);
   b+=T(cx,20,`360こ のうち ${th}こ`,K.pink,18);
   const r=p.r,html=`<div>円の ${vf(th,360)} ＝ <b>${frN(th,360)}</b></div><div>弧の長さ ＝ ${2*r}π × ${vf(th,360)} ＝ <b>${frPi(2*r*th,360)}</b> cm</div><div>面積 ＝ ${r*r}π × ${vf(th,360)} ＝ <b>${frPi(r*r*th,360)}</b> cm²</div>`;
   return {svg:b,html}}},
};
function mkFig(box){let cur=null,raf=0,t0=0,vals={};const svgW=340,svgH=250;
 box.innerHTML=`<svg viewBox="0 0 ${svgW} ${svgH}" xmlns="http://www.w3.org/2000/svg" font-family="BIZ UDPGothic,sans-serif"></svg><div class="fi"></div><div class="fc"></div>`;
 const sv=box.querySelector('svg'),fi=box.querySelector('.fi'),fc=box.querySelector('.fc');
 function paint(t){const sc=FG[cur.k];const fn=typeof sc==='function'?sc:sc.draw;const r=fn(cur,t,vals);if(typeof r==='string'){sv.innerHTML=r;fi.innerHTML=cur.cap||''}else{sv.innerHTML=r.svg;fi.innerHTML=r.html||''}}
 function play(){cancelAnimationFrame(raf);const dur=cur.dur||3200;t0=performance.now();const tick=n=>{const t=Math.min(1,(n-t0)/dur);paint(t);if(t<1)raf=requestAnimationFrame(tick)};raf=requestAnimationFrame(tick)}
 function set(f){if(!f){return}cur=f;const sc=FG[f.k];if(!sc){console.warn('vx fig?',f.k);return}
  fc.innerHTML='';vals={};
  if(sc.ctl){sc.ctl.forEach(c=>{const v=f[c.k]!=null?f[c.k]:c.min;vals[c.k]=v;const lb=document.createElement('label');lb.innerHTML=`${c.lab} <input type="range" min="${c.min}" max="${c.max}" step="${c.step}" value="${v}"><span>${v}${c.u||''}</span>`;
    const inp=lb.querySelector('input'),sp=lb.querySelector('span');inp.oninput=()=>{vals[c.k]=+inp.value;sp.textContent=inp.value+(c.u||'');paint(1)};fc.appendChild(lb)});
   fc.insertAdjacentHTML('afterbegin','<span style="color:#e64980;font-weight:700;font-size:.9em">👆 動かしてみよう</span>');paint(1);return}
  const rb=document.createElement('button');rb.textContent='🔁 もう一度うごかす';rb.onclick=play;fc.appendChild(rb);play()}
 return{set,stop:()=>cancelAnimationFrame(raf)}}
/* ===== ポップ ===== */
function open(ex){
  const ov=document.createElement('div');ov.className='vxo';const S=ex.steps;
  ov.innerHTML=`<div class="vxp" role="dialog"><div class="hd"><div class="ava">めたん</div><div class="tt">🔊 ${ex.title}</div><button class="x" data-x>✕ とじる</button></div>
  <div class="qq">${ex.q}</div><div class="stg"><div class="fg"></div><div class="bd"></div></div><div class="bub">▶ を押すと、めたんが一つずつ説明します。</div>
  <div class="qz"></div><div class="bar"><b></b></div>
  <div class="ctl"><button data-p>▶ 解説スタート</button><button class="g" data-b>◀ 前</button><button class="g" data-n>次 ▶</button>
  <span class="dots">${S.map((_,i)=>`<i data-i="${i}"></i>`).join('')}</span></div>
  <div class="ft"><button class="try" data-t>✏️ 練習問題へ</button><span class="cr">VOICEVOX:四国めたん</span></div></div>`;
  document.body.appendChild(ov);document.body.style.overflow='hidden';
  const P=ov.querySelector('.vxp'),bd=P.querySelector('.bd'),bub=P.querySelector('.bub'),qz=P.querySelector('.qz'),bar=P.querySelector('.bar b'),pb=P.querySelector('[data-p]');
  const fig=mkFig(P.querySelector('.fg'));
  const dots=[...P.querySelectorAll('.dots i')];
  const au=new Audio(),fx=new Audio();au.preload='none';
  let cur=-1,playing=false,waitQ=false,lastF=null,tmr=0;
  function board(k){const Lr=[];for(let i=0;i<=k;i++){const s=S[i];if(s.clr)Lr.length=0;if(s.b!=null){if(s.r&&Lr.length)Lr[Lr.length-1]=[s.b,i];else Lr.push([s.b,i]);}}
    bd.innerHTML=Lr.map(([h,i])=>`<div class="ln${i===k?' now pop':''}">${h}</div>`).join('');const n=bd.querySelector('.now');if(n)n.scrollIntoView({block:'nearest'});}
  function figAt(k){let f=null;for(let i=k;i>=0;i--)if(S[i].f){f=S[i].f;break}if(f&&f!==lastF){lastF=f;fig.set(f)}else if(f&&S[k].f)fig.set(f)}
  function show(k,p){const t=S[k].say,n=Math.round(t.length*p);bub.innerHTML=esc(t.slice(0,n))+'<span class="rest">'+esc(t.slice(n))+'</span>';}
  function setPlay(on){playing=on;P.classList.toggle('play',on);pb.textContent=on?'⏸ 一時停止':(cur>=S.length-1&&au.ended?'↻ もう一度':'▶ つづき');}
  function quiz(k){const q=S[k].quiz;waitQ=true;
    qz.innerHTML=`<div class="k">🤔 ${q.ask||'どれでしょう？'}</div>`+q.opts.map((o,i)=>`<button data-o="${i}">${o}</button>`).join('')+'<div class="hint"></div>';
    qz.classList.add('on');
    qz.querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>{
      if(!waitQ)return;const i=+b.dataset.o;
      if(i===q.ok){b.classList.add('ok');waitQ=false;fx.src=LIB+'voice/ok.mp3';fx.play().catch(()=>{});
        qz.querySelector('.hint').innerHTML='<span style="color:#2b8a3e">⭕ 正解です！</span>';
        clearTimeout(tmr);tmr=setTimeout(()=>{if(cur===k){qz.classList.remove('on');go(k+1,true);}},1500);}
      else{b.classList.remove('ng');void b.offsetWidth;b.classList.add('ng');fx.src=LIB+'voice/ng.mp3';fx.play().catch(()=>{});
        qz.querySelector('.hint').textContent='💡 '+(q.hint||'もう一度考えてみましょう。');}
    });}
  function go(k,auto){
    if(k<0||k>=S.length)return;clearTimeout(tmr);cur=k;waitQ=false;qz.classList.remove('on');
    dots.forEach((d,i)=>d.classList.toggle('on',i===k));board(k);figAt(k);show(k,0);bar.style.width='0';
    P.querySelector('.try').classList.toggle('on',k===S.length-1);
    au.src=LIB+S[k].a;if(S[k+1]){const n=new Audio();n.preload='auto';n.src=LIB+S[k+1].a;}
    const nq=()=>{if(S[k].quiz)quiz(k);};
    if(auto)au.play().then(()=>setPlay(true)).catch(()=>{show(k,1);setPlay(false);nq();});else{au.pause();show(k,1);setPlay(false);nq();}
  }
  au.addEventListener('timeupdate',()=>{if(!au.duration)return;const r=au.currentTime/au.duration;bar.style.width=(r*100)+'%';show(cur,Math.min(1,r*1.08));});
  au.addEventListener('ended',()=>{show(cur,1);bar.style.width='100%';
    if(S[cur].quiz){setPlay(false);pb.textContent='▶ つづき';quiz(cur);return;}
    if(cur<S.length-1){const c=cur;tmr=setTimeout(()=>{if(playing&&cur===c)go(c+1,true);},S[cur].wait||900);}else setPlay(false);});
  pb.onclick=()=>{if(playing){au.pause();setPlay(false);return;}
    if(cur<0||(cur===S.length-1&&au.ended)){go(0,true);return;}
    if(waitQ)return;if(au.ended){go(cur+1,true);return;}
    au.play().then(()=>setPlay(true)).catch(()=>{});};
  P.querySelector('[data-b]').onclick=()=>go(Math.max(0,cur-1),playing);
  P.querySelector('[data-n]').onclick=()=>go(Math.min(S.length-1,cur+1),playing);
  dots.forEach(d=>d.onclick=()=>go(+d.dataset.i,playing));
  function onKey(e){if(e.key==='Escape')close();}
  const close=()=>{au.pause();fx.pause();fig.stop();ov.remove();document.body.style.overflow='';document.removeEventListener('keydown',onKey);};
  document.addEventListener('keydown',onKey);
  P.querySelector('[data-x]').onclick=close;ov.addEventListener('click',e=>{if(e.target===ov)close();});
  P.querySelector('[data-t]').onclick=()=>{close();const u=document.querySelector('.unit.on');const h=u&&[...u.querySelectorAll('h3')].find(x=>x.textContent.indexOf('練習問題')>=0);if(h)h.scrollIntoView({behavior:'smooth',block:'start'});};
  go(0,true);
}
function addBtn(box,ex){if(!box||box.querySelector('.vxb'))return;const b=document.createElement('div');b.className='vxb';
  b.innerHTML=`<div class="ava">めたん</div><span class="t">音声と動く図で解説</span><button>▶ ポップ解説をひらく</button><span class="cr">VOICEVOX:四国めたん</span>`;
  b.querySelector('button').onclick=()=>open(ex);const t=box.querySelector('b');if(t)t.after(b);else box.prepend(b);}
if(typeof window.stepBox==='function'){const orig=window.stepBox;
  window.stepBox=function(parent,title,steps,fig){const r=orig.apply(this,arguments);const ex=D[title];if(ex){const bx=[...parent.querySelectorAll(':scope>.box')].pop();addBtn(bx,ex)}return r};}
window.VXM_open=k=>D[k]&&open(D[k]);
})();
