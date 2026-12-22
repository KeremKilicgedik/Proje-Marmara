"""Build a fully local HTML preview; fail if any required asset is missing."""
import base64, json, mimetypes, re
from pathlib import Path
ROOT=Path(__file__).resolve().parent

def build():
    tools=json.loads((ROOT/'data.json').read_text(encoding='utf-8-sig'))
    stats=json.loads((ROOT/'statistics.json').read_text(encoding='utf-8-sig'))
    policy=json.loads((ROOT/'comment_policy.json').read_text(encoding='utf-8-sig'))
    if policy.get('version')!=1 or not isinstance(policy.get('terms'),list) or not policy['terms']:
        raise ValueError('Missing or invalid comment policy')
    for tool in tools:
        logo=tool.get('logo','')
        p=(ROOT/logo).resolve()
        if not logo.startswith('assets/logos/') or not p.is_relative_to((ROOT/'assets/logos').resolve()) or not p.is_file():
            raise ValueError(f"Missing or nonlocal logo: {tool['id']} ({logo})")
        mime=mimetypes.guess_type(p.name)[0] or 'application/octet-stream'
        if not mime.startswith('image/'):
            raise ValueError(f"Unsupported logo format: {logo}")
        tool['logo']='data:'+mime+';base64,'+base64.b64encode(p.read_bytes()).decode('ascii')
        tool['logo_url']=None
    def js(v):
        return json.dumps(v,ensure_ascii=False).replace('<','\\u003c').replace('\u2028','\\u2028').replace('\u2029','\\u2029')
    html=(ROOT/'index.html').read_text(encoding='utf-8')
    css=(ROOT/'style.css').read_text(encoding='utf-8')
    def css_asset(match):
        asset=match.group(2)
        if asset.startswith(('data:', '#')):
            return match.group(0)
        path=(ROOT/asset).resolve()
        if not any(asset.startswith(d+'/') and path.is_relative_to((ROOT/d).resolve()) for d in ('assets/fonts','assets/intro')) or not path.is_file():
            raise ValueError(f'Missing or nonlocal CSS asset: {asset}')
        mime={'.woff':'font/woff','.woff2':'font/woff2','.webp':'image/webp'}.get(path.suffix.lower())
        if not mime:
            raise ValueError(f'Unsupported CSS asset format: {asset}')
        return 'url("data:'+mime+';base64,'+base64.b64encode(path.read_bytes()).decode('ascii')+'")'
    css=re.sub(r'''url\(\s*(["']?)([^\s)"']+)\1\s*\)''',css_asset,css,flags=re.I)
    app=re.sub(r'</script',r'<\\/script',(ROOT/'app.js').read_text(encoding='utf-8'),flags=re.I)
    translator_tag='<script src="assets/translation/client.js" defer></script>'
    required=['<link rel="stylesheet" href="style.css">','<script src="app.js" defer></script>',translator_tag,'</body>']
    if any(html.count(tag)!=1 for tag in required):
        raise ValueError('index.html entry tags changed; update the preview builder before exporting.')
    html=html.replace('<link rel="stylesheet" href="style.css">','<style>'+css+'</style>').replace('<script src="app.js" defer></script>','').replace(translator_tag,'')
    translation_root=ROOT/'assets/translation'
    translation_files=['pako_inflate.min.js','worker.js','bergamot-wrapper.js','bergamot-glue.js','language-detector.js','engine.wasm.gz',
        'en-tr/model.entr.intgemm.alphas.bin.gz','en-tr/lex.50.50.entr.s2t.bin.gz','en-tr/vocab.entr.spm.gz',
        'tr-en/model.tren.intgemm.alphas.bin.gz','tr-en/lex.50.50.tren.s2t.bin.gz','tr-en/vocab.tren.spm.gz']
    embedded=[]
    for name in translation_files:
        file=translation_root/name
        if not file.is_file():
            raise ValueError(f'Missing local translation asset: {name}')
        identity='aic-translation-'+re.sub(r'[^a-z0-9]','-',name,flags=re.I)
        content=re.sub(r'</script',r'<\\/script',file.read_text(encoding='utf-8'),flags=re.I) if name.endswith('.js') else base64.b64encode(file.read_bytes()).decode('ascii')
        embedded.append('<script type="application/octet-stream" id="'+identity+'">'+content+'</script>')
    # The standalone file is also a software/model distribution. Keep the
    # complete notices and source locations inside it, without adding UI.
    for name in ['LICENSE-PAKO.txt','LICENSE-MPL-2.0.txt','LICENSE-TINYLD.txt','README.md','MODEL_MANIFEST.json']:
        file=translation_root/name
        if not file.is_file():
            raise ValueError(f'Missing translation notice: {name}')
        identity='aic-translation-notice-'+re.sub(r'[^a-z0-9]','-',name,flags=re.I)
        notice=re.sub(r'</script',r'<\\/script',file.read_text(encoding='utf-8'),flags=re.I)
        embedded.append('<script type="text/plain" id="'+identity+'">'+notice+'</script>')
    for folder in ['assets/lisanslar', 'assets/fonts', 'veri_kaynaklari/logo_lisanslari', 'veri_kaynaklari']:
        for path in sorted((ROOT/folder).glob('*')):
            if path.suffix.lower() in ('.txt', '.md'):
                notice=path.name+'\n'+path.read_text(encoding='utf-8-sig')
                embedded.append('<script type="text/plain">'+notice.replace('</script','<\\/script')+'</script>')
    translator=re.sub(r'</script',r'<\\/script',(translation_root/'client.js').read_text(encoding='utf-8'),flags=re.I)
    payload='<script>window.AI_COMPASS_PREVIEW=true;window.AI_COMPASS_DATA='+js(tools)+';window.AI_COMPASS_STATS='+js(stats)+';window.AI_COMPASS_COMMENT_POLICY='+js(policy)+';</script>'+''.join(embedded)+'<script>'+translator+'</script><script>'+app+'</script>'
    html=html.replace('</body>',payload+'</body>')
    temporary=ROOT/'ONIZLEME.html.tmp'
    temporary.write_text(html,encoding='utf-8')
    temporary.replace(ROOT/'ONIZLEME.html')
if __name__=='__main__':
    build(); print('ONIZLEME.html hazır')
