from pathlib import Path
import subprocess as sp
import numpy as np
import json
here=Path(__file__).resolve().parents[1]
video=here/'out/final.mp4'
audio=here.parents[2]/'assets/audio/05_xiaozhen_guniang.mp3'
def raw(p,*args):
    return sp.check_output(['ffmpeg','-v','error','-xerror','-i',p,*args,'-'])
def wave(p):
    return np.frombuffer(raw(p,'-map','0:a','-ac','1','-ar','22050','-f','f32le'),'<f4')
ref=wave(audio)
track=wave(video)
corr=[float(np.corrcoef(x,y)[0,1]) for x,y in zip(np.array_split(ref,6),np.array_split(track[:len(ref)],6))]
frames=np.frombuffer(raw(video,'-vf','scale=160:90:flags=area','-pix_fmt','gray','-f','rawvideo'),np.uint8).reshape((-1,90,160))
diff=np.mean(np.abs(np.diff(frames[:,:72].astype(float),axis=0)),axis=(1,2))
check={'frames':len(frames),'duration':len(ref)/22050,'audio_check':corr,'min_delta':float(diff.min()),'still_frames':int((diff<.03).sum())}
print(check)
assert len(frames)==746 and min(corr)>.97
(here/'qa/checks.json').write_text(json.dumps(check,indent=2))
times=[0,.93,2.26,3.76,5.44,6.98,8.44,10.82,11.85,13.43,14.92,16.81,18.17,20.25,23.63,25.17,26.87,28.61,29.51,31.04]
sel='+'.join('eq(n\\,%d)'%round(t*24) for t in times)
sp.run(['ffmpeg','-y','-v','error','-i',video,'-vf',f"select={sel},scale=360:-2,tile=4x5:padding=3",'-q:v','2','-frames:v','1',here/'qa/film.jpg'],check=True)
