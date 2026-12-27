"""Collect seven independent local renders and check them against the supplied MP3."""
from pathlib import Path
from fractions import Fraction
import json, subprocess as sp, shutil, hashlib, sys, itertools
import numpy as np

root = Path(__file__).resolve().parent
audio = root.parents[1] / "assets/audio/05_xiaozhen_guniang.mp3"
dest = root/'exports'
review = root/'review'
names = [
    ('clawd-watercolor-mv','Clawd 水彩',0.08),
    ('storybook-chibi-mv','剪纸绘本',1.15),
    ('desktop-os-mv','像素桌面',1.06),
    ('pixel-journey-mv','像素旅程',0.83),
    ('paper-type-mv','纸字拼贴',1.7),
    ('ink-scroll-mv','水墨长卷',1.1),
    ('single-line-mv','一笔成画',31.02),
]
def decode(path,*args):
    return sp.check_output(['ffmpeg','-nostdin','-v','error','-xerror','-i',path,*args])
def waveform(path):
    return np.frombuffer(decode(path,'-map','0:a:0','-ac','1','-ar','44100','-f','f32le','pipe:1'),dtype='<f4')
def audit(path, ref, wide=False):
    data = json.loads(sp.check_output(['ffprobe','-v','error','-show_streams','-of','json',path]))['streams']
    v, = [s for s in data if s['codec_type']=='video']
    a, = [s for s in data if s['codec_type']=='audio']
    assert v['codec_name']=='h264' and a['codec_name']=='aac' and a['channels']==2
    fps = float(Fraction(v['avg_frame_rate']))
    duration = len(ref)/44100
    assert v['width']>=1280 and ((v["width"],v["height"])==(2560,856) if wide else v["height"]*16==v["width"]*9) and fps>=23.9
    assert abs(float(v['duration'])-duration)<=1/fps and abs(float(a['duration'])-duration)<.004, (v['duration'],a['duration'])
    # Decoding both streams to the end catches partial renders and faulty last GOPs.
    actual=waveform(path)
    assert abs(len(actual)-len(ref))<1100, (len(actual),len(ref))
    n=min(len(ref),len(actual))
    corr=[round(float(np.corrcoef(x,y)[0,1]),6) for x,y in zip(np.array_split(ref[:n],7),np.array_split(actual[:n],7))]
    assert min(corr)>.97, corr
    frames=np.frombuffer(decode(path,'-map','0:v:0','-vf','scale=160:90:flags=area,format=gray','-fps_mode','passthrough','-f','rawvideo','pipe:1'),dtype=np.uint8).reshape(-1,90,160)
    assert len(frames)==int(v['nb_frames']) and abs(len(frames)/fps-duration)<=1/fps
    # Mask bottom captions when checking movement. Intentional pauses can appear in the report.
    visible=frames[:,:75,:].astype('float32')
    diff=np.mean(np.abs(np.diff(visible,axis=0)),axis=(1,2))
    still=max([len(list(g)) for same,g in itertools.groupby(diff<.10) if same] or [0])
    flat=np.where(frames.std(axis=(1,2))<1.35)[0]
    return dict(resolution=f"{v['width']}×{v['height']}",fps=fps,frames=len(frames),video_s=float(v['duration']),audio_s=float(a['duration']),
        audio_correlation=corr,longest_near_static_s=round(still/fps,3),flat_frames=flat.tolist(),
        sha256=hashlib.sha256(path.read_bytes()).hexdigest())

def collect(i,reference):
    slug,title,t=names[i-1]
    base=f'{i:02d}-{slug}'
    original=root/slug/'out/final.mp4'
    assert (root/slug/'STORYBOARD.md').is_file(), slug
    result=audit(original,reference)
    print(base,result,flush=True)
    target=dest/(base+'.mp4')
    if not target.exists() or hashlib.sha256(target.read_bytes()).hexdigest()!=result['sha256']:
        shutil.copyfile(original,target)
    assert hashlib.sha256(target.read_bytes()).hexdigest()==result['sha256']
    decode(target,'-ss',str(t),'-frames:v','1','-vf','scale=640:360:flags=lanczos','-q:v','2','-y',review/(base+'.jpg'))
    decode(target,'-vf',"fps=1/2:start_time=0,scale=320:180:flags=area,tile=4x4:padding=3:color=0x151717",'-frames:v','1','-q:v','2','-y',review/(base+'-sheet.jpg'))
    return dict(title=title,skill=slug,base=base,**result)
if __name__=='__main__':
    dest.mkdir(exist_ok=True)
    review.mkdir(exist_ok=True)
    ref=waveform(audio)
    print('Decoded source:',len(ref)/44100,'s')
    if len(sys.argv)>1:
        for number in sys.argv[1:]: collect(int(number),ref)
    else:
        records=[collect(i,ref) for i in range(1,8)]
        (review/'checks.json').write_text(json.dumps(dict(source_s=len(ref)/44100,files=records),indent=2,ensure_ascii=False)+'\n')
        data=[{k:r[k] for k in ('title','skill','base','resolution','fps')} for r in records]
        (review/'tracks.js').write_text('const tracks = '+json.dumps(data,indent=2,ensure_ascii=False)+';\n')
        (dest/'SHA256.txt').write_text(''.join(r['sha256']+'  '+r['base']+'.mp4\n' for r in records))
