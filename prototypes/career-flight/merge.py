import re,sys
f=open('flight.src.html').read(); s=open('system-map.src.html').read()
def block(n):
    return re.search(r'<!-- =+ EMBED BLOCK %d of 3.*?-->\n(.*?)<!-- =+ end EMBED BLOCK %d =+ -->'%(n,n),s,re.S).group(1)
for n,mark in ((1,'<!-- SYSMAP-STYLE -->'),(2,'<!-- SYSMAP-ROOT -->'),(3,'<!-- SYSMAP-SCRIPT -->')):
    assert f.count(mark)==1; f=f.replace(mark,block(n))
open('index.html','w').write(f); print(len(f))
