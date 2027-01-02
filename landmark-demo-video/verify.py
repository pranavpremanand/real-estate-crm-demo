from pathlib import Path
import os,re,subprocess,json,shutil
from PIL import Image, ImageChops,ImageStat
os.chdir(Path(__file__).parent)
def run(*args):return subprocess.check_output(args)
clips=json.load(open('raw/timeline.json'))
subs=Path('landmark-product-demo-ml.srt').read_text(encoding='utf8').strip().split('\n\n')
assert len(subs)==32
def stamp(s):
 h,m,sec,ms=map(int,re.split('[:,]',s))
 return round((3600*h+60*m+sec+ms/1000)*30)
t=0;times=[]
for i,block in enumerate(subs):
 idx,range_,caption=block.splitlines()
 a,b=map(stamp,range_.split(' --> '))
 assert int(idx)==i+1 and a==t and any(3328<=ord(u)<=3455 for u in caption) and '?' not in caption
 t+=sum(c['frames'] for c in clips if c['sub']==i)
 assert b==t
 times.append((a+b)//2)
assert t==5205
out=Path('raw/check');out.mkdir(parents=True,exist_ok=True)
for name,W,H in [('whatsapp',1280,720),('full-hd',1920,1080)]:
 file='landmark-product-demo-'+name+'.mp4'
 streams=json.loads(run('ffprobe','-v','error','-show_streams','-of','json',file))['streams']
 v=streams[0]
 assert v['width']==W and v['height']==H and v['codec_name']=='h264' and v['pix_fmt']=='yuv420p' and v['avg_frame_rate']=='30/1' and int(v['nb_frames'])==t and abs(float(v['duration'])-t/30)<.02
 print(file,Path(file).stat().st_size,v['codec_name'],W,H,v['duration'],v['avg_frame_rate'],v['nb_frames'],len(streams),flush=True)
 if shutil.which('ffplay'):
  os.environ['SDL_VIDEODRIVER']='dummy'
  os.environ['SDL_AUDIODRIVER']='dummy'
  run('ffplay','-v','error','-autoexit','-an','-vf','setpts=PTS/8,scale=640:360','-noframedrop',file)
  print('Played',file,flush=True)
 filt='select='+ '+'.join('eq(n\\,%s)'%n for n in times)
 run('ffmpeg','-v','error','-xerror','-y','-i',file,'-vf',filt,'-fps_mode','vfr',str(out/(name+'%02d.png')))
 diffs=[]
 for i in range(len(times)):
  frame=Image.open(out/(name+'%02d.png'%(i+1))).convert('RGB')
  cap=frame.crop((0,round(H*992/1080),W,H-4))
  ref=Image.open('raw/sub%d.png'%i).convert('RGB').resize((W,H-round(H*992/1080))).crop((0,0,W,cap.height))
  diffs.append(sum(ImageStat.Stat(ImageChops.difference(cap,ref)).mean)/3)
 print('Max caption deviation',max(diffs),flush=True)
 assert max(diffs)<14
print('Verified',len(times),'cues and both videos')
