"""Props for the channel images. Run from the studio root, then render out/brand_*.json with `remotion still ... Final`."""
import json,copy
f=json.load(open('projects/doors/final.json')); sh=f['shots']; s={x['id']:x for x in sh['shots']}
def mk(name,shot,w,h):
    shot['frames']=1
    json.dump({'shots':{**{k:v for k,v in sh.items() if k!='shots'},'width':w,'height':h,'shots':[shot]},'captions':[]},open(f'out/brand_{name}.json','w'))
# profile picture: the hero's face in the open red door, space behind
a=copy.deepcopy(s['end']); k=a['actors'][0]
k.update(pos=[0,3.2],yaw=8,faces=[{'f':0,'v':'bigHappy'}],clips=[]); k.pop('talk',None)
d=a['vfx'][0]; d.pop('label',None); d['color']='#c8453a'; d['size']=[5.4,8]
a['camera']={'fov':21,'keys':[{'f':0,'pos':[0.3,4.9,10.0],'target':[0.05,4.75,3]}]}
mk('avatar',a,1024,1024)
# banner: a row of open doors, hero and Grandpa's side of the cast at both ends
b=copy.deepcopy(s['end']); base=copy.deepcopy(b['vfx'][0]); base.pop('label',None)
wall=base['wall']; wall['width']=23; wall['height']=26
b['vfx']=[]
for i,(x,c,t) in enumerate([(-11.5,'#c8453a','beach'),(11.5,'#3a7fb0','space')]):
    v=copy.deepcopy(base); v.update(pos=[x,0,0],color=c,through=t,open=104,hinge='left' if i==0 else 'right')
    v['wall']=dict(wall)
    b['vfx'].append(v)
b['actors']=[{'character':'kid','pos':[-7.6,3],'yaw':14,'clips':[{'clip':'wave','at':-12}],'faces':[{'f':0,'v':'bigHappy'}]},
 {'character':'grandpa','pos':[7.6,3],'yaw':-14,'clips':[],'faces':[{'f':0,'v':'happyArcs'}]}]
b['shadow']={'focus':[0,3,2],'extent':34}
b['camera']={'fov':30,'keys':[{'f':0,'pos':[0,5,33],'target':[0,4.6,0]}]}
mk('banner',b,2048,1152)
