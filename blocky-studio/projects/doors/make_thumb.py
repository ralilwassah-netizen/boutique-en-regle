import json,copy
f=json.load(open('projects/doors/final.json')); sh=f['shots']; s={x['id']:x for x in sh['shots']}
def mk(name,shot):
    shot['frames']=1
    d={'shots':{**{k:v for k,v in sh.items() if k!='shots'},'width':1080,'height':1920,'shots':[shot]},'captions':[]}
    json.dump(d,open(f'out/thumb_{name}.json','w'))
# A: the school door opens on space, hero shocked in front
a=copy.deepcopy(s['end']); k=a['actors'][0]
k.update(pos=[-0.75,3.4],yaw=8,faces=[{'f':0,'v':'hollowShock'}],clips=[{'clip':'armsUp','at':-20}]); k.pop('talk',None)
a['camera']={'fov':47,'keys':[{'f':0,'pos':[0.2,3.9,13.4],'target':[-0.1,4.5,2]}]}
mk('A',a)
# B: small hero from behind... giant door ajar, hero turned to us
b=copy.deepcopy(s['creak']); b['actors']=[x for x in b['actors'] if x['character']=='kid']
k=b['actors'][0]; k.update(pos=[-0.6,1.5],yaw=14,faces=[{'f':0,'v':'hollowShock'}],clips=[{'clip':'shrugOut','at':-20}])
b['camera']={'fov':50,'keys':[{'f':0,'pos':[0,3.6,11.5],'target':[1.6,7.2,-8]}]}
for v in b['vfx']:
    if v['type']=='door': v['open']=-24
    if v['type']=='glow': v['gain']=.6
    if v['type']=='lamp': v['gain']=26
    if v['type']=='rays': v['gain']=.22
    if v['type']=='meadow': v['clear']=[[-0.6,1.5,1]]
mk('B',b)
