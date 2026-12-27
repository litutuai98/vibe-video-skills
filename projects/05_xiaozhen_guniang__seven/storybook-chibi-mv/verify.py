from pathlib import Path
import numpy as np, subprocess as sp,json,os
os.chdir(Path(__file__).resolve().parent)
video='out/final.mp4'
source='../../../assets/audio/05_xiaozhen_guniang.mp3'
def decode(name,*args):
    return sp.check_output(['ffmpeg','-hide_banner','-loglevel','error','-xerror','-i',name,*args,'-'])
def pcm(file):
    return np.frombuffer(decode(file,'-vn','-ac','1','-ar','11025','-f','f32le'),'<f4')
a,b=pcm(source),pcm(video)
d=min(len(a),len(b))
corr=[round(float(np.corrcoef(x,y)[0,1]),6) for x,y in zip(np.array_split(a[:d],4),np.array_split(b[:d],4))]
frames=np.frombuffer(decode(video,'-an','-vf','scale=160:90','-pix_fmt','gray','-f','rawvideo'),np.uint8).reshape(-1,90,160)
diff=np.abs(np.diff(frames.astype(np.float32),axis=0)).mean(axis=(1,2))
streams=json.loads(sp.check_output(['ffprobe','-v','error','-show_entries','stream=codec_name,width,height,duration,r_frame_rate,nb_frames','-of','json',video]))['streams']
result=dict(streams=streams,frames=len(frames),lowest_frame_std=round(float(frames.std(axis=(1,2)).min()),4),unchanged_pairs=int((diff==0).sum()),audio_correlation=corr,source_sec=len(a)/11025,muxed_sec=len(b)/11025)
print(result)
assert len(frames)==746 and result['lowest_frame_std']>2 and min(corr)>.98 and len(b)>=len(a)-5
Path('qa/checked.json').write_text(json.dumps(result,indent=2))
