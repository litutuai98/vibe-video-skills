"""Check delivery metadata and rebuild the contact sheet from 42 final pre-encode frames."""
import json
import re
import subprocess as sp
from pathlib import Path
from os import chdir
from PIL import Image, ImageDraw

chdir(Path(__file__).resolve().parent)
target='out/final.mp4'
probe=json.loads(sp.check_output(['ffprobe','-v','error','-show_streams','-of','json',target]))
video,audio=(next(q for q in probe['streams'] if q['codec_type']==kind) for kind in ['video','audio'])
assert (video['width'],video['height'],video['r_frame_rate'])==(1920,1080,'24/1')
assert int(video['nb_frames'])==1438
assert abs(float(audio['duration'])-59.883)<.025
times=[float(t) for t in re.findall(r'^\|([0-9.]+)\|\d\d ',Path('STORYBOARD.md').read_text(),re.M)]
assert len(times)==21
indices=[]
for a,b in zip(times,times[1:]+[59.91667]):
    indices.extend([round(24*(a+(b-a)*q)) for q in [.2,.8]])
if not Path('frames/frame_1437.jpg').is_file():
    indices=[]
sheet=Image.new('RGB',(1920,7*180))
for j,i in enumerate(indices):
    im=Image.open('frames/frame_%04d.jpg'%i)
    im.draft('RGB',(320,180))
    im=im.resize((320,180),Image.Resampling.LANCZOS)
    d=ImageDraw.Draw(im,'RGBA')
    d.rectangle((0,0,57,16),(0,0,0,145))
    d.text((4,1),'%.2fs'%(i/24),fill=(255,255,255))
    sheet.paste(im,((j%6)*320,j//6*180))
report={'frames':int(video['nb_frames']),'video_codec':video['codec_name'],'audio_codec':audio['codec_name'],'audio_track_length_s':float(audio['duration']),'video_length_s':float(video['duration']),'shot_count':len(times)}
if indices: sheet.save('contact_sheet.jpg',quality=92)
Path('qa/final-check.json').write_text(json.dumps(report,indent=2)+'\n')
print(json.dumps(report,indent=2))
