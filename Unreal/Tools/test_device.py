import unittest,tempfile
from pathlib import Path
from device import inspect,root
class Fixture:
    def __init__(self,size):self.size=size
    def __enter__(self):return self
    def __exit__(self,*args):pass
    def getexif(self):return {}
    def load(self):pass
    mode='RGB'
    format='PNG'
class Screens(unittest.TestCase):
 def test_dimensions(self):
    from unittest.mock import patch
    (root/'Saved').mkdir(exist_ok=True)
    with tempfile.TemporaryDirectory(dir=root/'Saved') as folder:
        f=Path(folder)/'sample.png';f.touch()
        for platform,size,n,expected in [
            ('iphone',(1290,2796),1,True),('iphone',(1000,1900),1,False),
            ('ipad',(2048,2732),2,True),('ipad',(2048,2732),11,False),
            ('android',(1080,1920),3,True),('android',(1080,2400),2,False),
            ('android',(1080,1920),1,False)]:
            with patch('device.Image.open',return_value=Fixture(size)):
                if expected:self.assertEqual(len(inspect([f]*n,platform)[0]),n)
                else:
                    with self.assertRaises(ValueError):inspect([f]*n,platform)
if __name__=='__main__':unittest.main()
