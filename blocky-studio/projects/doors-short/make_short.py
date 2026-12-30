"""Builds the ~55 s cut of "doors" from the finished render, the raw narration and a new opening.
usage (from the studio root): python projects/doors-short/make_short.py audio|video
Picture and voice are cut at the same frames, so captions stay in sync."""
import json,sys,wave,subprocess,os,numpy as np
import imageio_ffmpeg
O='out/short'; FF=imageio_ffmpeg.get_ffmpeg_exe(); FPS=30
F=json.load(open('projects/doors/final.json')); shots=F['shots']['shots']
START={}; t=0
for x in shots: START[x['id']]=(t,t+x['frames']); t+=x['frames']
ORDER='fridge fridge2 volcano hook hook2 town me lost school school2 thenone every emptyfield mayor tensteps notscared normal walkedin anyway hand2 faraway turn late biggest stuck everymorning threeyears back pushed creak stopped heavy nowrong2 take whoever today everybody push1 push2 push3 pouring still end'.split()
KEEP={'volcano':8,'anyway':9,'hand2':11,'late':9,'heavy':9,'everybody':9,'pouring':12,'back':9}   # silent frames kept at the end of a shot (default 4)
w=wave.open('projects/doors/audio/narration.wav'); SR=w.getframerate()
A=np.frombuffer(w.readframes(w.getnframes()),np.int16).reshape(-1,w.getnchannels())[:,0].astype(np.float32)/32768
db=lambda f:20*np.log10(np.sqrt((A[f*SR//FPS:(f+1)*SR//FPS]**2).mean()+1e-12)+1e-6) if (f+1)*SR//FPS<=len(A) else -99
SEG=[]
for i in ORDER:
    a,b=START[i]
    if i!='end':
        k=b
        while k>a+8 and db(k-1)<-42: k-=1
        b=min(b,k+KEEP.get(i,4))
    SEG.append((i,a,b))
total=sum(b-a for _,a,b in SEG)
if sys.argv[1]=='audio':
    out=[];snd=[];pos=0;src=json.load(open('projects/doors/sounds.json'));fade=int(.008*SR);prev=None
    for i,a,b in SEG:
        s=A[a*SR//FPS:b*SR//FPS].copy(); s=np.pad(s,(0,(b-a)*SR//FPS-len(s)))
        if prev!=a: s[:fade]*=np.linspace(0,1,fade)
        out.append(s)
        nxt=SEG[len(out)][1] if len(out)<len(SEG) else None
        if nxt!=b: s[-fade:]*=np.linspace(1,0,fade)
        prev=b
        for q in src:
            f=q['t']*FPS
            if q.get('dur'):
                x0,x1=max(a,f),min(b,f+q['dur']*FPS)
                if x1-x0>3: snd.append({**q,'t':(pos+x0-a)/FPS,'dur':(x1-x0)/FPS})
            elif a-.01<=f<b and i not in('fridge','volcano') and q['type'] not in('riser','riser_burst'): snd.append({**q,'t':(pos+f-a)/FPS})
        if i=='fridge': snd+=[{'t':0,'type':'hit'},{'t':0,'type':'whoosh_short'}]
        if i=='volcano': snd+=[{'t':pos/FPS,'type':'hit','gain':2},{'t':pos/FPS,'type':'thunder','gain':-6}]
        if i=='push1': snd.append({'t':pos/FPS,'type':'riser','gain':-3})
        pos+=b-a
    v=np.concatenate(out); k=wave.open(O+'/voice.wav','wb');k.setnchannels(1);k.setsampwidth(2);k.setframerate(SR);k.writeframes((np.clip(v,-1,1)*32767).astype(np.int16).tobytes());k.close()
    nz=np.nonzero(np.abs(v)>.004)[0][-1]/SR
    json.dump({'speech_end':round(nz+.08,3)},open(O+'/words.json','w')); json.dump(snd,open(O+'/sounds.json','w'),indent=1)
    caps=[];pos=0
    for i,a,b in SEG: caps+=[{'w':c['w'],'f':pos+c['f']-a} for c in F['captions'] if a<=c['f']<b]; pos+=b-a
    json.dump({'captions':caps,'frames':total,'cuts':[int(x) for x in np.cumsum([b-a for _,a,b in SEG])[:-1]]},open(O+'/plan.json','w'))
    print(total,'frames',round(total/FPS,2),'s, speech ends',round(nz,2)); print(' '.join(c['w'] for c in caps))
else:
    import cv2
    p=subprocess.Popen([FF,'-y','-v','error','-f','rawvideo','-pix_fmt','bgr24','-s','720x1280','-r','30','-i','-','-i',O+'/mix.wav','-map','0:v','-map','1:a',
     '-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-c:v','libx264','-preset','medium','-crf','18','-color_primaries','bt709','-color_trc','bt709','-colorspace','bt709','-color_range','tv',
     '-af','volume=-1dB,aresample=192000,alimiter=limit=0.68:level=false:attack=2:release=60,aresample=48000','-c:a','aac','-b:a','192k','-movflags','+faststart',O+'/doors_short.mp4'],stdin=subprocess.PIPE)
    n=0;cap=None;cur=None
    for i,a,b in SEG:
        for f in range(a,b):
            if a>=200 and a<281: g=f-200;path=f'{O}/hook_{g//27*27}.mp4';off=g%27
            else: path=f'out/final_parts/{f//150*150:05d}.mp4';off=f%150
            if cur is None or cur[0]!=path or cur[1]!=off:
                cap=cv2.VideoCapture(path)
                for _ in range(off): cap.grab()
            ok,im=cap.read(); assert ok,(path,off); cur=(path,off+1); p.stdin.write(im.tobytes()); n+=1
    p.stdin.close(); assert p.wait()==0; print(n,'frames')
