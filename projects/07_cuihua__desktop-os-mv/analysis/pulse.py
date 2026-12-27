from pathlib import Path
import numpy as np, subprocess, json
x=np.frombuffer(subprocess.check_output(['ffmpeg','-v','error','-i','../../assets/audio/07_cuihua.mp3','-ac','1','-ar','16000','-f','f32le','-']),dtype='<f4')
print('Decoded seconds:',len(x)/16000)
x=np.pad(x,(0,2000))
spec=abs(np.fft.rfft(np.lib.stride_tricks.sliding_window_view(x,1024)[::160]*np.hanning(1024)))
flux=np.maximum(0,np.diff(np.log1p(spec),axis=0)).mean(1)
bass=spec[:,2:9].mean(1)
for b in (flux,bass):
 b=b-b.mean();r=np.correlate(b,b,'full')[len(b)-1:]/np.dot(b,b)
 print(sorted([(round(r[i],3),i,round(6000/i,3)) for i in range(30,201) if r[i]>r[i-1] and r[i]>=r[i+1]], reverse=True)[:7])
for j in range(0,60,4):
 b=bass[j*100:j*100+400];print(j,[round(i/100+j+.032,2) for i in range(1,len(b)-1) if b[i]==np.max(b[max(0,i-10):i+11]) and b[i]>np.percentile(bass,79)])
bands=np.stack([spec[:,i:j].mean(1) for i,j in [(2,8),(8,20),(20,42),(42,78),(78,120),(120,180),(180,260),(260,390),(390,510)]],axis=1)
loud=np.clip((bands/np.percentile(bands,96,axis=0))**.72,0,1)
peaks=np.round(loud[::4]*100).astype(int)
Path('src/pulse.js').write_text('window.BANDS='+json.dumps(peaks.tolist(),separators=(',',':'))+';\n')
