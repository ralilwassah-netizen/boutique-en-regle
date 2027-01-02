"""Thumbnail input: the flooded kitchen, closer, without captions. Render out/thumb_ocean.json as a still, then run thumb_text.py"""
import json,copy
f=json.load(open('projects/ocean/final.json')); sh=f['shots']; a=copy.deepcopy(next(x for x in sh['shots'] if x['id']=='hook')); a['frames']=1; a['startAt']=3
k=a['actors'][0]; k['faces']=[{'f':0,'v':'scream'}]; k['clips']=[{'clip':'sit','at':-20},{'clip':'armsUp','at':-20}]; k.pop('talk',None)
a['camera']={'fov':47,'keys':[{'f':0,'pos':[-0.5,6.6,10.6],'target':[0.3,5.0,-4]}]}
for v in a['vfx']:
    if v['type']=='fish' and v['jump']['from'][0]<0: v['jump'].update({'from':[-2.6,3,0.6],'to':[-2.2,3,0.8],'height':4.2,'f0':-20,'f1':26}); v['size']=1.5
json.dump({'shots':{**{q:v for q,v in sh.items() if q!='shots'},'width':1080,'height':1920,'shots':[a]},'captions':[]},open('out/thumb_ocean.json','w'))
