"""Check exported streams, downsample every frame and align audio to the supplied recording."""
from pathlib import Path
import subprocess as sp, json, numpy as np, re
movie = 'out/final.mp4'
recording = '../../assets/audio/07_cuihua.mp3'
meta=json.loads(sp.check_output(['ffprobe','-v','error','-show_entries','stream=duration,codec_name,codec_type,width,height,nb_frames,r_frame_rate,sample_rate','-of','json',movie]))['streams']
vs,au=meta
assert vs['width']==1280 and vs['height']==720 and vs['r_frame_rate']=='30/1' and int(vs['nb_frames']) in (1796,1797)
def read_audio(f):
    return np.frombuffer(sp.check_output(['ffmpeg','-v','error','-i',f,'-vn','-ac','1','-ar','12000','-f','f32le','-']),dtype='<f4')
src=read_audio(recording)
out=read_audio(movie)
assert len(out)>=len(src)-12
n=min(len(out),len(src))
seconds=[]
for i in range(0,n,12000):
    seconds.append(float(np.corrcoef(src[i:min(n,i+12000)],out[i:min(n,i+12000)])[0,1]))
report={'streams':meta,'source_seconds':len(src)/12000,'decoded_seconds':len(out)/12000,'audio_correlation':float(np.corrcoef(src[:n],out[:n])[0,1]),'audio_correlation_min_1s':min(seconds),'audio_correlation_last_s':seconds[-1]}
assert report['audio_correlation']>.98
# Decode once, inspect the continuous stream and derive three review sheets.
graph = ("[0:v]split=4[all][open][grid][hold];"
    "[all]scale=160:90:flags=area,format=gray[raw];"
    "[open]select='eq(n,14)+eq(n,51)+eq(n,118)+eq(n,149)+eq(n,255)+eq(n,354)',scale=360:202,tile=3x2[a];"
    "[grid]fps=2/3,scale=360:202,tile=4x10[b];"
    "[hold]select='eq(n,637)+eq(n,652)+eq(n,1642)+eq(n,1785)+between(n,1705,1793)*not(mod(n-1705,6))',scale=290:163,tile=4x5[c]")
args=['ffmpeg','-v','error','-y','-threads','2','-i',movie,'-filter_complex_threads','1','-filter_complex',graph]
for m,file in zip('abc',['a','lyric-grid','hold']):
    args+=['-map','['+m+']','-frames:v','1','-threads','1','-update','1','analysis/'+file+'.png']
args+=['-map','[raw]','-threads','1','-f','rawvideo','-']
p=sp.Popen(args,stdout=sp.PIPE)
luma=[];motion=[];last=None
while True:
    block=p.stdout.read(160*90)
    if not block:break
    im=np.frombuffer(block,np.uint8).astype(np.float32)
    if last is not None: motion.append(float(abs(last-im).mean()))
    last=im;luma.append(float(im.mean()))
assert p.wait()==0
assert len(luma)==int(vs['nb_frames'])
assert min(luma)>2
idx=int(np.argmin(np.convolve(motion,np.ones(30),'valid')))
report.update(decoded_frames=len(luma),min_luma=min(luma),exact_repeats=int(sum(x==0 for x in motion)),least_motion_second_start=idx/30)
cues=json.loads(Path('src/lyrics.js').read_text().split('window.LYRICS=')[1].split(';')[0])
lines=re.findall(r'\[(\d+):(\d+\.\d+)\](.+)',Path('../07_cuihua_shared/verified.lrc').read_text())
assert all(v['zh']==w and abs(v['start']-(60*int(m)+float(s)))<1e-6 for (m,s,w),v in zip(lines,cues))
assert len(lines)==len(cues)
report['matched_cues']=len(lines)
report['motion_peak_frames']=np.argsort(motion)[::-1][:22].tolist()
Path('analysis/verified.json').write_text(json.dumps(report,indent=2))
print(json.dumps(report,ensure_ascii=False,indent=2))
