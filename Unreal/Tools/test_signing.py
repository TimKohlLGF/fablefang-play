from datetime import datetime,timedelta
from signing import profile
import unittest
class ProfileTests(unittest.TestCase):
 def setUp(self):
    self.now=datetime(2027,1,1)
    self.app='org.sample.game'
    self.ent={'com.apple.developer.team-identifier':'TEAM','application-identifier':'PRE.'+self.app}
    self.info={'ExpirationDate':self.now+timedelta(days=1),'TeamIdentifier':['TEAM'],'ApplicationIdentifierPrefix':['PRE'],'Entitlements':self.ent.copy()}
 def test_valid(self):
    profile(self.info,self.ent,self.app,self.now)
 def test_invalid(self):
    for changes in [{'ExpirationDate':self.now},{'TeamIdentifier':['OTHER']},{'ProvisionedDevices':['A']},{'ProvisionsAllDevices':True},{'Entitlements':{'get-task-allow':True}},{'Entitlements':{'application-identifier':'PRE.org.other'}}]:
        with self.assertRaises(ValueError):profile({**self.info,**changes},self.ent,self.app,self.now)
    with self.assertRaises(ValueError):profile(self.info,{**self.ent,'get-task-allow':True},self.app,self.now)
    with self.assertRaises(ValueError):profile(self.info,self.ent,'org.wrong.game',self.now)
if __name__=='__main__':unittest.main()
