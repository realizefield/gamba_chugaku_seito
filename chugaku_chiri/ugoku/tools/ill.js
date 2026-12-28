/* 台本で使う絵カードを、data/uNN.js の ill から取り出して ill.js を作る */
const fs=require('fs'),path=require('path'),D=path.join(__dirname,'..');global.window=global;global.UNITS=[];global.UGOKU=[];
for(const f of fs.readdirSync(D).filter(f=>/^u\d\d\.js$/.test(f))){(0,eval)(fs.readFileSync(path.join(D,'../data',f),'utf8'));(0,eval)(fs.readFileSync(path.join(D,f),'utf8'))}
const o={};for(const u of UGOKU)for(const s of u.secs)for(const p of s.steps)if(p.il){const [a,b,c]=p.il.split('-').map(Number);o[p.il]=UNITS.find(u=>u.no===a).secs[b].ill[c].svg}
fs.writeFileSync(path.join(D,'ill.js'),'/* 絵カード（tools/ill.js が、data/uNN.js の ill から取り出したもの） */\nconst ILL='+JSON.stringify(o).replace(/,"(\d+-\d)/g,',\n"$1')+';\n');console.log(Object.keys(o).length,'枚');
