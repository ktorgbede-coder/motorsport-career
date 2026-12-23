import sys,numpy as np;from scipy.io import wavfile
for a in sys.argv[1:]:
    sr,x=wavfile.read(a+'.wav');m=(x/32768).mean(1);print(a)
    for t in np.arange(0,len(m)/sr-.4,.5):
        s=m[int(t*sr):int((t+.5)*sr)];X=np.abs(np.fft.rfft(s))**2;f=np.fft.rfftfreq(len(s),1/sr);print('  %.1f'%t,'pk %.2f rms %.1f |'%(abs(s).max(),20*np.log10(s.std()+1e-9)),*['%.0f'%(10*np.log10(X[(f>=a)&(f<b)].sum()/len(s)**2*2+1e-12)) for a,b in((20,150),(150,600),(600,2000),(2000,6000),(6000,16000))])
