# reads the pictures of kit/fin2.js finShow(): python3 fin2_dec.py OUT img0.jpg img1.jpg ... (in order)
import sys,gzip,struct,numpy as np
from PIL import Image
b=b''
for f in sys.argv[2:]:
    a=np.array(Image.open(f).convert('L')).astype(float); assert a.shape==(1000,1000),(f,a.shape)
    v=np.rint(a.reshape(500,2,500,2).mean((1,3))/85).astype(np.uint8).reshape(-1,4); b+=bytes(((v[:,0]<<6)|(v[:,1]<<4)|(v[:,2]<<2)|v[:,3]).tolist())
n=struct.unpack('>I',b[:4])[0]; t=gzip.decompress(b[8:8+n]); open(sys.argv[1],'wb').write(t); print(len(t))
