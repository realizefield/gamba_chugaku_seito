/* 中学数学の各教材ページに「テキスト・確認プリント」のボタンを加える。
   使い方: <script src="…/chugaku_tangen/bar.js" data-page="kakuritsu" defer></script>
   PAGES: 章番号・見出しの場所(CSS)・見出しの言葉・ラベル・テキストの章番号(章番号とちがうとき)。見出しのすぐ下にボタンの列を入れる。
   code は単元カードのコード(MA01 など)をファイル名に使う教材で、カードのすぐ下に入れる（コードの場所を CSS か属性名で書く）。
   inside:1 は見出しではなくカードの中に入れる。print はプリントの置き場(別のフォルダーにあるとき)。 */
(function(){
  var me=document.currentScript, base=me.src.replace(/[^\/]*$/,'');
  var PAGES={
    nijikansu:{key:'nijikansu',css:'.g-sec',rules:[[1,/^1　/],[2,/^2　/],[3,/^3　/],[4,/^4　/],[5,/^5　/],[6,/^6　/],[7,/^7　/]]},
    mojishiki:{key:'mojishiki',css:'.unit-hd,.group-label',rules:[[1,/文字式の操作/],[2,/基本の倍数証明/],[3,/連続する整数/],[5,/条件を代入して/,'5 整数の性質・式の値'],[4,/桁・倍数の高度な証明/,'4 2けた・3けたの整数の証明'],[5,/桁・倍数の高度な証明/,'5 整数の性質・式の値']]},
    kakuritsu:{key:'kakuritsu',css:'#main .grp,.grp',rules:[[1,/^第1章/],[2,/^第2章/],[3,/^第3章/],[4,/^第4章/],[5,/^第5章/]],style:'grid-column:1/-1'},
    heikosen:{key:'heikosen',css:'h2',rules:[[1,/^1　/],[2,/^2　/],[3,/^応用1　/,'三角形の角と外角'],[4,/^応用4　/,'多角形の内角と外角'],[5,/^応用7　/,'角の二等分線と角'],[6,/^応用10　/,'星形とちょうちょ形の角']]},
    goudou:{key:'goudou',css:'h2.ch',shift:1,rules:[[0,/^合同条件と/],[1,/^3組の辺/],[2,/^2組の辺/],[3,/^1組の辺/],[4,/^合同から言える/],[5,/^二等辺三角形/],[6,/^直角三角形/],[7,/^角をたす/],[8,/^角をひく/],[9,/^平行四辺形と/]]},
    heikou:{key:'heikou',css:'h2.ch',shift:1,rules:[[0,/^平行四辺形の定義/],[1,/^平行四辺形になる/],[2,/^長方形/],[3,/^等積変形/]]},
    sakuzu:{key:'sakuzu',css:'h2',rules:[[1,/^基本①/],[2,/90°の角/],[3,/3点を通る円/],[4,/長方形の折り目/],[4,/が最短/],[5,/対称な点/]]},
    dosuu:{key:'data',css:'h2',rules:[[1,/^1\. /,'1 度数分布表とヒストグラム'],[2,/^2\. /,'2 代表値'],[2,/^4\. /,'2 代表値'],[2,/^5\. /,'2 代表値']]},
    hakohige:{key:'data',css:'h2',rules:[[2,/^0　/,'2 代表値'],[1,/^0-2/,'1 度数分布表とヒストグラム'],[3,/^1　/,'3 四分位数と四分位範囲'],[4,/^2　/,'4 箱ひげ図'],[4,/^3　/,'4 箱ひげ図'],[4,/^4　/,'4 箱ひげ図']]},
    souji:{key:'souji',css:'h2',rules:[[1,/^①/],[2,/^②/],[3,/^③/],[4,/^④/],[5,/^⑤/],[6,/^⑥/],[7,/^⑦/],[8,/^⑧/],[9,/^⑨/],[10,/^⑩/]]},
    keiryo:{key:'keiryo',css:'h2',rules:[[1,/^①/],[2,/^②/],[3,/^③/],[4,/^④/],[5,/^⑤/],[6,/^⑥/]]},
    sanheihou:{key:'sanheihou',css:'h2',rules:[[1,/^①/]]},
    sanheihou2:{key:'sanheihou',css:'h2',rules:[[2,/^1\. /,'この単元']]},
    sanheihou3:{key:'sanheihou',css:'h2',rules:[[3,/^1\. /,'この単元']]},
    sanheihou4:{key:'sanheihou',css:'h2',rules:[[4,/^1\. /,'この単元']]},
    sanheihou5:{key:'sanheihou',css:'h2',rules:[[5,/^1\. /,'この単元']]},
    sanheihou6:{key:'sanheihou',css:'h2',rules:[[6,/^1\. /,'この単元']]},
    sanheihou7:{key:'sanheihou',css:'h2',rules:[[7,/^1\. /,'この単元']]},
    sanheihou8:{key:'sanheihou',css:'h2',rules:[[8,/^1\. /,'この単元']]},
    sanheihou9:{key:'sanheihou',css:'h2',rules:[[9,/^1\. /,'この単元']]},
    'sanheihou-ouyou':{key:'sanheihou-ouyou',css:'h2',rules:[[1,/^①/],[2,/^②/],[3,/^③/],[4,/^④/],[5,/^⑤/]]},
    keisan:{key:'keisan',css:'.unit-card',code:'.u-code',print:'../renshu_keisan/'}, // 単元コードがファイル名になる
    bunsho:{key:'bunsho',css:'.u-card',code:'data-id'}, // カードの data-id がファイル名になる
    menseki:{key:'menseki',css:'.card',inside:1,print:'../menseki_print/',rules:[[1,/^①/,'',1],[2,/^②/,'',1],[3,/^③/,'',1],[4,/^④/,'',1],[5,/^⑤/,'',2],[6,/^⑥/,'',3],[7,/^⑦/,'',3],[8,/^⑧/,'',4],[9,/^⑨/,'',4],[10,/^⑩/,'',5],[11,/^⑪/,'',5]]}
  };
  var P=PAGES[me.getAttribute('data-page')]; if(!P) return;
  var st=document.createElement('style');
  st.textContent='.pt-bar{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin:6px 0 10px;font-size:14px;line-height:1.5}'+
    '.pt-bar b{font-size:13px;color:#33475b}'+
    '.pt-bar a{display:inline-block;font-weight:bold;text-decoration:none;padding:5px 12px;border-radius:14px;border:1.5px solid #1553a0;background:#fff;color:#1553a0}'+
    '.pt-bar a.p{background:#1553a0;color:#fff}.pt-bar a.k{border-color:#b8c4d2;color:#52606d}'+
    '@media print{.pt-bar{display:none}}';
  document.head.appendChild(st);
  function pad(n){return (n<10?'0':'')+n;}
  function fname(c){return P.key==='bunsho'||/^M[ABC]/.test(c)?c:c.toLowerCase();} // MA01 / md01
  function bar(n,label,tn){
    var u=base+P.key+'/'+(P.code?fname(n):'u'+pad((tn||n)+(P.shift||0)))+'_', v=P.print?base+P.print+(P.code?fname(n):'u'+pad(n))+'_':u, d=document.createElement('div');
    d.className='pt-bar'; if(P.style) d.style.cssText=P.style;
    d.innerHTML=(label?'<b>'+label+'</b>':'')+[['text','📖 テキスト',''],['text_kaitou','テキストの解答','k'],['mondai',P.inside?'📝 確認プリント':'📝 確認プリント（A4表裏）','p'],['kaitou','プリントの解答','k']].map(function(x){
      return '<a class="'+x[2]+'" href="'+(x[0].indexOf('text')?v:u)+x[0]+'.pdf" target="_blank" rel="noopener">'+x[1]+'</a>';}).join('');
    if(P.inside) d.addEventListener('click',function(e){e.stopPropagation();}); // カードを開かずにPDFだけ開く
    return d;
  }
  function put(){
    var hs=[].slice.call(document.querySelectorAll(P.css));
    if(P.code){ hs.forEach(function(h){
      if(h.getAttribute('data-pt')) return;
      var c=h.getAttribute(P.code)||h.querySelector(P.code).textContent.trim();
      h.parentNode.insertBefore(bar(c),h.nextSibling); h.setAttribute('data-pt','1'); });
      return; }
    P.rules.forEach(function(r){
      hs.some(function(h){
        if(!r[1].test(h.textContent.trim())) return false;
        var id=r[0]+':'+r[1].source, done=(h.getAttribute('data-pt')||'').split('|');
        if(done.indexOf(id)<0){
          if(P.inside) h.appendChild(bar(r[0],r[2],r[3]));
          else{ var a=h; while(a.nextElementSibling&&a.nextElementSibling.className==='pt-bar') a=a.nextElementSibling;
          a.parentNode.insertBefore(bar(r[0],r[2],r[3]),a.nextSibling); }
          h.setAttribute('data-pt',done.concat(id).join('|'));
        }
        return true;
      });
    });
  }
  put();
  var t; new MutationObserver(function(){clearTimeout(t);t=setTimeout(put,50);}).observe(document.body,{childList:true,subtree:true});
})();
