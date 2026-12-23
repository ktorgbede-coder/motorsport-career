# third-octave envelope of the on-throttle banks, and how far the start signals stand out
import numpy as np,glob,sys;from scipy.io import wavfile
c=[125*2**(k/3) for k in range(0,20)];print('Hz '+' '.join('%5d'%q for q in c))
for f in sorted(glob.glob('bank_on*.wav'))+sys.argv[1:]:
    sr,x=wavfile.read(f);x=x/32768.;x=x if x.ndim==1 else x.mean(1);X=np.abs(np.fft.rfft(x))**2;fr=np.fft.rfftfreq(len(x),1/sr);v=[10*np.log10(X[(fr>=q*.89)&(fr<q*1.12)].sum()/X.sum()+1e-9) for q in c];print(f[:14].ljust(14),' '.join('%5.0f'%q for q in v))
sr,x=wavfile.read('start.wav');x=(x/32768).mean(1)
def band(t,f,n=4800):
    s=x[int(t*sr):int(t*sr)+n]*np.hanning(n);X=np.abs(np.fft.rfft(s))**2;fr=np.fft.rfftfreq(n,1/sr);a=X[abs(fr-f)<15].max();b=np.median(X[(abs(fr-f)<250)]);return 10*np.log10(a/b)
print('beep 980 Hz over surroundings dB',['%.0f/%.0f'%(band(t+.05,980),band(t+.5,980)) for t in(1,2,3,4,5)],'horn 415',['%.0f'%band(t,415) for t in(6.3,6.6,8.5)])
