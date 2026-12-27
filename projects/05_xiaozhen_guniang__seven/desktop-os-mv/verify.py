import numpy as np,subprocess as sp,json
from pathlib import Path
v='out/final.mp4'
def read(path,opts):
 return sp.check_output(['ffmpeg','-loglevel','error','-xerror','-i',path,*opts,'-'])
def sound(path):
 return np.frombuffer(read(path,['-vn','-ac','1','-ar','22050','-f','f32le']),np.float32)
src=sound('../../../assets/audio/05_xiaozhen_guniang.mp3')
out=sound(v)
n=min(len(src),len(out))
corr=[round(float(np.corrcoef(a,b)[0,1]),6) for a,b in zip(np.array_split(src[:n],3),np.array_split(out[:n],3))]
frames=np.frombuffer(read(v,['-an','-vf','scale=192:108','-pix_fmt','gray','-f','rawvideo']),np.uint8).reshape(-1,108,192)
summary=dict(frames=len(frames),audio_correlation=corr,source_s=len(src)/22050,output_s=len(out)/22050,empty_frames=int((frames.std(axis=(1,2))<3).sum()),same_adjacent_frames=int(np.all(frames[:-1]==frames[1:],axis=(1,2)).sum()))
print(summary)
assert len(frames)==746 and min(corr)>.97 and not summary['empty_frames']
Path('qa/decoded.json').write_text(json.dumps(summary,indent=2)+'\n')
