// writes phrases.json (every phrase of book.txt in the order the game numbers them)
import fs from'fs';import crypto from'crypto';const H=new URL('.',import.meta.url).pathname,out=process.argv[2];fs.writeFileSync('/tmp/_c.mjs',fs.readFileSync(H+'commentary.src.js','utf8'));const{parse}=await import('/tmp/_c.mjs');const{P}=parse(fs.readFileSync(H+'book.txt','utf8'));
fs.writeFileSync(out+'/phrases.json',JSON.stringify(P.map(p=>({...p,h:crypto.createHash('md5').update(p.who+(p.hot?1:0)+p.text).digest('hex').slice(0,12)}))));console.log(P.length,'phrases')
