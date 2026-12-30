"""Writes library/brand.json: the channel's name, bios and colours shown in the page's "La chaîne" tab."""
import json
b={"name":"Wrong Door Stories","handle":"@wrongdoorstories","alts":"@wrongdoor.stories, @wrongdoorshorts, @thewrongdoorstories","tagline":"Every door is a new story",
"tiktok":"Every door opens a new story 🚪\nAnimated shorts. Which one is yours?",
"instagram":"Every door opens a new story 🚪\nOriginal animated shorts about getting lost and finding something better.\nWhich door is yours?",
"youtube":"""Welcome to Wrong Door Stories 🚪

Every video opens a door on a new world: strange towns, impossible rules, and the people who have to live with them. Short, original animated stories with a twist and a warm ending.

There are no wrong doors. Subscribe and see where the next one opens.""",
"colors":[["Rouge porte","#C8453A"],["Vert du héros","#2E8263"],["Moutarde","#D9A648"],["Jaune titre","#FFD21F"],["Nuit","#140C1E"]]}
assert len(b["tiktok"])<=80 and len(b["instagram"])<=150 and len(b["youtube"])<=1000, [len(b[k]) for k in("tiktok","instagram")]
json.dump(b,open('library/brand.json','w'),ensure_ascii=False,indent=1); print([len(b[k]) for k in("tiktok","instagram","youtube")])
