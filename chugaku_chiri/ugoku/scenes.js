/* 動く図（SVG）。くわしい説明は README.md */
const T=(x,y,s,t,c="#33313a",a="middle")=>`<text x="${x}" y="${y}" font-size="${s}" text-anchor="${a}" fill="${c}" class="ht">${t}</text>`;
const CLOUD=(x,y,k,d,c="#fff")=>`<g transform="translate(${x} ${y}) scale(${k})"><path class="grow" style="animation-delay:${d}s" d="M-52 18Q-72 16 -66 -4Q-60 -20 -42 -16Q-34 -40 -8 -36Q14 -46 28 -22Q56 -28 60 -4Q66 18 44 18Z" fill="${c}" stroke="#6f7f90" stroke-width="2.4"/></g>`;
const DROPS=(x0,x1,y0,h,snow,n=16)=>Array.from({length:n},(_,i)=>{const x=x0+(x1-x0)*((i*0.618)%1),d=(i*0.37%1.1).toFixed(2);
 return snow&&i%3?`<circle class="fall" style="--h:${h}px;animation-delay:-${d}s" cx="${x.toFixed(0)}" cy="${y0}" r="5" fill="#fff" stroke="#7aa7cf" stroke-width="1.6"/>`:`<path class="fall" style="--h:${h}px;animation-delay:-${d}s" d="M${x.toFixed(0)} ${y0}l-4 15" stroke="#1573c9" stroke-width="4.5" stroke-linecap="round"/>`}).join("");
