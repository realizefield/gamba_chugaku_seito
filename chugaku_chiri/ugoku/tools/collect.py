"""できた声を ugoku/voice に入れ、cues.js（長さと、語句を言い始める秒）を作る"""
import json,os,shutil
D=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'); S='/tmp/vx/ug'
ids=json.load(open('/tmp/vx/ugoku.json')); V=os.path.join(D,'voice'); os.makedirs(V,exist_ok=True)
for f in os.listdir(V):
    if f[:-4] not in ids: os.remove(os.path.join(V,f))
C={}
for k in ids:
    C[k]=json.load(open(f'{S}/{k}.json')); shutil.copy(f'{S}/{k}.mp3',V)
open(os.path.join(D,'cues.js'),'w').write('/* tools/collect.py が作る。声の長さ d と、語句を言い始める秒 c */\nconst CUES='+json.dumps(C,ensure_ascii=False,separators=(',',':')).replace('},"v','},\n"v')+';\n')
print(len(C),'文',round(sum(x['d'] for x in C.values())/60,1),'分')
