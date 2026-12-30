"""The short cut's three opening shots: the fridge is already bursting open on the first frame.
Run from the studio root; writes out/short/hook.json (render it with composition Final)."""
import json,copy
F=json.load(open('projects/doors/final.json')); sh=F['shots']; s={x['id']:x for x in sh['shots']}
a=copy.deepcopy(s['fridge']); t=a['actors'][0]
t.update(pos=[1.75,-2.6],yaw=-14,clips=[{'clip':'shrugOut','at':-20}],faces=[{'f':0,'v':'scream'}],blink=False)
for v in a['vfx']:
    if v['type']=='fridge': v.update(pos=[-1.5,0,-5],yaw=8,open=[[0,84],[6,122]],light=30,gain=1.9,scale=1.12)
a['vfx'].append({'type':'embers','count':90,'box':[7,9,7],'centre':[-0.8,4.5,-1.5],'size':0.13})
a['camera']={'fov':47,'keys':[{'f':0,'pos':[1.1,4.4,9.2],'target':[0.45,4.4,-4]},{'f':32,'pos':[1.0,4.5,7.2],'target':[0.6,4.6,-4],'ease':'linear'}],
 'shake':[{'f0':0,'f1':33,'ampDeg':[0.25,0.08],'mode':'alt','bursts':2}]}
b=copy.deepcopy(s['fridge2']); b['actors'][0]['faces']=[{'f':0,'v':'hollowShock'}]
c=copy.deepcopy(s['volcano']); c['camera']['keys'][1]['pos']=[1.0,3.7,9.6]; c['vfx'][0]['count']=260
caps=[{**k,'f':k['f']-200} for k in F['captions'] if 200<=k['f']<281]
json.dump({'shots':{**{k:v for k,v in sh.items() if k!='shots'},'shots':[a,b,c]},'captions':caps},open('out/short/hook.json','w'))
