"""Reject empty, stale and incorrect 720 x 1520 emulator screenshots."""
import sys
from pathlib import Path
from PIL import Image, ImageChops, ImageStat

def thumbnail(path):
    with Image.open(path) as im:
        im.load()
        if im.size != (720,1520):
            raise ValueError(f"{path}: unexpected resolution {im.size}")
        return im.convert("RGB").crop((0,100,720,1430)).resize((24,44),Image.Resampling.BOX)

def difference(a,b):
    return sum(ImageStat.Stat(ImageChops.difference(a,b)).mean)/3

if __name__=="__main__":
    refs={k:Image.open(Path(__file__).with_name(k+"-reference.png")).convert("RGB") for k in ("menu","battle")}
    for label,filename in zip(("menu","battle"),sys.argv[1:3],strict=True):
        image=thumbnail(filename)
        scores={key:round(difference(image,reference),2) for key,reference in refs.items()}
        print(filename,scores,flush=True)
        other="battle" if label=="menu" else "menu"
        if scores[label]>38 or scores[label]+8>=scores[other]:
            raise SystemExit("Expected "+label+" but screenshot did not match")
