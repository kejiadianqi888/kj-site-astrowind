#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""把全站相同的内联 <style>（字体定义等）外置到 _astro/kj-sN.css，节省每页 1.7KB。"""
import os,re,hashlib,sys
D=sys.argv[1] if len(sys.argv)>1 else 'site/dist'
apply='--apply' in sys.argv
os.makedirs(f'{D}/_astro',exist_ok=True)
pat=re.compile(r'(?s)<style>(.*?)</style>')
blocks={}  # hash -> content
files=[]
for r,_,fs in os.walk(D):
    for f in fs:
        if f.endswith('.html'): files.append(os.path.join(r,f))
print('pages',len(files))
for p in files:
    s=open(p,encoding='utf-8',errors='ignore').read()
    for m in pat.finditer(s):
        c=m.group(1)
        if len(c)<400: continue
        blocks.setdefault(hashlib.md5(c.encode()).hexdigest(),c)
# keep only blocks that appear in >=5% pages
from collections import Counter
cnt=Counter()
for p in files:
    s=open(p,encoding='utf-8',errors='ignore').read()
    hs={hashlib.md5(m.group(1).encode()).hexdigest() for m in pat.finditer(s) if len(m.group(1))>=400}
    for h in hs: cnt[h]+=1
thr=max(3,len(files)//20)
keep={h for h,c in cnt.items() if c>=thr}
print('unique big blocks',len(blocks),'kept',len(keep))
h2n={h:f'kj-s{i+1}' for i,h in enumerate(sorted(keep))}
saved=0
for h in keep:
    open(f'{D}/_astro/{h2n[h]}.css','w',encoding='utf-8').write(blocks[h])
for p in files:
    s=open(p,encoding='utf-8',errors='ignore').read()
    orig=len(s)
    def rep(m):
        c=m.group(1)
        if len(c)<400: return m.group(0)
        h=hashlib.md5(c.encode()).hexdigest()
        if h in keep: return f'<link rel="stylesheet" href="/_astro/{h2n[h]}.css">'
        return m.group(0)
    s2=pat.sub(rep,s)
    if apply and s2!=s:
        open(p,'w',encoding='utf-8').write(s2); saved+=orig-len(s2)
print('est saved MB',round(saved/1048576,1))
