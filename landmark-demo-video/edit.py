from PIL import Image,ImageDraw
import json,os,subprocess,math,time
from pathlib import Path
os.chdir(Path(__file__).parent)
clips=json.load(open('raw/timeline.json'))
total=sum(c['frames'] for c in clips)
w,h=1920,992
def ease(t):
 t=min(1,max(0,t))
 return t*t*(3-2*t)
def read(n):
 return Image.open('raw/'+n+('.png' if n in ('intro','end','mobile') else '.jpg')).convert('RGB')
def camera(im,z,x,y):
 a,b=im.size
 dx=(a-a/z)*x;dy=(b-b/z)*y
 return im.resize((w,h),Image.Resampling.BILINEAR,box=(dx,dy,min(a,dx+a/z),min(b,dy+b/z)))
def pointer(im,x,y,t):
 d=ImageDraw.Draw(im,'RGBA')
 r=22+int(20*ease((t-.74)*4))
 d.ellipse((x-r,y-r,x+r,y+r),(147,202,241,65),(255,255,255,190),2)
 pts=[(x+i,y+j) for i,j in [(0,0),(3,29),(10,22),(17,34),(23,31),(16,19),(27,18),(0,0)]]
 d.polygon(pts,'#313851');d.line(pts,'white',3,joint='curve')
cmd=['ffmpeg','-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s','1920x1080','-r','30','-i','-']
audio=Path('score.wav').exists()
if audio:cmd+=['-i','score.wav','-af',f'atempo={164/(total/30)},volume=-9dB,afade=t=in:d=2,afade=t=out:st={total/30-4}:d=4']
for target,crf in [('full-hd',16),('whatsapp',23)]:
 cmd+=['-map','0:v']
 if audio:cmd+=['-map','1:a','-c:a','aac','-b:a','128k']
 if target=='whatsapp':cmd+=['-vf','scale=1280:720:flags=lanczos']
 cmd+=['-c:v','libx264','-threads','3','-preset','veryfast','-crf',str(crf),'-pix_fmt','yuv420p','-movflags','+faststart','landmark-product-demo-'+target+'.mp4']
proc=subprocess.Popen(cmd,stdin=subprocess.PIPE)
focus={'dash':(.57,0,1.12),'dash2':(.8,.7,1.14),'new':(.19,.27,1.34),'buyers':(.2,.15,1.28),'status':(.86,.1,1.33),'updated':(.86,.1,1.33),'added':(.95,.72,1.32),'note':(.95,.72,1.32),'icons':(.84,.09,1.35),'task':(.18,1,1.34),'reverse':(.53,.15,1.21),'match':(.46,.38,1.18),'matches':(.32,.14,1.31),'price':(.21,.43,1.32),'change':(.21,.43,1.32),'saved':(.2,.55,1.32),'listing':(.9,.25,1.22),'submit':(.9,.7,1.22),'owner':(.9,.32,1.2),'result':(0,.64,1.26),'submitted':(.85,.35,1.3),'publish':(.92,1,1.22),'sellerlead':(.18,.3,1.28),'grid':(.25,.2,1.07),'actions':(.25,.48,1.25),'purpose':(.5,.5,1.19),'email':(.5,.5,1.25),'search':(.6,.6,1.2),'enquire':(.8,.58,1.2),'pending':(.65,.2,1.15)}
clicks='hero search filter filters result gallery enquire empty form status note icons date time purpose task owner submit pending review publish criteria grid price'.split()
prev=None;last=None;k=0;start=time.time()
for c in clips:
 n=c['n'];N=c['frames'];print(n,k,round(time.time()-start,1),flush=True)
 sub=Image.open('raw/sub%d.png'%c['sub']).convert('RGB')
 src=read(n if n!='scroll' else 'scroll0')
 box=json.load(open('raw/'+n+'.json')) if n in clicks else None
 x,y,m=focus.get(n,(.5,.5,1.32 if n in ('date','time','success','reminder') else 1.13 if n in ('filter','filters') else 1.045 if n in ('hero2','detail','gallery2','category','featured','sellbuy','published') else 1))
 transition=0 if n.startswith('type') else 19 if last!=c['chapter'] else min(10,N//4)
 for j in range(N):
  t=j/(N-1);z=1+(m-1)*ease(t*1.5)
  if n=='scroll':src=read('scroll'+str(j))
  if n=='hero' and j<=30:src=read('in'+str(j))
  if n in ('updated','added','change','filters'):z=m
  if n=='hero' and j>30:z=1+.02*ease((j-30)/75)
  im=camera(src,z,x,y)
  if prev and j<transition:
   f=ease(j/transition)
   if last!=c['chapter']:
    cut=int(w*f);im.paste(prev.crop((cut,0,w,h)),(cut,0));ImageDraw.Draw(im).rectangle((cut,0,cut+20,h),'#c2cbd3')
   else:im=Image.blend(prev,im,f)
  if n in ('intro','end','mobile'):
   d=ImageDraw.Draw(im);d.line((114,235,114+int(875*ease(t*2)),235),'#c2cbd3',2)
  if box and t>.35:
   a=(box['x']+box['width']*.55)/1440;b=(box['y']+box['height']*.55)/744
   u=1-ease((t-.35)/.4)
   xx=w*(a*z-x*(z-1))+(-135 if a>.5 else 135)*u
   yy=h*(b*z-y*(z-1))+(-65 if b>.5 else 65)*u
   pointer(im,round(xx),round(yy),t)
  if n=='intro' and j<18:im=Image.blend(Image.new('RGB',(w,h),'#313851'),im,ease(j/18))
  if j==N-1:prev=im
  out=Image.new('RGB',(1920,1080));out.paste(im);out.paste(sub,(0,h))
  ImageDraw.Draw(out).rectangle((0,1076,int(1920*(k+1)/total),1079),'#c2cbd3')
  proc.stdin.write(out.tobytes());k+=1
 last=c['chapter']
proc.stdin.close()
assert proc.wait()==0 and k==total
print('DONE',k,flush=True)
