#!/usr/bin/env python3
"""python3 join.py <js dir> <target> <source>: puts a small module into the file that uses it, so that the game stays below its limit of files.
The source keeps its own names inside a function; only its exports and the imports the target lacks come out."""
import re,sys,os
d,t,s=sys.argv[1:4];T=open(f'{d}/{t}').read();S=open(f'{d}/{s}').read()
IM=re.compile(r"import\s*(\{[^}]*\}|\*\s*as\s+\w+|\w+)\s*from\s*'([^']+)';?")
def names(c):
    c=c.strip()
    if c[0]=='{':return {(p.split(' as ')[-1].strip()):p.strip() for p in c[1:-1].split(',') if p.strip()}
    return {c.split(' as ')[-1].strip():c}
have={}
for m in IM.finditer(T):
    if os.path.basename(m[2])!=os.path.basename(s):
        for n in names(m[1]):have[n]=m[2]
add=[]
for m in IM.finditer(S):
    if os.path.basename(m[2])==os.path.basename(t):continue
    N=names(m[1]);miss={n:p for n,p in N.items() if n not in have}
    for n in N:
        if n in have and have[n]!=m[2]:sys.exit(f'{n}: {have[n]} and {m[2]}')
    if miss:
        add.append(f"import {'{'+','.join(miss.values())+'}' if m[1].strip()[0]=='{' else m[1]} from '{m[2]}';")
        for n in miss:have[n]=m[2]
body=IM.sub('',S);out=re.findall(r"^\s*export\s+(?:const|let|function\*?|class|async function)\s+(\w+)",body,re.M)
if re.search(r"export\s+let|export\s*\{|export\s+default|import\.meta",body):sys.exit('needs a hand: export let, export list, default or import.meta')
more=re.findall(r";\s*export\s+(?:const|function|class)\s+(\w+)",body);out+=[m for m in more if m not in out]
# export const a=1,b=2: names after the first comma cannot be read safely, so compare with what the target wants
want=[n for m in IM.finditer(T) if os.path.basename(m[2])==os.path.basename(s) for n in names(m[1])]
out=sorted(set(out)|set(want));body=re.sub(r"\bexport\s+(?=const|function|class|async)",'',body)
T=re.sub(r"import\s*\{[^}]*\}\s*from\s*'[^']*"+re.escape(os.path.basename(s))+r"';?",'',T)
last=[m for m in IM.finditer(T)][-1].end();nl=T.find('\n',last)
# imports first, then the block right behind the line of the last import
T=T[:nl+1]+(''.join(a+'\n' for a in add))+f"// ---- from here: {os.path.basename(s)}, with names of its own\n{'export ' if '--export' in sys.argv else ''}const {{{','.join(out)}}}=(()=>{{\n{body.strip()}\nreturn{{{','.join(out)}}}}})();\n// ---- end of {os.path.basename(s)}\n"+T[nl+1:]
open(f'{d}/{t}','w').write(T);os.remove(f'{d}/{s}');print('joined',s,'into',t,out)
