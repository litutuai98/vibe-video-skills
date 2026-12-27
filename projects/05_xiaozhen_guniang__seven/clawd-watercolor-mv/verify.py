import subprocess,json
from pathlib import Path
import numpy as np
def call(*args):
 return subprocess.check_output(args)
def pcm(name):
 return np.frombuffer(call('ffmpeg','-v','error','-i',name,'-ac','1','-ar','16000','-f','f32le','-'),dtype='float32')
v='out/final.mp4'
p=json.loads(call('ffprobe','-v','error','-show_entries','stream=codec_name,width,height,duration,nb_frames,avg_frame_rate','-of','json',v))
orig=pcm('../../../assets/audio/05_xiaozhen_guniang.mp3')
audio=pcm(v)
p['audio_correlation_4sections']=[np.corrcoef(a,b)[0,1] for a,b in zip(np.array_split(orig,4),np.array_split(audio[:len(orig)],4))]
frames=np.frombuffer(call('ffmpeg','-v','error','-i',v,'-an','-vf','scale=160:90','-pix_fmt','gray','-f','rawvideo','-'),dtype=np.uint8).reshape(-1,90,160)
p['decoded_frames']=len(frames)
p['min_gray_std']=float(frames.std(axis=(1,2)).min())
p['min_frame_diff']=float(np.abs(np.diff(frames.astype(float),axis=0)).mean(axis=(1,2)).min())
assert len(frames)==746 and min(p['audio_correlation_4sections'])>.97
print(p)
Path('qa/verified.json').write_text(json.dumps(p,indent=2))
