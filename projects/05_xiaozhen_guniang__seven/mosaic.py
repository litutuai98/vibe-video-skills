"""Seven synchronized videos with one original soundtrack, plus a still contact sheet."""
from pathlib import Path
import subprocess as sp
from package_mv import root, review, dest, names, audit, waveform, audio
import json
fontdir='/System/Library/Fonts/'
fonts=[fontdir+'Supplemental/DIN Alternate Bold.ttf',fontdir+'STHeiti Light.ttc',fontdir+'Supplemental/Songti.ttc']
paper='0xF4EDDC'
accent='0xFFB56C'
night='0x191D1F'
def text(x,y,s,px,face=1,color=paper):
    return f"drawtext=fontfile='{fonts[face]}':text='{s}':x={x}:y={y}:fontsize={px}:fontcolor={color}"
def line(x,y,w,h,color):
    return f'drawbox=x={x}:y={y}:w={w}:h={h}:color={color}:t=fill'
def build(still):
    args=['ffmpeg','-hide_banner','-v','error','-y','-nostdin']
    graph=[]
    tile_filter=['scale=608:342:flags=lanczos','setsar=1','format=yuv420p']
    labels=[]
    for i,(slug,title,t) in enumerate(names,1):
        base=f'{i:02d}-{slug}'
        args+=['-threads','2','-i',review/(base+'.jpg') if still else dest/(base+'.mp4')]
        filters=tile_filter+([] if still else ['fps=24'])
        graph.append(f'[{i-1}:v]'+','.join(filters)+f'[v{i}]')
        x,y=640*(i%4)+16,428*(i//4)+372
        labels.extend([text(x,y,f'0{i}',27,0,accent),text(x+52,y,title,26),line(x+4,y+38,600,1,'0x414547')])
    title=[text(55,61,'05     /     MUSIC VIDEO COLLECTION',22,0,accent),
           text(50,124,'小 镇 姑 娘',79,2),line(56,244,494,2,'0x817767'),
           line(56,240,10,10,accent),line(540,240,10,10,accent),
           text(56,279,'七 种 画 风',29),text(414,282,'31.084  SEC',25,0,accent)]
    graph+=['color=c='+night+':s=608x342:r=24:d=31.084,'+','.join(title)+'[v0]']
    grid='|'.join(f'{i%4*640}_{i//4*428}' for i in range(8))
    graph+=[''.join(f'[v{i}]' for i in range(8))+f'xstack=inputs=8:layout={grid}:fill={night}:shortest=1,pad=2560:856:16:16:{night},'+','.join(labels)+'[out]']
    args+=['-filter_complex_threads','3','-filter_complex',';'.join(graph),'-map','[out]']
    if still:
        args+=['-frames:v','1','-q:v','2',review/'overview.jpg']
    else:
        args+=['-map','0:a:0','-c:a','copy','-c:v','libx264','-crf','17','-preset','veryfast','-pix_fmt','yuv420p','-movflags','+faststart',root/'compare.mp4']
    sp.run(args,check=True)
if __name__=='__main__':
    build(True)
    build(False)
    result=audit(root/'compare.mp4',waveform(audio),wide=True)
    (review/'compare-check.json').write_text(json.dumps(result,indent=2)+'\n')