const WIND=(d,c,w=9,cls="")=>`<path d="${d}" fill="none" stroke="#fff" stroke-width="${w+5}" stroke-linecap="round" opacity=".75"/><path class="wind ${cls}" d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" marker-end="url(#ar${c.slice(1)})"/>`;
const MARK=c=>`<marker id="ar${c.slice(1)}" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="3.4" markerHeight="3.4" orient="auto"><path d="M0 0L10 5L0 10Z" fill="${c}"/></marker>`;
const SUN=(x,y,r)=>`<g transform="translate(${x} ${y})"><g class="spin">${[0,45,90,135,180,225,270,315].map(a=>`<path d="M0 ${-r-8}V${-r-20}" stroke="#ff9d3c" stroke-width="6" stroke-linecap="round" transform="rotate(${a})"/>`).join("")}</g><circle r="${r}" fill="#ffb84d" stroke="#e08a2c" stroke-width="2.5"/></g>`;
const HOUSE=(x,y,on)=>`<g transform="translate(${x} ${y})"><g class="${on?"hop":""}"><path d="M-17 0V-18H17V0Z" fill="#fff6e0" stroke="#4a3b33" stroke-width="2"/><path d="M-23 -17L0 -36L23 -17Z" fill="${on?"#e2384a":"#b9b3ad"}" stroke="#4a3b33" stroke-width="2"/><rect x="-5" y="-12" width="10" height="12" fill="#8a5a34"/></g></g>`;
const TYPHOON=(x,y)=>`<g class="typh"><g transform="translate(${x} ${y})"><g class="spin3"><path d="M0 -14A14 14 0 1 1 -14 0A30 30 0 0 1 16 -32M0 14A14 14 0 0 1 14 0A30 30 0 0 1 -16 32" fill="none" stroke="#5b6b7c" stroke-width="10" stroke-linecap="round"/></g>${T(0,58,22,"台風","#3f4c59")}</g></g>`;
/* 断面図：左が日本海側、右が太平洋側 */
function cutScene(sec,season,n,city,o){
 const w=season==="w",mid=sec.one?316:sec.hi?258:306,c=w?"#2f7fd6":"#e8762c",L=sec.L,C=sec.C;
 const land=sec.one?`M282 330Q330 318 350 270Q376 176 402 150Q432 172 456 262Q476 312 520 316Q640 322 762 330V400H282Z`:`M282 330Q330 318 350 270Q376 176 402 150Q430 172 452 ${mid-34}Q480 ${mid} 520 ${mid}Q562 ${mid} 584 ${mid-44}Q612 152 642 126Q672 156 694 262Q716 316 762 330V400H282Z`;
 let g=`<defs>${MARK("#2f7fd6")}${MARK("#e8762c")}${MARK("#8d97a3")}<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${w?"#c9d8ea":"#a9e0fb"}"/><stop offset="1" stop-color="${w?"#eef4fa":"#eefaff"}"/></linearGradient></defs><rect width="900" height="400" fill="url(#sky)"/>`;
 g+=`<path d="M0 334H900V400H0Z" fill="#6fbfe8"/><path d="M0 268Q60 258 92 300L104 334V400H0Z" fill="#d9c9a0" stroke="#a89a78" stroke-width="2"/>`;
 if(!sec.hi&&sec.L[3]==="瀬戸内海")g+=`<path d="${land}" fill="#9bcf74" stroke="#5f8f45" stroke-width="2.5"/><path d="M484 ${mid-1}Q520 ${mid+16} 556 ${mid-1}Z" fill="#6fbfe8"/>`;else g+=`<path d="${land}" fill="#9bcf74" stroke="#5f8f45" stroke-width="2.5"/>`;
 g+=w?`<path d="M402 150Q388 164 378 190L390 184L398 196L408 184L418 192L426 180Q416 160 402 150Z${sec.one?"":"M642 126Q628 138 618 162L630 156L640 170L652 158L664 166Q654 140 642 126Z"}" fill="#fff"/>`:"";
 /* 暖流 */
 g+=`<path d="M120 362H262" class="flow" stroke="#e2384a" stroke-width="7" stroke-dasharray="16 10" stroke-linecap="round" fill="none"/><path d="M782 362H890" class="flow" stroke="${sec.cold?"#1573c9":"#e2384a"}" stroke-width="7" stroke-dasharray="16 10" stroke-linecap="round" fill="none"/>`;
 const steam=x=>[0,26,52].map((d,i)=>`<path class="steam" style="animation-delay:${i*.35}s" d="M${x+d} 326q-10 -14 0 -28t0 -28" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/>`).join("");
 if(w){
  g+=WIND("M30 120Q120 96 236 108",c)+(n>=3?WIND("M250 170Q318 178 352 122",c):"");
  if(n>=2)g+=steam(150)+steam(206);
  if(n>=3)g+=DROPS(262,396,152,150,1,22);
  if(n>=2)g+=CLOUD(268,118,.9,.3)+CLOUD(346,86,n>=3?1.15:.8,.8,n>=3?"#cfd8e2":"#fff");
  if(n>=4)g+=WIND("M428 104Q470 130 492 196","#8d97a3",9)+SUN(560,72,24)+`<g class="popin">${T(500,176,23,sec.dry||"かわいた風","#59636f","start")}</g>`+WIND("M660 92Q712 120 742 190","#8d97a3",7)+SUN(824,72,20);
 }else{
  g+=WIND("M872 120Q800 96 690 108",c)+(n>=3?WIND("M786 172Q722 182 690 120",c):"");
  if(n>=2)g+=steam(790)+steam(836);
  if(n>=3)g+=DROPS(652,784,150,152,0,24);
  if(n>=2)g+=CLOUD(786,118,.9,.3)+CLOUD(704,84,n>=3?1.2:.8,.8,n>=3?"#b9c4d0":"#fff");
  if(o.baiu){g+=CLOUD(520,64,1,.2,"#b9c4d0")+CLOUD(420,56,.95,.4,"#b9c4d0")+(n<4?CLOUD(318,66,.9,.6,"#b9c4d0")+DROPS(278,600,100,170,0,20):DROPS(268,400,110,170,0,9)+CLOUD(326,84,.8,.2));g+=`<path d="M262 24H760" stroke="#7a4fc0" stroke-width="5"/>`+[290,390,490,590,690].map((x,i)=>i%2?`<path d="M${x-12} 24A12 12 0 0 1 ${x+12} 24Z" fill="#e2384a"/>`:`<path d="M${x-12} 24H${x+12}L${x} 42Z" fill="#1573c9"/>`).join("")+T(210,32,22,"梅雨前線","#5b36a0")}
  if(n>=4&&!o.baiu)g+=WIND("M616 104Q570 130 548 196","#8d97a3",9)+SUN(470,72,24)+`<g class="popin">${T(540,176,23,"かわいた風","#59636f","end")}</g>`;
  if(n>=4&&o.baiu)g+=WIND("M616 112Q500 128 372 118","#8d97a3",6);
 }
 if(o.ty)g+=TYPHOON(836,226);
 const cx=[306,520,738],cy=[327,mid,327];C.forEach((k,i)=>{if(k)g+=HOUSE(cx[i],i===1&&L[3]==="瀬戸内海"?mid+2:cy[i],k===city)+`<g><rect x="${cx[i]-14-k.length*13}" y="${cy[i]+8}" width="${k.length*26+28}" height="34" rx="9" fill="${k===city?"#e2384a":"#fff"}" stroke="#e2384a" stroke-width="2"/>${T(cx[i],cy[i]+33,24,k,k===city?"#fff":"#c22b3c")}</g>`});
 const lb=(x,y,t,c)=>t?T(x,y,23,t,c).replace("<text ",'<text stroke="#fff" stroke-width="5" stroke-linejoin="round" '):"";
 g+=lb(44,300,L[0],"#6b5526")+lb(192,392,L[1],"#c22b3c")+lb(402,250,L[2],"#1f5a2b")+(L[3]&&L[3]!==""&&!C.includes(L[3])?lb(520,mid+66,L[3],"#1f5a2b"):"")+lb(642,232,L[4],"#1f5a2b")+lb(842,392,L[5],sec.cold?"#1467c4":"#c22b3c");
 g+=`<g><rect x="12" y="12" width="${w?168:168}" height="40" rx="20" fill="${w?"#2f7fd6":"#e8762c"}"/>${T(96,41,24,w?"冬・北西の風":"夏・南東の風","#fff")}</g>`;
 return `<svg viewBox="0 0 900 400" role="img" aria-label="${w?"冬":"夏"}の季節風と山地の断面図">${g}</svg>`}
