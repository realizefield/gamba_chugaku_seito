"""四国めたん（VOICEVOX）の声を作る。 使い方: synth.py <番号> <並列数>
/tmp/vx の準備は 地理探究/src/README.md「音声」と同じ。先に tools/export.js で /tmp/vx/ugoku.json を作る。
文ごとに mp3 と、語句を言い始める秒（c）・長さ（d）を記録する。できている文は作り直さない。"""
import json,sys,io,wave,glob,subprocess,os
sys.path.insert(0,'/tmp/vx')
from voicevox_core.blocking import Onnxruntime,Synthesizer,VoiceModelFile
from cmp import mk,fix
n,N=int(sys.argv[1]),int(sys.argv[2]); O='/tmp/vx/ug'; os.makedirs(O,exist_ok=True)
sy=Synthesizer(Onnxruntime.load_once(filename=glob.glob('/tmp/vx/ort/**/lib*onnxruntime.so',recursive=True)[0]),mk(),cpu_num_threads=1)
with VoiceModelFile.open('/tmp/vx/0.vvm') as m: sy.load_voice_model(m)
def lens(q):
    L=[]
    for p in q.accent_phrases:
        for m in p.moras: L.append((m.consonant_length or 0)+m.vowel_length)
        if p.pause_mora: L.append(p.pause_mora['vowel_length'] if isinstance(p.pause_mora,dict) else p.pause_mora.vowel_length)
    return L
for i,(k,x) in enumerate(json.load(open('/tmp/vx/ugoku.json')).items()):
    if i%N!=n or os.path.exists(f'{O}/{k}.json'): continue
    q=sy.create_audio_query(fix(x['t']),2); q.speed_scale=1.0; q.pre_phoneme_length=0.08; q.post_phoneme_length=0.15; q.volume_scale=1.1
    L=lens(q); c={}
    for w,at in x['k'].items():
        pre=fix(x['t'][:at]) if at else ''
        m=len(lens(sy.create_audio_query(pre,2))) if pre.strip('、。！？ ') else 0
        if m and x['t'][at-1] in '、。！？': m+=1
        c[w]=round(0.08+sum(L[:m]),2)
    w=wave.open(io.BytesIO(sy.synthesis(q,2))); pcm=w.readframes(w.getnframes())
    subprocess.run(['ffmpeg','-y','-v','error','-f','s16le','-ar','24000','-ac','1','-i','-','-b:a','32k','-map_metadata','-1',f'{O}/{k}.mp3'],input=pcm,check=True)
    json.dump({'d':round(len(pcm)/48000,2),'c':c},open(f'{O}/{k}.json','w'))
