"""Rebuild the local demo from the production files, without modifying public/."""
from pathlib import Path
import base64,json
root=Path(__file__).resolve().parent
src=root/'public'
html=(src/'index.html').read_text(encoding='utf8')
app=(src/'app.js').read_text(encoding='utf8')
photos={p.stem:json.loads(p.read_text()) for p in sorted((src/'media').glob('event_*.json'))}
pieces=[base64.b64encode((src/'media'/f'm{i}.bin').read_bytes()).decode() for i in range(8)]
atlas={'assets/'+p.name:json.loads(p.read_text()) for p in sorted((src/'assets').glob('*.json'))}
assert len(photos)==40 and "read('media/m'+i+'.bin')" in app
data=json.dumps([photos,pieces,atlas],separators=(',',':')).replace('<',r'\u003c')
hook='async function read(url){'
assert app.count(hook)==1
app=app.replace(hook,hook+"""
 if(atlases[url])return {json:async()=>atlases[url]}
 const part=/^media[/]m([0-7])[.]bin$/.exec(url)
 if(part)return {arrayBuffer:async()=>Uint8Array.from(atob(pieces[Number(part[1])]),c=>c.charCodeAt(0)).buffer}
""")
tag='<script src="app.js"></script>'
assert html.count(tag)==1
folder=root/'offline'
folder.mkdir(exist_ok=True)
scripts='<script>const offlineParts=[];</script>'
for i,start in enumerate(range(0,len(data),5500000)):
    part=folder/f'part{i}.js'
    part.write_text('offlineParts.push('+json.dumps(data[start:start+5500000])+');', encoding='utf8')
    scripts+=f'<script src="../offline/{part.name}"></script>'
html=html.replace('<html lang=en>','<html lang=en><base href="./public/">',1).replace(tag,scripts+"<script>const [photos,pieces,atlases]=JSON.parse(offlineParts.join(''));offlineParts.length=0;"+app+'</script>')
(root/'START.html').write_text(html,encoding='utf8')
