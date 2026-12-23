# numbers: doppler on the pass-by, clicks at camera cuts, rpm tracking
import numpy as np,json,os;from scipy.io import wavfile;from scipy.signal import resample_poly
D=os.path.dirname(os.path.abspath(__file__))+'/';rd=lambda n:(lambda sr,x:(sr,x/32768.))(*wavfile.read(D+n+'.wav'))
sr,x=rd('passby');m=x.mean(1);n=8192;f0=200.;C=343.
def harm(seg,guess): # best fit fundamental from many harmonics
    X=np.abs(np.fft.rfft(seg*np.hanning(len(seg)),65536));fr=sr/65536;best=(0,0)
    for f in np.linspace(guess*.85,guess*1.15,1201):
        k=np.arange(1,16);s=np.log(X[np.round(k*f/fr).astype(int)]+1e-9).sum()
        if s>best[0] or best[1]==0:best=(s,f)
    return best[1]
print('pass-by: t  measured Hz  physics Hz  error cents');E=[]
for t in np.arange(.5,4.6,.25):
    i=int(t*sr)-n//2;f=harm(m[i:i+n],f0);z=-75+30*t+.05;xx=6.42;zz=z;r=np.hypot(xx,np.hypot(zz,1.4));exp=f0*C/(C+30*zz/r);c=1200*np.log2(f/exp);E.append(c);print('%.2f %.2f %.2f %+.1f'%(t,f,exp,c))
print('rms cents %.1f'%np.sqrt(np.mean(np.square(E))))
cuts=json.load(open(D+'cuts.json'))
for s in('tvcuts','cutsync'):
    sr,x=rd(s);m=x[:,0];d=np.abs(np.diff(m,3));w=int(.004*sr) # click = 3rd difference burst far above its neighbourhood
    p=np.array([d[i:i+w].max() for i in range(0,len(d)-w,w)]);ref=np.median(p);R=[]
    for c in cuts[s][1:]:
        a=int((c-.005)*sr/w);b=int((c+.07)*sr/w);loc=np.median(p[max(0,a-60):b+60]);R.append(p[a:b].max()/loc)
    base=[p[i:i+18].max()/np.median(p[max(0,i-60):i+78]) for i in range(60,len(p)-90,7)]
    print(s,'3rd-diff peak/median at cuts',' '.join('%.1f'%q for q in R),'| anywhere: median %.1f, 95%% %.1f, max %.1f'%(np.median(base),np.percentile(base,95),max(base)))
    e=np.sqrt(np.convolve(m*m,np.ones(480)/480,'same'));print('   level through cuts (dB, -40ms..+80ms)',[' '.join('%d'%(20*np.log10(e[int((c+o)*sr)]+1e-6)) for o in(-.04,0,.02,.04,.08)) for c in cuts[s][1:5]])
