import numpy as np,os;from scipy.io import wavfile
for n in 'hit crack1 crack2 drag8 drag18 drag28 chain'.split():
    x=np.fromfile(f'dmg_{n}.f32','f4');os.remove(f'dmg_{n}.f32');wavfile.write(f'dmg_{n}.wav',48000,(np.clip(x,-1,1)*32767).astype('i2'));s=x[24000:52000];f=np.fft.rfftfreq(len(s),1/48000);X=np.abs(np.fft.rfft(s*np.hanning(len(s)) if 'drag' in n else s))**2
    b=' '.join('%d'%(10*np.log10(X[(f>=p)&(f<q)].sum()/X.sum())) for p,q in((40,250),(250,700),(700,2000),(2000,5000),(5000,16000)))
    e=np.sqrt(np.convolve(s*s,np.ones(96)/96,'same'));i=e.argmax();on=np.sum((e[1:]>e.max()*.12)&(e[:-1]<=e.max()*.12))
    # ring test: narrow line that outlives the hit, 30-90 ms after the peak
    if n.startswith('drag') or n=='chain':r=s[4000:6880]*np.hanning(2880)
    else:r=s[i+1440:i+4320]*np.hanning(2880)
    R=10*np.log10(np.abs(np.fft.rfft(r,8192))**2+1e-12);from scipy.signal import medfilt;pr=(R-medfilt(R,201))[60:1400].max()
    print('%-7s peak %.2f rms %.3f onsets %d last energy(-30dB) %.0f ms | 40-250 250-700 700-2k 2-5k 5k+ :'%(n,abs(s).max(),s.std(),on,np.where(e>e.max()*.03)[0][-1]/48),b,'| line after hit %.0f dB'%pr)
sr,w=wavfile.read('pack_damage_14.wav');m=w.mean(1)/32768;print('damage scene rms per 0.5 s',' '.join('%d'%(20*np.log10(m[int(t*sr):int((t+.5)*sr)].std()+1e-6)) for t in np.arange(0,12,.5)))
