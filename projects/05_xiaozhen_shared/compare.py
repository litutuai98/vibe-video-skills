"""Check all four masters against the supplied recording, then make a synchronized contact video."""
import json
from pathlib import Path
from subprocess import check_output, run
import sys
import numpy as np

here = Path(__file__).resolve().parent
repo = here.parents[1]
source = repo / 'assets/audio/05_xiaozhen_guniang.mp3'
base = repo / 'assets/examples'
names = ['single-line-mv', 'ink-scroll-mv', 'paper-type-mv', 'pixel-journey-mv']
files = [base / f'05_xiaozhen_guniang__{s}.mp4' for s in names]
comparison = base / '05_xiaozhen_guniang__four-styles.mp4'
rate = 12000

def audio(f):
    return np.frombuffer(check_output(['ffmpeg', '-v', 'error', '-i', f, '-map', '0:a:0', '-ar', str(rate),
                                       '-ac', '1', '-f', 'f32le', '-']), dtype='<f4').astype(float)

def verify(path, reference, width=1280):
    streams = json.loads(check_output(['ffprobe', '-v', 'error', '-show_streams', '-of', 'json', path]))['streams']
    v, = [s for s in streams if s['codec_type']=='video']
    a, = [s for s in streams if s['codec_type']=='audio']
    assert v['codec_name']=='h264' and a['codec_name']=='aac'
    assert v['width']==width and v['height']*16==width*9 and v['r_frame_rate']=='24/1'
    assert a['channels']==2 and a['sample_rate']=='44100'
    assert int(v['nb_frames'])==746 and abs(float(v['duration'])-float(a['duration']))<.002
    # Decode the complete track, then compare beginnings, middles and tails separately.
    decoded=audio(path)
    assert abs(len(reference)-len(decoded)) < rate/24
    n=min(len(reference),len(decoded))
    corr=[round(float(np.corrcoef(x,y)[0,1]),5) for x,y in zip(np.array_split(reference[:n],3),np.array_split(decoded[:n],3))]
    assert min(corr)>.95, (path,corr)
    run(['ffmpeg','-v','error','-xerror','-i',path,'-map','0:v:0','-f','null','-'],check=True)
    row=dict(name=path.name,frames=int(v['nb_frames']),video=float(v['duration']),audio=float(a['duration']),audio_correlation=corr)
    print(row,flush=True)
    return row

def quad():
    # Keep original framing. A single audio stream prevents phase and level errors.
    args = ['ffmpeg','-loglevel','error','-y']
    for path in files:
        args += ['-i',path]
    graph = ';'.join(f'[{i}:v]scale=960:540:flags=lanczos,setsar=1[v{i}]' for i in range(4))
    graph += ';[v0][v1][v2][v3]xstack=inputs=4:layout=0_0|960_0|0_540|960_540[out]'
    run(args+['-filter_complex',graph,'-map','[out]','-map','0:a:0','-c:a','copy','-c:v','libx264',
              '-preset','fast','-crf','16','-pix_fmt','yuv420p','-movflags','+faststart',comparison],check=True)

if __name__=='__main__':
    ref=audio(source)
    if sys.argv[1:]:
        for arg in sys.argv[1:]:
            verify(files[names.index(arg)],ref)
    else:
        checks=[verify(p,ref) for p in files]
        quad()
        checks.append(verify(comparison,ref,1920))
        (here/'checks.json').write_text(json.dumps(checks,indent=2)+'\n')
