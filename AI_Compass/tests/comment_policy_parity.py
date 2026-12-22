"""Compare the actual browser policy functions with Python; no DOM or init."""
import argparse
import hashlib
import json
import os
import shutil
import subprocess
import sys
import time
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
from comment_moderation import POLICY, comment_blocked

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('--output', type=Path, default=Path(__import__('tempfile').gettempdir()) / Path('ai-compass-comment-policy-parity'))
args = parser.parse_args()
args.output.mkdir(parents=True, exist_ok=True)

source = (ROOT / 'app.js').read_text(encoding='utf-8')
start = source.index('let commentPolicy=null,commentPatterns=[];')
end = source.index('const blockedCommentMessage=', start)
policy_block = source[start:end]
assert 'function configureCommentPolicy(' in policy_block and 'function containsBlockedComment(' in policy_block
assert 'init(' not in policy_block

cases = []
for term in POLICY['terms']:
    variants = {
        'canonical': term,
        'punctuation': ' '.join('.'.join(word) for word in term.split()),
        'spaced_letters': ' '.join(term),
        'leet': ''.join(POLICY['leet'].get(character, character)[0] for character in term),
        'fullwidth': ''.join(chr(ord(character) + 0xFEE0) if 'a' <= character <= 'z' else character for character in term),
        'zero_width': '\u200b'.join(term),
        'uppercase': term.upper(),
    }
    cases.extend({'kind': kind, 'text': text, 'expected': True} for kind, text in variants.items())
    cases.append({'kind': 'word_boundaries', 'text': 'x' + term + 'y', 'expected': False})

blocked = ['ＳＡＬＡＫ', 'f\u200buck', 'f\u2060u\ufeffck', 'fück', 's.a.l.a.k', 's a l a k', 's4l4k', 'sh1t', 'b!tch', 'saaalaaak', 'f.u.c.k', 'You are an idiot.', 'Sen bir aptalsın.', 'şerefsiz', 'fυck']
benign = ['sıkıntı', 'başarılı', 'assistant', 'class', 'classroom', 'assessment', 'Scunthorpe', 'şık arayüz', 'nice pic', 'sık kullanıyorum', 'mal ve hizmet', 'sıktığım düğme', 'sıkış', 'I am happy.', 'I got useful results.', 'This tool is slow and expensive.', 'Bu araç yavaş ve kullanışsız.']
cases.extend({'kind': 'normalization_blocked', 'text': text, 'expected': True} for text in blocked)
cases.extend({'kind': 'benign_language', 'text': text, 'expected': False} for text in benign)

node_program = r'''
const fs=require('fs'),vm=require('vm');
const input=JSON.parse(fs.readFileSync(0,'utf8'));
const context=vm.createContext({policy:input.policy,samples:input.samples});
vm.runInContext(input.block,context,{timeout:10000});
vm.runInContext('configureCommentPolicy(policy); sampleResults=samples.map(containsBlockedComment);',context,{timeout:10000});
process.stdout.write(JSON.stringify(context.sampleResults));
'''
node = shutil.which('node') or os.environ.get('CODEX_PRIMARY_RUNTIME_NODE')
if not node:
    raise RuntimeError('Node.js is required for this parity check')
started = time.perf_counter()
execution = subprocess.run([node, '-e', node_program], input=json.dumps({'block': policy_block, 'policy': POLICY, 'samples': [case['text'] for case in cases]}),
    text=True, capture_output=True, timeout=20, check=True)
browser_results = json.loads(execution.stdout)
assert len(browser_results) == len(cases)
mismatches = []
for case, browser in zip(cases, browser_results):
    python = comment_blocked(case['text'])
    if python != browser or python != case['expected']:
        mismatches.append(dict(case, python=python, browser=browser))
report = {
    'success': not mismatches, 'browser_used': False, 'app_init_executed': False, 'network_requests': 0,
    'actual_app_functions': ['configureCommentPolicy', 'containsBlockedComment'],
    'cases': len(cases), 'groups': dict(Counter(case['kind'] for case in cases)),
    'mismatches': mismatches, 'elapsed_ms': round((time.perf_counter() - started) * 1000, 3),
    'app_policy_block_sha256': hashlib.sha256(policy_block.encode()).hexdigest(),
    'source_hashes': {name: hashlib.sha256((ROOT / name).read_bytes()).hexdigest()
        for name in ('app.js', 'comment_policy.json', 'comment_moderation.py', 'tests/comment_policy_parity.py')},
}
(args.output / 'results.json').write_text(json.dumps(report, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
if mismatches:
    print(json.dumps(mismatches, ensure_ascii=False, indent=2))
    raise SystemExit(1)
print('PASS', len(cases), 'actual JS/Python policy cases; no DOM, init, browser or network')
