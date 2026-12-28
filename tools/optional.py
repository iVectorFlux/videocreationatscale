from pathlib import Path
import sys
def disable(p):
    b=bytearray(p.read_bytes())
    def atoms(start,end):
        while start+8<=end:
            size=int.from_bytes(b[start:start+4],'big')
            if size<8:break
            yield b[start+4:start+8],start+8,start+size
            start+=size
    for name,i,j in atoms(0,len(b)):
        if name==b'moov':
            for typ,a,z in atoms(i,j):
                if typ==b'trak' and b'tx3g' in b[a:z]:
                    for k,x,y in atoms(a,z):
                        if k==b'tkhd':b[x+3]&=254
    p.write_bytes(b)
for f in sys.argv[1:]:disable(Path(f))
