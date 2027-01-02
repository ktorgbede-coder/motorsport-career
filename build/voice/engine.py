# Kokoro-82M v1.0 (Apache-2.0) through kokoro-onnx (MIT): pip install kokoro-onnx scipy lameenc; fp32 model and voices from the releases of thewh1teagle/kokoro-onnx, beside this file's work folder
import numpy as np,onnxruntime as ort
from kokoro_onnx import Kokoro
def eng(th=4):
  o=ort.SessionOptions();o.intra_op_num_threads=th
  return Kokoro.from_session(ort.InferenceSession('kokoro-v1.0.onnx',o,providers=['CPUExecutionProvider']),'voices-v1.0.bin')
def trim(s,r=24000):
  w=240;e=np.array([np.sqrt((s[i:i+w]**2).mean()) for i in range(0,len(s)-w,w)]);k=np.where(e>.012*max(1,e.max()/.2))[0]
  if not len(k):return s
  a=max(0,k[0]*w-360);b=min(len(s),(k[-1]+1)*w+1200);s=s[a:b].copy();n=min(600,len(s)//3);s[-n:]*=np.linspace(1,0,n);s[:120]*=np.linspace(0,1,120);return s
def lift(s,f):
  return np.interp(np.arange(0,len(s)-1,f),np.arange(len(s)),s).astype('f4')
def say(k,t,v,speed,f=1.,lang='en-gb'):
  s,r=k.create(t,voice=v,speed=speed/f,lang=lang);s=trim(s)
  if f!=1:s=lift(s,f)
  rms=np.sqrt((s[np.abs(s)>.02]**2).mean());s=s*min(.16/rms,.97/np.abs(s).max());return s.astype('f4')
