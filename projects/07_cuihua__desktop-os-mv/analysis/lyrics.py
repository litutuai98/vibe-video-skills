import re,json
from pathlib import Path
src=Path('../07_cuihua_shared/verified.lrc').read_text()
en=["I heard you say","Your village was full of girls","I rode my bike to the foot of the village","You bought me a pack of Honghe at the corner shop","Let's go right now","Come steal a watermelon with me","Uncle caught us","Six years went by in a blink","You came back speaking Mandarin","I won't roll up your cuffs again","Our love hit the brakes","You really don't miss me","And you got into his BMW","Oh, Cuihua","You can't answer me face to face","I'm on my knees asking why","I can't keep talking to myself","Oh, Cuihua","My girl","Cuihua","Where are you?","Cuihua","I can't keep talking to myself","You came so quietly","Just as quietly as you left"]
keys="听见 姑娘 摩托 红河 出发 西瓜 发现 六年 普通话 卷裤脚 急刹 牵挂 宝马 翠花 回答 为啥 一个人 翠花 姑娘 翠花 哪儿 翠花 一个人 轻轻 轻轻".split()
lines=re.findall(r'\[(\d+):(\d+\.\d+)\](.+)',src)
assert len(lines)==len(en)
times=[int(m)*60+float(s) for m,s,_ in lines]+[58.05]
data=[]
for i,((m,s,w),e,k) in enumerate(zip(lines,en,keys)):
 data.append(dict(start=times[i],end=times[i+1],carrier='recall-'+str(i),zh=w,en=e,key=k if k in w else w[-2:]))
Path('src/lyrics.js').write_text("window.LYRICS_CONFIG={mode:'integrated',autoDedupe:true};\nwindow.CLIMAX_EVENTS=[];\nwindow.LYRICS="+json.dumps(data,ensure_ascii=False,indent=2)+";\n")
