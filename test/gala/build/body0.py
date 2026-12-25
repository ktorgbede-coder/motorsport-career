# reads the game's body file (a/people_body.glb): points, kind, bones
import json,struct,numpy as np
def load(l=0,p='/home/user/game/gala1/a/people_body.glb'):
    b=open(p,'rb').read();n=struct.unpack('<I',b[12:16])[0];E=json.loads(b[20:20+n])['extras'];o=20+n+8;L=E['lod'][l];N=L['n'];g=lambda k,t,c,s=1:np.frombuffer(b,t,N*c,o+L[k]).reshape(N,c)
    pos=g('pos','<i2',4)[:,:3];return E,L,dict(pos=pos,nor=g('nor','i1',4),col=g('col','u1',4),si=g('si','u1',4),sw=g('sw','u1',4),I=np.frombuffer(b,'<u2',L['m'],o+L['idx']))
