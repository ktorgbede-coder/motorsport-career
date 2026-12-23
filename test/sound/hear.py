import sys;sys.path.insert(0,sys.argv[1]+'/code')
from say import *
from scipy.signal import resample_poly
for f in sys.argv[2:]:
    sr,x=wavfile.read(f);x=resample_poly((x/32768.).mean(1),1,3).astype('f');print(f,'| heard:',hear(x[int(1.8*16000):int(5*16000)],16000))
