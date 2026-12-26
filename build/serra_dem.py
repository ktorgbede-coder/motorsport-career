# reads the Copernicus GLO-30 tile (N46 E011) with Pillow only: float32 tiles, deflate + floating point predictor
import struct,zlib,numpy as np,sys
def read(p):
    b=open(p,'rb').read();e='<' if b[:2]==b'II' else '>';o=struct.unpack(e+'I',b[4:8])[0];n=struct.unpack(e+'H',b[o:o+2])[0];T={}
    S={1:1,2:1,3:2,4:4,5:8,12:8,16:8}
    for i in range(n):
        q=o+2+i*12;t,ty,c=struct.unpack(e+'HHI',b[q:q+8]);sz=S.get(ty,1)*c;d=b[q+8:q+12] if sz<=4 else b[struct.unpack(e+'I',b[q+8:q+12])[0]:][:sz]
        T[t]=[struct.unpack(e+{3:'H',4:'I'}[ty]*c,d[:sz])][0] if ty in(3,4) else d
    W,H,tw,th=T[256][0],T[257][0],T[322][0],T[323][0];print(W,H,tw,th,'comp',T[259],'pred',T.get(317),'bits',T[258]);A=np.zeros((H,W),np.float32);nx=-(-W//tw)
    for k,(of,ln) in enumerate(zip(T[324],T[325])):
        if not ln:continue
        r=np.frombuffer(zlib.decompress(b[of:of+ln]),np.uint8).reshape(th,tw*4)
        if T[317][0]==3:r=np.cumsum(r,1,dtype=np.uint8).reshape(th,4,tw);v=np.zeros((th,tw,4),np.uint8);[v.__setitem__((slice(None),slice(None),3-i),r[:,i]) for i in range(4)];t=v.reshape(th,tw*4).copy().view('<f4')
        elif T[317][0]==2:t=np.cumsum(r.reshape(th,tw,4).copy().view('<u4')[...,0],1,dtype=np.uint32).view('<f4')
        else:t=r.copy().view('<f4')
        y,x=k//nx*th,k%nx*tw;h_=min(th,H-y);w_=min(tw,W-x);A[y:y+h_,x:x+w_]=t[:h_,:w_]
    return A
if __name__=='__main__':
    from PIL import Image
    a=read('/home/user/src/dem/dolo.tif');np.save('/home/user/src/dem/dolo.npy',a);print(a.min(),a.max(),a.shape)
    gy,gx=np.gradient(a,30.9,21.3);s=np.clip(.55+.5*(-gx*.6-gy*-.6)/np.sqrt(1+gx*gx+gy*gy),0,1);im=Image.fromarray((s*255).astype('u1'));im.resize((1400,1400)).save('/tmp/dolo.png')
