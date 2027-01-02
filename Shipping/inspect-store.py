"""Validate the store images in the unpacked distribution with Python 3."""
import struct, pathlib, hashlib, zlib
root=pathlib.Path(__file__).parent
def check(path,allowed,channels):
    data=path.read_bytes()
    if data[:8]!=b'\x89PNG\r\n\x1a\n': raise ValueError(path)
    w,h,depth,c=struct.unpack('>IIBB',data[16:26])
    if (w,h) not in allowed or depth!=8 or c not in channels: raise ValueError((path,w,h,depth,c))
    i=8
    while i<len(data):
        size=int.from_bytes(data[i:i+4],'big')
        tag=data[i+4:i+8]
        end=i+size+8
        if zlib.crc32(data[i+4:end])!=int.from_bytes(data[end:end+4],'big'): raise ValueError(path)
        if tag==b'tRNS': raise ValueError('Transparantie in '+path.name)
        i=end+4
    if i!=len(data) or tag!=b'IEND': raise ValueError(path)
    print(path.relative_to(root),w,h,hashlib.sha256(data).hexdigest())
for store,allowed in [('App-Store',[(1320,2868),(1290,2796)]),('Google-Play',[(1080,1920)])]:
    paths=sorted((root/'Screens'/store).glob('*.png'))
    if len(paths)<2 or len(set(p.read_bytes() for p in paths))!=len(paths): raise ValueError(store)
    for p in paths: check(p,allowed,[2])
check(root/'Play-512.png',[(512,512)],[2,6])
check(root/'Play-feature.png',[(1024,500)],[2])
