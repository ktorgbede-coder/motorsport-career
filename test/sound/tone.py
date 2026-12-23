import sys,numpy as np,glob;from scipy.io import wavfile
for f in sys.argv[1:]:
    sr,x=wavfile.read(f);x=x/32768.;x=x if x.ndim==1 else x.mean(1);rpm=float(f.split('_')[-1][:-4]);X=np.abs(np.fft.rfft(x*np.hanning(len(x))))**2;fr=np.fft.rfftfreq(len(x),1/sr);f0=rpm/60
    h=[10*np.log10(X[(fr>k*f0*.985)&(fr<k*f0*1.015)].sum()) for k in range(1,21)];sub=10*np.log10(X[(fr>f0*.15)&(fr<f0*.85)].sum());m=max(h)
    tot=X.sum();bands=[10*np.log10(X[(fr>=a)&(fr<b)].sum()/tot) for a,b in((0,500),(500,1000),(1000,2000),(2000,4000),(4000,8000),(8000,16000))]
    crest=np.abs(x).max()/x.std();print(f.split('/')[-1],'H1-20',' '.join('%d'%(q-m) for q in h),'| sub-f0 %d'%(sub-m),'| bands',' '.join('%d'%b for b in bands),'| crest %.1f'%crest)
