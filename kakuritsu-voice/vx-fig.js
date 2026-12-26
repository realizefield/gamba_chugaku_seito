/* 確率GAMBA：図の場面とボタンのつけ先（ページの bags3・treeFig・gridFig などをそのまま使う） */
(function(){
const lazy=n=>(...a)=>window.VXU[n](...a),SV=lazy('svg'),TX=lazy('T'),LN=lazy('L'),FQ=lazy('fr');
const RED='#e03131',BLU='#1971c2',GRN='#2f9e44',ORG='#e8590c',INK='#343a40';
const fn=c=>new Function('a','b','return '+c),fv=c=>new Function('v','return '+c),fs=c=>new Function('s','return '+c);
const ez=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;
const OP={sum:(a,b)=>a+b,diff:(a,b)=>Math.abs(a-b),prod:(a,b)=>a*b,pair:(a,b)=>a+','+b};
const nmOf=f=>f.nm||(f.kuji?['当たり','はずれ']:['赤','白']);
function prog(list,t){return list.slice(0,Math.floor(t*list.length+1e-6))}
window.VXFG={
 bags(f,t){return bags3({bags:f.bags,kuji:f.kuji})+(f.lab?`<div style="display:flex;justify-content:space-around;font-weight:700;font-size:1.05em">${f.lab.map((l,i)=>`<span style="opacity:${t>(i+.3)/3.4?1:0};color:${f.hi===i&&t>.95?RED:INK};${f.hi===i&&t>.95?'border:3px solid #ffd43b;border-radius:10px;padding:0 10px;background:#fff9db':''}">${l}</span>`).join('')}</div>`:'')},
 bag(f,t){return SV(200,140,bagBody({items:bagItems(f.r,f.w,f.nm,f.kuji),kind:f.kuji?'stick':'ball'})+(f.lab===0?'':TX(4,14,nmOf(f)[0]+f.r,RED,14,'start')+TX(196,14,nmOf(f)[1]+f.w,BLU,14,'end')))},
 /* 1回目に取り出す→（もどす／もどさない）→2回目の袋 */
 take(f,t){const nm=nmOf(f),R1=f.c==='R',col=R1?COL.R:COL.W,r2=f.r-(!f.back&&R1?1:0),w2=f.w-(!f.back&&!R1?1:0),n=f.r+f.w,n2=r2+w2;
  const B=(r,w,x,lab,op)=>`<g transform="translate(${x},52)" opacity="${op}">${bagBody({items:bagItems(r,w,f.nm,f.kuji),kind:f.kuji?'stick':'ball'})}</g>`+(op>0?TX(x+100,30,lab,ORG,15):'');
  let b=B(f.r,f.w,0,'1回目：全部で'+n,1);
  if(t>.55)b+=B(r2,w2,240,'2回目：全部で'+n2,Math.min(1,(t-.55)*4));
  let x=100,y=120;if(t<.35){y=120-ez(t/.35)*62}else if(t<.55){y=58}else if(f.back){const u=ez(Math.min(1,(t-.55)/.35));x=100+240*u;y=58-Math.sin(Math.PI*u)*30+u*20}else{const u=ez(Math.min(1,(t-.55)/.35));x=100+120*u;y=58+u*130}
  if(!(f.back&&t>.93))b+=`<circle cx="${x}" cy="${y}" r="13" fill="${col}" stroke="${ORG}" stroke-width="3"/>`;
  if(t>.9)b+=TX(220,f.back?205:222,f.back?'もどす → 中身は同じ':'もどさない → 1つ減る',ORG,15);
  return SV(440,228,b)},
 row(f,t){const c=fv(f.c||'false'),hit=f.arr.filter(c),on=prog(hit,t);return rowFig(f.arr,v=>on.includes(v))+(f.c&&t>.95?`<div style="font-weight:700;color:${RED}">${hit.length}通り</div>`:'')},
 jan(f,t){const H=['✊','✌','✋'],N=['グー','チョキ','パー'],res=(a,b)=>a===b?2:((a-b+3)%3===2?0:1);let k=0;
  return `<table><tr><th></th>${H.map((h,i)=>`<th>B：${h}<br>${N[i]}</th>`).join('')}</tr>${H.map((h,a)=>`<tr><th>A：${h} ${N[a]}</th>${H.map((_,b)=>{const r=res(a,b);k++;const show=f.m==null?t>=k/9.5:true,on=f.m===r&&t>(a+.6)/3.3;return `<td class="${on?'h':''}">${show?(f.m==null?k:['Aの勝ち','Bの勝ち','あいこ'][r]):''}</td>`}).join('')}</tr>`).join('')}</table>`},
 tree(f,t){const L=1<<f.n,all=[];for(let i=0;i<L;i++){let s='';for(let j=0;j<f.n;j++)s+=((i>>(f.n-1-j))&1)?'×':'○';all.push(s)}
  const hit=f.c?all.filter(fs(f.c)):[],on=prog(hit,t);return treeFig(f.n,s=>on.includes(s))},
 grid(f,t){const op=OP[f.op||'pair'],c=f.c?fn(f.c):()=>false,cells=[];for(let a=1;a<=6;a++)for(let b=1;b<=6;b++)if(c(a,b))cells.push(a*10+b);const on=prog(cells,t);
  return gridFig({f:(a,b)=>on.includes(a*10+b),txt:f.op?op:null})+(f.c&&t>.97?`<div style="font-weight:700;color:${RED}">${cells.length}通り</div>`:'')},
 gsum:{ctl:[{k:'v',lab:'目の和',min:2,max:12,step:1}],draw(f,t,v){let n=0;for(let a=1;a<=6;a++)for(let b=1;b<=6;b++)if(a+b===v.v)n++;return gridFig({f:(a,b)=>a+b===v.v,txt:OP.sum})+`<div style="font-weight:700">和が ${v.v} → <span style="color:${RED}">${n}通り</span>　確率 ${VXU.vf(n,36)}</div>`}},
 gdif:{ctl:[{k:'v',lab:'目の差',min:0,max:5,step:1}],draw(f,t,v){let n=0;for(let a=1;a<=6;a++)for(let b=1;b<=6;b++)if(Math.abs(a-b)===v.v)n++;return gridFig({f:(a,b)=>Math.abs(a-b)===v.v,txt:OP.diff})+`<div style="font-weight:700">差が ${v.v} → <span style="color:${RED}">${n}通り</span>　確率 ${VXU.vf(n,36)}</div>`}},
 bagS:{ctl:[{k:'r',lab:'当たり',min:0,max:6,step:1,u:'本'},{k:'w',lab:'はずれ',min:1,max:6,step:1,u:'本'}],draw(f,t,v){const n=v.r+v.w;return SV(200,135,bagBody({items:bagItems(v.r,v.w,null,true),kind:'stick'}))+`<div style="font-weight:700">当たる確率 ＝ ${VXU.vf(v.r,n)} ＝ 約${(v.r/n).toFixed(2)}</div>`}},
 /* 1回目・2回目の枝分かれ。hi＝光らせる道すじ */
 pt(f,t){const nm=nmOf(f),n=f.r+f.w,rem=f.back?0:1,Q={R:[f.r,n],W:[f.w,n],RR:[f.r-rem,n-rem],RW:[f.w,n-rem],WR:[f.r,n-rem],WW:[f.w-rem,n-rem]};
  const hi=f.hi||[],P0=[20,138],P1={R:[165,82],W:[165,194]},P2={RR:[325,50],RW:[325,108],WR:[325,167],WW:[325,226]};
  const on1=k=>hi.some(h=>h[0]===k)&&t>.1,on2=k=>hi.includes(k)&&t>.5;let b='';
  const node=(p,k,on)=>`<circle cx="${p[0]+14}" cy="${p[1]}" r="17" fill="${k==='R'?'#ffc9c9':'#fff'}" stroke="${on?ORG:INK}" stroke-width="${on?4:2}"/>`+TX(p[0]+14,p[1]+5,nm[k==='R'?0:1].slice(0,1)==='は'?'は':nm[k==='R'?0:1].slice(0,1),INK,15);
  ['R','W'].forEach(k=>{const o=on1(k);b+=LN(P0[0],P0[1],P1[k][0]-4,P1[k][1],o?ORG:'#adb5bd',o?4:2)+FQ(88,(P0[1]+P1[k][1])/2+(k==='R'?-24:22),Q[k][0],Q[k][1],o?RED:INK);
   ['R','W'].forEach(j=>{const q=k+j,o2=on2(q);b+=LN(P1[k][0]+32,P1[k][1],P2[q][0]-4,P2[q][1],o2?ORG:'#adb5bd',o2?4:2)+FQ(262,(P1[k][1]+P2[q][1])/2+(j==='R'?-19:21),Q[q][0],Q[q][1],o2?RED:INK,14)+node(P2[q],j,o2);
    if(f.show&&(f.show===1||f.show.includes(q))&&(!hi.includes(q)||t>.8))b+=TX(366,P2[q][1]+5,'→',INK,14)+FQ(400,P2[q][1],Q[k][0]*Q[q][0],Q[k][1]*Q[q][1],o2?RED:INK,15)});b+=node(P1[k],k,o)});
  b+=TX(178,14,'1回目',BLU,15)+TX(338,14,'2回目',BLU,15);return SV(430,250,b)},
 bar1(f,t){const p=f.p[0]/f.p[1],w=420*Math.min(1,t*1.4);let b=`<rect x="10" y="50" width="420" height="50" rx="8" fill="#d0ebff" stroke="${INK}" stroke-width="2"/><rect x="10" y="50" width="${Math.min(w,420*p)}" height="50" rx="8" fill="#ffc078" stroke="${INK}" stroke-width="2"/>`;
  b+=TX(220,30,'全体 ＝ 1',INK,17)+TX(Math.max(p<.2?44:0,10+210*p),p<.2?122:80,f.la,ORG,14)+(t>.6?TX(10+420*(p+(1-p)/2),80,f.lb,BLU,14):'');b+=FQ(Math.max(p<.2?44:0,10+210*p),p<.2?146:126,f.p[0],f.p[1],ORG,17)+(t>.8&&f.ans?FQ(10+420*(p+(1-p)/2),126,f.p[1]-f.p[0],f.p[1],RED,18):'');return SV(440,170,b)},
 cards20(f,t){const c=fv(f.c||'false'),hit=[];for(let i=1;i<=20;i++)if(c(i))hit.push(i);const on=prog(hit,t);let b='';for(let i=1;i<=20;i++){const x=12+((i-1)%10)*42,y=12+Math.floor((i-1)/10)*50,o=on.includes(i),d=f.dbl&&i===f.dbl;b+=`<rect x="${x}" y="${y}" width="36" height="40" rx="6" fill="${d?'#ffa8a8':o?'#ffe066':'#fff'}" stroke="${INK}" stroke-width="2"/>`+TX(x+18,y+26,i,INK,16)}return SV(436,112,b)},
 four(f,t){const c=f.c?fn(f.c):()=>false,s=42;let b=TX(140,16,'1回目',BLU,14)+TX(14,40,'2回目',ORG,12,'start'),k=0;for(let a=1;a<=4;a++){b+=TX(56+(a-.5)*s,42,a,BLU,15)+TX(44,52+(a-.5)*s+5,a,ORG,15)}
  for(let a=1;a<=4;a++)for(let d=1;d<=4;d++){const o=c(a,d)&&t>=(++k)/6.5;b+=`<rect x="${56+(a-1)*s}" y="${52+(d-1)*s}" width="${s}" height="${s}" fill="${o?'#ffd9a8':'#fff'}" stroke="#889"/>`+TX(56+(a-.5)*s,52+(d-.5)*s+5,'('+a+','+d+')',o?RED:'#868e96',12)}return SV(240,226,b)},
 coins(f,t){const S=['○○○','○○×','○×○','○××','×○○','×○×','××○','×××'],V0=[10,50,100];return `<table><tr><th>10円</th><th>50円</th><th>100円</th><th>表の合計</th></tr>${S.map((s,i)=>{const v=[...s].reduce((a,c,j)=>a+(c==='○'?V0[j]:0),0),sh=f.v?t>=(i+.5)/8.5||f.c:false,on=f.c&&v<=100&&t>(i+.5)/9;return `<tr>${[...s].map(c=>`<td style="color:${c==='○'?RED:BLU}">${c}</td>`).join('')}<td class="${on?'h':''}">${sh?v+'円':'？'}</td></tr>`}).join('')}</table>`},
 sq:{ctl:[{k:'v',lab:'進む数',min:0,max:12,step:1}],draw(f,t,v){const P=[[60,40],[240,40],[240,190],[60,190]],N='ABCD',k=v.v%4;let b=`<rect x="60" y="40" width="180" height="150" fill="#f8f9fa" stroke="${INK}" stroke-width="3"/>`;
   P.forEach((p,i)=>{b+=TX(p[0]+(i===0||i===3?-22:22),p[1]+(i<2?-6:18),N[i],i===1?RED:INK,20)});b+=TX(150,30,'→',ORG,20)+TX(258,120,'↓',ORG,20)+TX(150,212,'←',ORG,20)+TX(40,120,'↑',ORG,20);
   b+=`<circle cx="${P[k][0]}" cy="${P[k][1]}" r="13" fill="#495057" stroke="#ffd43b" stroke-width="4"/>`+TX(150,120,v.v+'つ進むと '+N[k],k===1?RED:INK,18);return SV(300,225,b)}}
};
window.VXHOOK=function(add){
 const P=()=>{const u=document.querySelector('.unit.on');const h=u&&[...u.querySelectorAll('h3')].find(x=>x.textContent.indexOf('練習問題')>=0);if(h)h.scrollIntoView({behavior:'smooth',block:'start'})};
 const o=window.build;window.build=function(u){const d=document.getElementById('unit_'+u.id),was=d._built;const r=o.apply(this,arguments);if(was)return r;
  const n=(Array.isArray(u.ex)?u.ex:u.ex?[u.ex]:[]).length;
  if(n){[...d.querySelectorAll(':scope>.box')].filter(b=>b.textContent.indexOf('【例題')===0).forEach((b,i)=>add(u.id+'-'+(i+1),b.querySelector('b'),'after',P))}
  if(u.id==='u11')u.problems.forEach((p,i)=>{const q=d.querySelectorAll('.q')[i];add(p.id,q.querySelector('.msg'),'before',()=>q.scrollIntoView({behavior:'smooth',block:'center'}))});
  return r}};
})();
