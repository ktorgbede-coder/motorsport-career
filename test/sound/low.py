# low revs: are the pops separate, irregular and dry?
import numpy as np;from scipy.io import wavfile
sr,x=wavfile.read('fire0.wav');x=x/32768;g=x[:1300*14].reshape(14,1300);e=np.cumsum((g**2)[:,::-1],1)[:,::-1].mean(0);e/=e[0]
print('one firing: energy -10/-20/-30 dB after ms',[round(np.argmax(e<10**(-d/10))/48,1) for d in(10,20,30)])
sr,x=wavfile.read('lowsteps.wav');m=(x/32768).mean(1);P=[(1500,0),(2500,0),(3400,0),(3400,1),(4500,0),(4500,1),(6000,0),(6000,1),(7500,0),(7500,1),(8200,1),(9000,1),(10500,1)]
print('rpm load rmsdB crest  tone/noise(harmonic share %)  pulse contrast dB  periodicity')
for i,(r,l) in enumerate(P):
    s=m[int((2*i+.5)*sr):int((2*i+1.9)*sr)];env=np.sqrt(np.convolve(s*s,np.ones(96)/96,'same'))[::48];c=20*np.log10(np.percentile(env,95)/np.percentile(env,10))
    X=np.abs(np.fft.rfft(s*np.hanning(len(s))))**2;f=np.fft.rfftfreq(len(s),1/sr);f0=r/60;best=0
    for q in np.linspace(.92,1.08,81):
        k=np.arange(1,40);idx=np.round(k*f0*q/f[1]).astype(int);best=max(best,sum(X[j-3:j+4].sum() for j in idx)/X[(f<40*f0)].sum())
    a=np.correlate(env-env.mean(),env-env.mean(),'full')[len(env)-1:];a/=a[0];T=60000/r;pk=a[max(2,int(T*.85)):int(T*1.15)+2].max()
    print(r,l,'%.1f %.1f %.0f %.1f %.2f'%(20*np.log10(s.std()),abs(s).max()/s.std(),100*best,c,pk))
