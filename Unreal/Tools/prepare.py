"""Generate packaged assets and copy pinned QuickJS-NG core (no OS module)."""
from pathlib import Path
import tempfile, subprocess, shutil, os
from PIL import Image
os.chdir(Path(__file__).resolve().parents[1])
subprocess.run(['node','Tools/export.mjs'],check=True)
out=Path('Content/Rush')
for name in ['troops','remaining','premium-realms']:
    with Image.open('../tactics/art/'+name+'.webp') as im:
        im.convert('RGBA').save(out/(name+'.png'))
dest=Path('Source/RiverRush/QJS')
dest.mkdir(parents=True,exist_ok=True)
with tempfile.TemporaryDirectory() as tmp:
    src=Path(tmp)
    if os.getenv('RUSH_QJS'):
        src=Path(os.environ['RUSH_QJS']).resolve()
    elif (dest/'LICENSE').exists():
        src=dest
    else:
        subprocess.run(['git','clone','--depth','1','--branch','v0.10.1','https://github.com/quickjs-ng/quickjs.git',tmp],check=True)
        assert subprocess.check_output(['git','rev-parse','HEAD'],cwd=tmp,text=True).strip()=='3c9afc9943323ee9c7dbd123c0cd991448f4b6c2'
    for f in 'quickjs.c quickjs.h cutils.c cutils.h libregexp.c libregexp.h libregexp-opcode.h libunicode.c libunicode.h libunicode-table.h quickjs-atom.h quickjs-opcode.h xsum.c xsum.h list.h builtin-array-fromasync.h quickjs-c-atomics.h'.split():
        if src.resolve()!=dest.resolve():shutil.copyfile(src/f,dest/f)
        assert (dest/f).is_file()
    shutil.copyfile(src/'LICENSE',out/'QuickJS-License.txt')
