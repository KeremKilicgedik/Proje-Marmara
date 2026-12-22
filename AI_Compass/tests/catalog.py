from pathlib import Path
import json,hashlib,collections
d=json.load(open('data.json'));s=json.load(open('statistics.json'))
assert len({t['id'] for t in d})==237
assert len(list(Path('assets/logos').glob('*')))==237
ids={t['id'] for t in d}
for t in d:
 assert hashlib.sha256(Path(t['logo']).read_bytes()).hexdigest()==t['logo_info']['sha256']
 assert set(t['alternatives'])<=ids
 assert t['has_statistics']==(t['id'] in s['tool_statistics'])
 assert t['sources'] and all(t['catalog_features_'+l] and t['description_'+l] for l in ('en','tr'))
for entry in s['tool_statistics'].values():
 for q in entry['surveys']:
  assert q['source_id'] in s['sources']
  assert all(0<=v['count']<=q['total_responses'] and abs(v['percentage']-100*v['count']/q['total_responses'])<.0051 for v in q['results'])
print('validated')
