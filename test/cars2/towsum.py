import re,glob,os,sys
for d in sys.argv[1:]:
    T=[0]*7
    for f in sorted(glob.glob(f'{d}/*')):
        s=open(f).read();m=re.search(r'caught (\d+) pulled out (\d+) braked (\d+) lifted (\d+) stayed (\d+)',s)
        if not m:print(f,s[:100]);continue
        g=lambda k:int((re.search(f'"{k}":(\\d+)',s) or [0,0])[1])
        x=[*map(int,m.groups())]+[g('contact'),int(re.search(r'\| out (\d+)',s)[1])];T=[a+b for a,b in zip(T,x)]
        print(os.path.basename(f)[:-4],x,'swaps',re.search(r'lap ([\d.]+)',s)[1],'ot',g('overtake'),re.search(r'why (.*?) \|',s)[1])
    print(d,'caught, out, braked, lifted, stayed, contacts, cars out',T)
