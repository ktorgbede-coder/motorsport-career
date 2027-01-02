"""Joins the clips made by render.py into a/voice.mp3 and writes js/commentary.js. usage: make.py <clips dir> <game dir>"""
import sys,json,os,numpy as np,re
from concurrent.futures import ThreadPoolExecutor
C,G=sys.argv[1:3];H=os.path.dirname(os.path.abspath(__file__));names=json.load(open(C+'/names.json'));DRY='dry' in sys.argv;names=[n for i,n in enumerate(names) if not DRY or os.path.exists(f'{C}/out/{i}_f.npy')];ph=json.load(open(C+'/phrases.json'))
files=[f'{C}/out/p{p["h"]}.npy' for p in ph]
allN=json.load(open(C+'/names.json'));at={n:i for i,n in enumerate(allN)}
for n in names:
  i=at[n];files+=[f'{C}/out/{i}_{q}.npy' for q in 'cfe']
# the sound of a commentary microphone: no rumble, a little presence, a fast compressor
import lameenc
from scipy.signal import sosfilt,butter,iirpeak,tf2sos
LO=butter(2,140,'high',fs=24000,output='sos');HI=butter(4,9500,'low',fs=24000,output='sos')
def peak(f,g,q=1.):
    A=10**(g/40);w=2*np.pi*f/24000;a=np.sin(w)/(2*q);c=np.cos(w);b=np.array([1+a*A,-2*c,1-a*A,1+a/A,-2*c,1-a/A]);return (b/b[3]).reshape(1,6)
EQ=np.vstack([LO,peak(250,-2),peak(3000,4),HI])
def mic(x):
    x=sosfilt(EQ,x);e=np.sqrt(sosfilt(butter(1,9,'low',fs=24000,output='sos'),np.r_[x,np.zeros(600)]**2).clip(1e-9))[600:];g=np.where(e>.09,(e/.09)**-.6,1.);x=x*g;r=np.sqrt((x[np.abs(x)>.02]**2).mean());return np.clip(x*min(.2/r,.95/np.abs(x).max()),-.97,.97)
def enc(f):
    if not os.path.exists(f):assert DRY,f;f=f.replace('_e.','_f.')
    s=(mic(np.load(f)/32768)*32767).astype('<i2').tobytes();e=lameenc.Encoder();e.set_bit_rate(24);e.set_in_sample_rate(24000);e.set_out_sample_rate(24000);e.set_channels(1);e.set_quality(2);e.silence();r=bytes(e.encode(s)+e.flush())
    assert len(r)%72==0 and r[0]==255,(f,len(r));return r
def b36(n):
    d='0123456789abcdefghijklmnopqrstuvwxyz';assert n<1296;return d[n//36]+d[n%36]
with ThreadPoolExecutor(4) as ex:R=list(ex.map(enc,files))
open(G+'/a/voice.mp3','wb').write(b''.join(R));cut=''.join(b36(len(r)//72) for r in R)
s=open(H+'/commentary.src.js').read();book=open(H+'/book.txt').read();assert '`' not in book
s=s.replace('/*BOOK*/``','`'+book+'`').replace('/*NAMES*/``','`'+' '.join(names)+'`').replace('/*CUT*/``','`'+cut+'`')
p=G+'/js/commentary.js';t=p+'.n';open(t,'w').write(s);os.replace(t,p);print(len(R),'clips',sum(map(len,R))//1024,'KB')
