import numpy as np;from scipy.io import wavfile
import os
e0=None
for n in('light','medium','hard'):
    x=np.fromfile(f'hit_{n}.f32','f4')*.55;os.remove(f'hit_{n}.f32');wavfile.write(f'hit_{n}.wav',48000,(np.clip(x*2,-1,1)*32767).astype('i2'));a=x[24064:24064+4800];b=x[24064+5000:24064+15000];env=lambda s:np.sqrt(np.convolve(s*s,np.ones(144)/144,'same'))
    def bands(s):
        X=np.abs(np.fft.rfft(s*np.hanning(len(s))))**2;f=np.fft.rfftfreq(len(s),1/48000);return ' '.join('%d'%(10*np.log10(X[(f>=p)&(f<q)].sum()/X.sum())) for p,q in((40,80),(80,250),(250,700),(700,3000),(3000,12000))),X,f
    ba,X,f=bands(x[24064:24064+4096]);bb,Y,_=bands(b);pr=10*np.log10(Y[(f[1]*0+np.fft.rfftfreq(len(b),1/48000)>200)&(np.fft.rfftfreq(len(b),1/48000)<4000)].max()/np.median(Y[(np.fft.rfftfreq(len(b),1/48000)>200)&(np.fft.rfftfreq(len(b),1/48000)<4000)]))
    e=env(x);pk=e[24000:27000].max();i=24000+e[24000:27000].argmax();d=next((j for j in range(i,i+20000) if e[j]<pk*.18),0)-i
    print(n,'peak %.3f thud-rms %.3f rub-rms %.3f | -15 dB after %.0f ms | first 85 ms bands'%(abs(x).max(),pk,b.std(),d/48),ba,'| rub bands',bb,'| rub line/median %.0f dB'%pr)
