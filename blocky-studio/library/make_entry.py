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
