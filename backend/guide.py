"""Optional loopback-only guide for Arno Atlas. Uses only the Python standard library."""

import json
import os
import urllib.error
import urllib.request
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlsplit


ENDPOINT = 'https://api.deepseek.com/chat/completions'
MAX_BODY = 8192


def messages(payload):
    if not isinstance(payload, dict):
        raise ValueError('Expected an object')
    question = payload.get('question')
    if not isinstance(question, str) or not 0 < len(question.strip()) <= 600:
        raise ValueError('A question of up to 600 characters is required')
    hotspot = payload.get('hotspot') or {}
    if not isinstance(hotspot, dict):
        raise ValueError('Invalid hotspot')
    fields = [payload.get('modelTitle'), payload.get('modelPeriod'), payload.get('modelContext'),
              hotspot.get('title'), hotspot.get('detail')]
    if any(not isinstance(field, str) or len(field) > 1600 for field in fields):
        raise ValueError('Invalid exhibit context')
    context = '\n'.join(fields)
    return [
        {'role': 'system', 'content': 'You are the Arno Atlas museum guide. Answer in clear English in up to 80 words. Use the supplied exhibit record. Distinguish visible details from documented history. If the record cannot answer the question, refer the visitor to the museum source.'},
        {'role': 'user', 'content': f'Exhibit record:\n{context}\n\nVisitor question:\n{question.strip()}'},
    ]


def ask_provider(history, key):
    data = {'model': os.getenv('DEEPSEEK_MODEL', 'deepseek-flash'), 'messages': history,
            'thinking': {'type': 'disabled'}, 'max_tokens': 300, 'stream': False}
    request = urllib.request.Request(ENDPOINT, data=json.dumps(data).encode(), headers={
        'Authorization': 'Bearer ' + key, 'Content-Type': 'application/json'})
    with urllib.request.urlopen(request, timeout=20) as response:
        answer = json.load(response)['choices'][0]['message']['content']
    if not isinstance(answer, str) or not answer.strip():
        raise ValueError('Empty answer')
    return answer.strip()


class Handler(BaseHTTPRequestHandler):
    def send_json(self, status, payload):
        body = json.dumps(payload).encode()
        self.send_response(status)
        self.send_header('Content-Type', 'application/json; charset=utf-8')
        self.send_header('Content-Length', str(len(body)))
        self.send_header('Cache-Control', 'no-store')
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        if self.path == '/api/health':
            self.send_json(200, {'status': 'ok', 'providerConfigured': bool(os.getenv('DEEPSEEK_API_KEY'))})
        else:
            self.send_json(404, {'error': 'Unknown route'})

    def do_POST(self):
        if self.path != '/api/chat':
            self.send_json(404, {'error': 'Unknown route'})
            return
        origin = self.headers.get('Origin')
        if origin and urlsplit(origin).hostname not in {'localhost', '127.0.0.1', '::1'}:
            self.send_json(403, {'error': 'Local requests only'})
            return
        if self.headers.get_content_type() != 'application/json':
            self.send_json(415, {'error': 'Expected JSON'})
            return
        try:
            length = int(self.headers.get('Content-Length', '0'))
            if not 0 < length <= MAX_BODY:
                self.send_json(413, {'error': 'Invalid request size'})
                return
            history = messages(json.loads(self.rfile.read(length)))
        except (ValueError, UnicodeError):
            self.send_json(400, {'error': 'Invalid question or exhibit context'})
            return
        key = os.getenv('DEEPSEEK_API_KEY')
        if not key:
            self.send_json(503, {'error': 'Live guide is not configured'})
            return
        try:
            answer = ask_provider(history, key)
        except (OSError, urllib.error.URLError, ValueError, TypeError, KeyError, IndexError):
            self.send_json(502, {'error': 'The live guide is unavailable'})
            return
        self.send_json(200, {'mode': 'live', 'text': answer})

    def log_message(self, *_args):
        pass


if __name__ == '__main__':
    with ThreadingHTTPServer(('127.0.0.1', 8001), Handler) as server:
        print('Arno Atlas guide listening on http://127.0.0.1:8001', flush=True)
        server.serve_forever()
