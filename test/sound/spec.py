# spectrogram / spectrum pictures: spec.py out.png a.wav b.wav ...
import sys,numpy as np,matplotlib;matplotlib.use('Agg');import matplotlib.pyplot as plt
from scipy.io import wavfile;from scipy.signal import spectrogram
fs=sys.argv[2:];fig,ax=plt.subplots(len(fs),1,figsize=(13,3.4*len(fs)),squeeze=False)
for f,a in zip(fs,ax[:,0]):
    sr,x=wavfile.read(f);x=x/32768.;x=x if x.ndim==1 else x.mean(1);n=2048
    F,T,S=spectrogram(x,sr,nperseg=n,noverlap=n*3//4,window='hann');a.pcolormesh(T,F,10*np.log10(S+1e-13),vmin=-110,vmax=-40,cmap='magma',shading='auto');a.set_ylim(0,min(sr/2,12000));a.set_title(f.split('/')[-1],fontsize=9)
plt.tight_layout();plt.savefig(sys.argv[1],dpi=75)
