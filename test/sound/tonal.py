# held tones: how far do narrow lines stand above their surroundings, for how long (train / horn / organ test)
import sys,numpy as np;from scipy.io import wavfile;from scipy.signal import spectrogram,medfilt2d
for a,t0,t1 in [q.split(':') for q in sys.argv[1:]]:
    sr,x=wavfile.read(a+'.wav');m=(x/32768).mean(1)[int(float(t0)*sr):int(float(t1)*sr)]
    f,t,S=spectrogram(m,sr,nperseg=8192,noverlap=6144);k=(f>60)&(f<2500);L=10*np.log10(S[k]+1e-12);P=L-medfilt2d(L,(41,1));on=P>12
    run=0
    for r in on:
        c=0
        for v in r:c=c+1 if v else 0;run=max(run,c)
    print('%-16s lines >12 dB: %.1f%% of 60-2500 Hz, longest held %.2f s, 99%% prominence %.0f dB'%(a,100*on.mean(),run*2048/sr,np.percentile(P,99)))
