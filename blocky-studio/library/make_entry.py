import json
title="Every Door Opens Somewhere New… Except to School 🚪 (voice: elevenlabs.io)"
desc="""In this town, every door opens somewhere new each morning. Your bathroom might be a castle. The fridge might be a volcano. And one kid has never once made it to school.

Everyone calls him Wrong Way. Then one morning, the sun doesn't come up, and being lost turns out to be exactly what the town needs.

Where would your door open today? Tell me in the comments 👇

An original animated story.
Voice: elevenlabs.io"""
tags="#animation #3danimation #story #storytime #shorts #animatedstory #fantasy #shortfilm"
v={"id":"doors","title":"Doors Open Somewhere New","made":"2026-12-30","length":"2 min 28","format":"9:16, 720 × 1280","lang":"Anglais","voice":"Liam (ElevenLabs)",
"video":"media/doors.mp4","thumb":"media/doors.jpg","file":"doors-open-somewhere-new",
"postTitle":title,"description":desc,"hashtags":tags,"script":open('projects/doors/script.txt').read().strip(),
"notes":["Voix du plan gratuit : garde « elevenlabs.io » dans le titre et ne monétise pas la vidéo.","18 bruitages viennent d'un pack sans licence indiquée. Ils peuvent être remplacés."]}
json.dump([v],open('library/videos.json','w'),ensure_ascii=False,indent=1); print(len(title),len(desc))
script=' '.join(c['w'] for c in json.load(open('out/short/plan.json'))['captions'])
short={**v,"id":"doors-short","title":"The Volcano Fridge","length":"56 s","video":"media/doors-short.mp4","thumb":"media/doors-short.jpg","file":"the-volcano-fridge",
"postTitle":"My Teacher Opened the Fridge and Found a VOLCANO 🌋 (voice: elevenlabs.io)",
"description":"""In this town, every door opens somewhere new each morning. Even the fridge.

And the most lost kid in town is about to be the only one who can bring back the sun.

What would be behind YOUR fridge door? 👇

An original animated story.
Voice: elevenlabs.io""","hashtags":"#animation #3danimation #story #storytime #animatedstory #fantasy",
"script":"""My teacher opened the fridge and found a volcano. In this world, every door opens somewhere new each morning. And me, I'm the most lost kid in town. I have never once made it to school.

Then one morning, every door in town showed the same black, empty field. The mayor sent his fastest runner. She was lost in ten steps.

But I wasn't scared. For me, lost is just a normal morning. So I walked into the dark and asked anyway. "Need a hand?"

Far away, somebody laughed. "You're late," said Grandpa. He was leaning on the biggest door in the world, with the sun stuck behind it. He had pushed it open every morning for three years, and now his back was done.

We pushed. Creak! Then it stopped, too heavy for two. There are no wrong doors. They take you to whoever needs you. And today, somebody needed everybody.

Push. Push. Push! The morning came pouring out. And I still haven't made it to school.""",
"notes":["Version courte de « Doors Open Somewhere New », avec une ouverture plus rapide. Publie-la comme une nouvelle vidéo."]+v["notes"]}
json.dump([short,v],open('library/videos.json','w'),ensure_ascii=False,indent=1); print(len(short["postTitle"]))
import re; z=lambda t:re.sub(r"[^a-z' ]","",t.lower().replace("\n"," ")).split(); assert z(script)==z(short["script"]),"script and captions differ"
ocean={**v,"id":"ocean","title":"There's an Ocean in My Kitchen","made":"2027-01-02","length":"60 s","video":"media/ocean.mp4","thumb":"media/ocean.jpg","file":"theres-an-ocean-in-my-kitchen",
"postTitle":"I Forgot to Shut ONE Door… Now There's an Ocean in My Kitchen 🌊 (voice: elevenlabs.io)",
"description":"""In this town, every door opens somewhere new each morning. There's only one rule: always shut it behind you.

Somebody was late for school.

What would come through YOUR door? 👇

An original animated story.
Voice: elevenlabs.io""","hashtags":"#animation #3danimation #story #storytime #animatedstory #ocean",
"script":open('projects/ocean/script.txt').read().strip(),"notes":["Épisode 2. La fin renvoie au début : la vidéo peut tourner en boucle."]+v["notes"]}
json.dump([ocean,short,v],open('library/videos.json','w'),ensure_ascii=False,indent=1); print(len(ocean["postTitle"]))
