B='/home/user/game/car9a/js/'
def sub(f,a,b,c=1):
    p=B+f;s=open(p).read();assert s.count(a)==c,(f,a[:80],s.count(a));open(p,'w').write(s.replace(a,b))
