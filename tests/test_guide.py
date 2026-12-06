import json
import os
import threading
import unittest
import urllib.error
import urllib.request
from http.server import ThreadingHTTPServer
from unittest.mock import patch

from backend.guide import Handler


class GuideTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.server = ThreadingHTTPServer(('127.0.0.1', 0), Handler)
        cls.thread = threading.Thread(target=cls.server.serve_forever, daemon=True)
        cls.thread.start()
        cls.url = 'http://127.0.0.1:' + str(cls.server.server_port) + '/api/chat'

    @classmethod
    def tearDownClass(cls):
        cls.server.shutdown()
        cls.server.server_close()
        cls.thread.join()

    def post(self, question):
        body = {'question': question, 'modelTitle': 'Cathedral', 'modelPeriod': 'Renaissance',
                'modelContext': 'A dome', 'hotspot': {'title': 'Ribs', 'detail': 'Follow a rib'}}
        req = urllib.request.Request(self.url, json.dumps(body).encode(), {'Content-Type': 'application/json'})
        try:
            with urllib.request.urlopen(req, timeout=3) as result:
                return result.status, json.load(result)
        except urllib.error.HTTPError as failure:
            with failure:
                return failure.code, json.load(failure)

    @patch.dict(os.environ, {'DEEPSEEK_API_KEY': ''})
    def test_missing_key(self):
        self.assertEqual(self.post('What is visible?')[0], 503)

    def test_blank_question(self):
        self.assertEqual(self.post(' ')[0], 400)

    @patch.dict(os.environ, {'DEEPSEEK_API_KEY': 'test-only'})
    @patch('backend.guide.ask_provider', return_value='Observe the ribs.')
    def test_provider_context(self, mocked):
        self.assertEqual(self.post('What is visible?'), (200, {'mode': 'live', 'text': 'Observe the ribs.'}))
        history = mocked.call_args.args[0]
        self.assertIn('Follow a rib', history[1]['content'])

    @patch.dict(os.environ, {'DEEPSEEK_API_KEY': 'test-only'})
    @patch('backend.guide.ask_provider', side_effect=TimeoutError)
    def test_provider_timeout(self, _mocked):
        self.assertEqual(self.post('Explain the dome')[0], 502)
