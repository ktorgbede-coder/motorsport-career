# python3 build/gait.py <js dir>: packs build/gait/ (walking, MIT, see build/CREDITS.md) into one block at the end of ceremony.js
import subprocess,re,sys,os
r=subprocess.run(['npx','--yes','esbuild@0.25.0','build/gait/walk.js','--bundle','--format=esm','--external:three/webgpu','--minify','--target=es2022'],capture_output=True,text=True);assert r.returncode==0,r.stderr
c=r.stdout
c=re.sub(r'import\s*\*\s*as\s+([\w$]+)\s+from\s*"three/webgpu";?',r'const \1=THREE;',c)
c=re.sub(r'import\s*\{([^}]*)\}\s*from\s*"three/webgpu";?',lambda m:'const {'+re.sub(r'([\w$]+) as ([\w$]+)',r'\1:\2',m[1])+'}=THREE;',c)
n=re.search(r'export\s*\{\s*([\w$]+)\s+as\s+legs\s*\};?',c);c=c.replace(n[0],'return '+n[1]+';');assert 'import' not in c[:400]
p=sys.argv[1]+'/ceremony.js';s=open(p).read();s=s.split('// ---- gait')[0].rstrip()+"\n// ---- gait: walking from measured human movement, packed from build/gait (MIT, Copyright (c) Margin Systems, licence in build/CREDITS.md)\nlet natural_=null;function natural(a,o){return(natural_||(natural_=GAIT()(SK,PEL)))(a,o)}\nfunction GAIT(){"+c.strip()+"}\n"
open(p,'w').write(s);print(len(c))
