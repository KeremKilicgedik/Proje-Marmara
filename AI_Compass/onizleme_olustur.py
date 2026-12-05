"""Embed all source files and local icons in a standalone HTML preview. Standard library only."""
import base64, json, mimetypes
from pathlib import Path
ROOT=Path(__file__).resolve().parent

def build():
    tools=json.loads((ROOT/'data.json').read_text(encoding='utf-8-sig'))
    stats=json.loads((ROOT/'statistics.json').read_text(encoding='utf-8-sig'))
    for tool in tools:
        if tool.get('logo') and tool['logo'].startswith('assets/logos/'):
            p=ROOT/tool['logo']
            if p.is_file():
                mime=mimetypes.guess_type(p.name)[0] or 'application/octet-stream'
                tool['logo']='data:'+mime+';base64,'+base64.b64encode(p.read_bytes()).decode('ascii')
    def js(v):
        return json.dumps(v,ensure_ascii=False).replace('<','\\u003c').replace('\u2028','\\u2028').replace('\u2029','\\u2029')
    html=(ROOT/'index.html').read_text(encoding='utf-8')
    css=(ROOT/'style.css').read_text(encoding='utf-8')
    app=(ROOT/'app.js').read_text(encoding='utf-8').replace('</script','<\\/script')
    html=html.replace('<link rel="stylesheet" href="style.css">','<style>'+css+'</style>').replace('<script src="app.js" defer></script>','')
    payload='<script>window.AI_COMPASS_PREVIEW=true;window.AI_COMPASS_DATA='+js(tools)+';window.AI_COMPASS_STATS='+js(stats)+';</script><script>'+app+'</script>'
    html=html.replace('</body>',payload+'</body>')
    (ROOT/'ONIZLEME.html').write_text(html,encoding='utf-8')
if __name__=='__main__':
    build(); print('ONIZLEME.html hazır')
