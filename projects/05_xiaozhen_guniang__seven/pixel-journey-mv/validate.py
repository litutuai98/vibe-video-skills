from pathlib import Path
import json, os, sys, subprocess
os.chdir(Path(__file__).resolve().parent)
sys.path.insert(0,'..')
from package_mv import audit,waveform,audio
source=Path('out/final.mp4')
r=audit(source,waveform(audio))
print(r)
Path('qa/validation.json').write_text(json.dumps(r,indent=2))
for name, frames,grid in [('final',[80,125,199,274,346,406,510,672,745],'3x3'),('cuts',[0,31,59,77,84,97,125,183,208,236,271,332,403,467,536,578,631,674,700,745],'4x5')]:
    select='+'.join('eq(n,%d)'%n for n in frames)
    subprocess.run(['ffmpeg','-v','error','-y','-i',source,'-vf',"select='"+select+"',scale=360:202,tile="+grid,'-frames:v','1','-q:v','2','qa/'+name+'.jpg'],check=True)
