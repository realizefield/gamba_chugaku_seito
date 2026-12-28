/* 台本（uNN.js）から、読み上げる文を取り出す → text.json */
const fs=require('fs'),vm=require('vm'),path=require('path'),D=path.join(__dirname,'..');
global.UGOKU=[];for(const f of fs.readdirSync(D).filter(f=>/^u\d+\.js$/.test(f)))vm.runInThisContext(fs.readFileSync(path.join(D,f),'utf8'));
vm.runInThisContext(fs.readFileSync(path.join(D,'hash.js'),'utf8')+';global.VID=VID;global.COMMON=COMMON');
const out={};const add=(t,k)=>{const id=VID(t);const plain=t.replace(/\[\[|\]\]/g,'');const o=out[id]=out[id]||{t:plain,k:{}};
 if(o.t!==plain)throw Error('hash '+t);let i=0,m,re=/\[\[(.+?)\]\]/g;while(m=re.exec(t)){o.k[m[1]]=t.slice(0,m.index).replace(/\[\[|\]\]/g,'').length}
 (k||[]).forEach(x=>{const j=plain.indexOf(x);if(!(x in o.k))o.k[x]=j<0?0:j})};
Object.values(COMMON).flat().forEach(t=>add(t));
for(const u of UGOKU)for(const s of u.secs){for(const p of s.steps)add(p.t,(p.p||[]).map(x=>x[0]));for(const p of s.steps)for(const x of p.p||[])if(x[5])add(x[5]);for(const c of Object.values(s.cq||{}))add(c)}
fs.writeFileSync(process.argv[2],JSON.stringify(out));
console.log(Object.keys(out).length,'文',Object.values(out).reduce((a,b)=>a+b.t.length,0),'字');
