from pathlib import Path
from tempfile import TemporaryDirectory
from unittest import TestCase
from tools.extract import convert

class Extract(TestCase):
    def setUp(self):
        t = TemporaryDirectory()
        self.addCleanup(t.cleanup)
        self.path = Path(t.name) / "fixture"
    def test_csv(self):
        self.path.write_text('transcript_id,utterance_id,interlocutor,utterance_text\n5,2,client,"Yes,\nplease."\n5,1,therapist,Tea?\n6,3,client,Other\n')
        self.assertEqual(convert(self.path,"annomi","5"),"therapist: Tea?\nclient: Yes, please.\n")
    def test_json(self):
        self.path.write_text('{"conversation_id":"xx","speaker":"Y","text":"Hi"}\n{"conversation_id":"xy","speaker":"Y","text":"X"}\n{"conversation_id":"xx","speaker":"Z","text":"Bye"}\n')
        self.assertEqual(convert(self.path,"convokit","xx"),"Speaker 1: Hi\nSpeaker 2: Bye\n")
        with self.assertRaises(ValueError):
            convert(self.path,"convokit","other")
