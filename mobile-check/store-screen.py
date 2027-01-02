"""Find the wide gold Begin battle button on a 1080x1920 Android screenshot."""
from PIL import Image
import sys
im=Image.open(sys.argv[1]).convert('RGB')
assert im.size==(1080,1920)
rows=[]
for y in range(900,1700):
    colors=[im.getpixel((x,y)) for x in range(70,1010,10)]
    if sum(r>155 and g>100 and b<163 and r>b*1.35 for r,g,b in colors)>60:
        rows.append(y)
assert len(rows)>20, 'Battle button missing'
print(rows[len(rows)//2])
