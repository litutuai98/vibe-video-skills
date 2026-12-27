"""Decode the final MP4, measure motion and compare audio to the local reference."""
from pathlib import Path
import json
import subprocess as sp
import os
import numpy as np
os.chdir(Path(__file__).resolve().parent)
mp4='out/final.mp4'
audio='../../assets/audio/07_cuihua.mp3'
def decode(path,args):
    return sp.check_output(['ffmpeg','-v','error','-xerror','-i',path]+args.split()+['pipe:1'])
def wave(path):
    return np.frombuffer(decode(path,'-vn -ar 44100 -f f32le -ac 1'),dtype='<f4')
info=json.loads(sp.check_output(['ffprobe','-v','error','-show_streams','-of','json',mp4]))
streams=[{k:s[k] for k in ['codec_name','duration','nb_frames','width','height','r_frame_rate','sample_rate','channels'] if k in s} for s in info['streams']]
a,b=map(wave,[audio,mp4])
n=min(len(a),len(b))
corr=lambda x,y:round(float(np.corrcoef(x,y)[0,1]),6)
v=np.frombuffer(decode(mp4,'-an -vf scale=160:90 -pix_fmt gray -f rawvideo'),dtype=np.uint8).reshape((-1,90,160))
d=np.mean(np.abs(np.diff(v.astype(np.int16),axis=0)),axis=(1,2))
report=dict(streams=streams,source_samples=len(a),render_samples=len(b),corr=corr(a[:n],b[:n]),corr_by_section=[corr(x,y) for x,y in zip(np.array_split(a[:n],6),np.array_split(b[:n],6))],tail_corr=corr(a[n-22050:n],b[n-22050:n]),decoded_frames=len(v),darkest_frame_mean=float(v.mean(axis=(1,2)).min()),unchanged_frames=int(np.count_nonzero(d==0)))
Path('analysis/final-check.json').write_text(json.dumps(report,indent=2))
print(report,flush=True)
assert len(v) in (1796,1797) and report['corr']>.96
assert abs(n-len(a))<441
times=[0.3,2.66,4.6,6.15,7.62,8.52,10.92,12,12.65,14.18,15.91,16.89,18.33,19.78,20.22,21.8,23.3,25.02,26.52,27.18,29.41,31,32.22,33.62,34.62,36,36.75,37.22,39.44,41.58,42.64,43.87,45.19,46.5,47.45,48.7,50.15,51.6,53.67,55.13,56.84,59.35]
expr='+'.join('eq(n,'+str(round(t*30))+')' for t in times)
sp.run(['ffmpeg','-y','-v','error','-i',mp4,'-an','-vf',"select='"+expr+"',scale=360:202:flags=lanczos,tile=3x14:padding=3:color=white",'-frames:v','1','-update','1','contact_sheet.png'],check=True)