const SCENES={
caldera:()=>`<svg viewBox="0 0 900 500" preserveAspectRatio="xMidYMid slice" role="img" aria-label="カルデラができるようす"><rect width="900" height="500" fill="#cfeefd"/>
 <g class="c-smoke">${CLOUD(450,46,1.5,.4,"#b7bcc6")}</g>${Array.from({length:12},(_,i)=>`<circle class="c-bomb" style="--dx:${(i-5.5)*30}px;animation-delay:${(.5+i*.16).toFixed(2)}s" cx="450" cy="96" r="${7+i%3*2}" fill="#f0592a"/>`).join("")}
 <g class="c-peak"><path d="M326 194L432 92H468L574 194L560 340H340Z" fill="#b57b50" stroke="#6b4427" stroke-width="3"/><path d="M432 92H468L484 108Q470 128 456 110Q446 136 432 112Q424 116 416 108Z" fill="#f0592a"/></g>
 <path d="M40 430L326 194Q344 232 352 334H548Q556 232 574 194L860 430V500H40Z" fill="#a86f45" stroke="#6b4427" stroke-width="3"/><path d="M352 334H548" stroke="#7cb85a" stroke-width="12" class="c-late"/>
 <path d="M0 428H900V500H0Z" fill="#8a5a38"/><ellipse class="c-magma" cx="450" cy="452" rx="170" ry="36" fill="#f0592a" stroke="#ffb84d" stroke-width="5"/>${T(450,460,24,"マグマ","#fff")}
 <g class="c-late">${HOUSE(410,330,0)}${HOUSE(460,330,1)}${HOUSE(508,330,0)}</g>
 <g class="c-label"><path d="M330 172H570M330 160V184M570 160V184" stroke="#e2384a" stroke-width="6" fill="none"/>${T(450,152,34,"カルデラ","#e2384a")}</g></svg>`,
energy:()=>`<svg viewBox="0 0 900 500" preserveAspectRatio="xMidYMid slice" role="img" aria-label="石炭から石油へ"><rect width="900" height="500" fill="#fff3d9"/><path d="M0 420H900V500H0Z" fill="#e7d3a4"/>
 <path d="M450 290L510 422H390Z" fill="#7a6a5a"/><g class="saw"><rect x="150" y="278" width="600" height="18" rx="9" fill="#5b4a3c"/>
 <g transform="translate(240 278)"><path d="M-78 0L-60 -52L-14 -84L40 -74L78 -34L84 0Z" fill="#3a3a42" stroke="#1f1f25" stroke-width="3"/><path d="M-60 -52L-10 -40L40 -74M-10 -40L-4 0M-10 -40L78 -34" stroke="#6a6a75" stroke-width="4" fill="none"/>${T(0,-100,38,"石炭","#33313a")}</g>
 <g transform="translate(660 278)"><rect x="-46" y="-112" width="92" height="112" rx="10" fill="#e8504f" stroke="#7e2323" stroke-width="3"/><path d="M-46 -76H46M-46 -38H46" stroke="#7e2323" stroke-width="4"/><path d="M0 -72q-14 20 0 28q14 -8 0 -28" fill="#33313a"/>${T(0,-128,38,"石油","#c22b3c")}</g></g>
 <g class="popin" style="animation-delay:1.4s"><path d="M350 90H540" stroke="#e2384a" stroke-width="12"/><path d="M536 64L586 90L536 116Z" fill="#e2384a"/>${T(450,62,28,"1960年代","#c22b3c")}</g></svg>`,
isle:o=>`<svg viewBox="0 0 900 400" role="img" aria-label="南の島と暖流"><rect width="900" height="400" fill="#bdeafd"/><path d="M0 210H900V400H0Z" fill="#3fc0d8"/><path d="M0 300Q220 280 450 300T900 296V400H0Z" fill="#2aa5c4"/>${SUN(770,76,36)}
 <path d="M250 232Q300 176 390 184Q470 150 560 196Q630 204 650 232Q450 262 250 232Z" fill="#f6e3a8" stroke="#c9ad62" stroke-width="2"/><path d="M286 220Q330 178 398 190Q470 160 548 202Q600 210 616 222Q450 236 286 220Z" fill="#7cc35a"/>
 ${[[350,196],[520,196]].map(([x,y])=>`<g transform="translate(${x} ${y})"><path d="M0 0Q8 -36 0 -66" stroke="#9a6b3c" stroke-width="8" fill="none"/>${[-70,-30,20,60,110].map(a=>`<path d="M0 -66q26 -22 48 0q-26 -8 -48 0" fill="#3f9e4a" transform="rotate(${a-20} 0 -66)"/>`).join("")}</g>`).join("")}
 ${HOUSE(436,206,1)}<g><rect x="396" y="214" width="80" height="34" rx="9" fill="#e2384a"/>${T(436,239,24,"那覇","#fff")}</g>
 <path class="flow" d="M60 372Q300 330 520 344T870 316" stroke="#e2384a" stroke-width="14" stroke-dasharray="30 18" fill="none" stroke-linecap="round"/>${T(300,318,28,"黒潮（暖流）","#fff")}
 ${o.ty?TYPHOON(690,130)+CLOUD(200,70,1.1,.2,"#b9c4d0")+DROPS(150,250,92,110,0,10)+T(200,34,22,"梅雨","#3f4c59"):""}</svg>`,
heat:(o,x)=>{const th=(x,c)=>`<rect x="${x-16}" y="60" width="32" height="200" rx="16" fill="#fff" stroke="#4a3b33" stroke-width="4"/><g class="${c}"><rect x="${x-7}" y="70" width="14" height="196" fill="#e2384a"/></g><circle cx="${x}" cy="272" r="25" fill="#e2384a" stroke="#4a3b33" stroke-width="4"/>`;
 return `<svg viewBox="0 0 900 400" role="img" aria-label="海と陸の温まりかたのちがい"><rect width="900" height="400" fill="#bfe6fb"/><rect class="winter" width="900" height="400" fill="#dfe6ee"/><path d="M0 250H440V400H0Z" fill="#4aa9dd"/><path d="M440 262Q520 240 560 200Q640 150 720 206Q800 250 900 244V400H440Z" fill="#9bcf74"/>
 <g class="summer">${SUN(450,64,30)}${T(450,140,30,"夏","#e8762c")}</g><g class="winter">${T(450,140,30,"冬","#2f7fd6")}${DROPS(395,505,30,70,1,9)}</g>
 ${th(200,"t-sea")}${th(690,"t-land")}${T(200,340,28,"海：変わりにくい","#fff")}${T(690,340,28,"陸：すぐ変わる","#1f5a2b")}${T(690,374,22,(x.g||"松本")+"（内陸）","#1f5a2b")}</svg>`}
};
/* 雨温図 */
function climSvg(k,o={}){
 const c=CLIM[k],mx=o.mx||400,X=i=>62+i*25.6,Y=v=>250-v/mx*200,V=t=>150-t*2.9,hl=o.hl||[],top=hl.length?hl.reduce((a,m)=>c.r[m-1]>c.r[a-1]?m:a,hl[0]):0;
 let g=`<rect width="400" height="300" rx="10" fill="#fff"/>`;
 for(let i=0;i<=4;i++){const y=250-i*50;g+=`<path d="M46 ${y}H356" stroke="${i===2?"#c3c9d3":"#e6e9ef"}" stroke-width="${i===2?1.6:1}"/>${T(361,y+5,14,mx/4*i,"#1573c9","start")}`}
 for(const t of [-20,0,20])g+=T(41,V(t)+5,14,t,"#e2384a","end");
 c.r.forEach((r,i)=>{const h=r/mx*200,on=!hl.length||hl.includes(i+1);g+=`<rect class="bar" style="animation-delay:${(i*.05).toFixed(2)}s" x="${X(i)-9.6}" y="${(250-h).toFixed(1)}" width="19.2" height="${h.toFixed(1)}" fill="${hl.length&&on?"#1467c4":"#4aa3e0"}" opacity="${on&&!o.hT?1:.32}"/>`+T(X(i),268,14,i+1,on?"#33313a":"#a5a5ad")});
 const P=c.t.map((t,i)=>`${X(i).toFixed(1)} ${V(t).toFixed(1)}`);
 g+=`<path d="M${P.join("L")}" fill="none" stroke="#e2384a" stroke-width="${o.hT?6:3.4}" stroke-linejoin="round" opacity="${hl.length?.45:1}"/>`+c.t.map((t,i)=>`<circle cx="${X(i)}" cy="${V(t).toFixed(1)}" r="${o.hT?5:3.4}" fill="#e2384a" opacity="${hl.length?.45:1}"/>`).join("");
 if(top){const y=Math.max(34,Y(c.r[top-1])-8);g+=`<g class="popin" style="animation-delay:.7s"><rect x="${Math.min(X(top-1)-34,284)}" y="${y-20}" width="70" height="24" rx="7" fill="#1467c4"/>${T(Math.min(X(top-1)+1,319),y-3,15.5,c.r[top-1]+"mm","#fff")}</g>`}
 if(o.hT){const m=o.hT,y=V(c.t[m-1]),x=Math.max(50,Math.min(250,X(m-1)-52));g+=`<g class="popin"><rect x="${x}" y="${y-46}" width="112" height="28" rx="8" fill="#e2384a"/>${T(x+56,y-26,17,m+"月 "+c.t[m-1]+"℃","#fff")}</g>`}
 g+=T(6,18,13,"気温℃","#e2384a","start")+T(394,18,13,"降水量mm","#1573c9","end")+(o.no?"":T(200,22,21,k,"#33313a"))+T(200,290,13.5,o.no?"月":`年平均 ${c.ta.toFixed(1)}℃　年降水量 ${c.ra}mm`,"#55525e");
 return `<svg viewBox="0 0 400 300" role="img" aria-label="${o.no?"雨温図":k+"の雨温図"}">${g}</svg>`}
/* 小さい雨温図（くらべる・クイズ用） */
function climMini(k,mx){const c=CLIM[k],X=i=>16+i*15.3,V=t=>96-t*1.75;
 return `<svg viewBox="0 0 200 176" role="img" aria-label="雨温図"><rect width="200" height="176" fill="#fff"/><path d="M6 96H194" stroke="#c3c9d3"/><text x="4" y="92" font-size="13" fill="#e2384a">0℃</text>${c.r.map((r,i)=>`<rect class="bar" style="animation-delay:${i*.04}s" x="${X(i)-5.8}" y="${(156-r/mx*124).toFixed(1)}" width="11.6" height="${(r/mx*124).toFixed(1)}" fill="#4aa3e0"/>`).join("")}<path d="M6 156H194" stroke="#555"/><path d="M${c.t.map((t,i)=>X(i).toFixed(1)+" "+V(t).toFixed(1)).join("L")}" fill="none" stroke="#e2384a" stroke-width="3.4"/>${[0,3,6,9].map(i=>T(X(i),171,13,i+1+"月")).join("")}</svg>`}
