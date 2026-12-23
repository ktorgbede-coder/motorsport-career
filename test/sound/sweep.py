# rev sweep through the banks: does the fundamental follow the commanded rpm, and is the level smooth?
import numpy as np;from scipy.io import wavfile
sr,x=wavfile.read('sweep.wav');m=(x/32768).mean(1);n=4096;rp=lambda t:4000+11000*min(1,t/4.5) if t<5 else 15000-3000*(t-5) if t<8 else 6000+9000*min(1,(t-8)/3.4)
E=[];Lv=[]
for t in np.arange(.4,11.8,.1):
    i=int(t*sr)-n//2;s=m[i:i+n];X=np.abs(np.fft.rfft(s*np.hanning(n),65536));f0=rp(t)/60;fr=sr/65536;Lv.append(20*np.log10(s.std()))
    if 5<t<8.2 or 4.9<t<5.1:continue
    k=np.arange(1,9);c=np.linspace(f0*.9,f0*1.1,801);b=c[np.argmax([np.log(X[np.round(k*f/fr).astype(int)]+1e-9).sum() for f in c])];E.append(1200*np.log2(b/f0))
print('sweep on-throttle error cents: mean %.1f sd %.1f worst %.1f'%(np.mean(E),np.std(E),max(np.abs(E))));print('level dB every 0.3 s',' '.join('%d'%v for v in Lv[::3]),'| biggest 0.1 s step while on throttle %.1f dB'%max(abs(np.diff(Lv[:45]))))
