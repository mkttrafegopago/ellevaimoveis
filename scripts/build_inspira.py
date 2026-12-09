"""Monta inspira.html a partir do gerador da Elleva Imóveis (mesmo visual, vídeo e downloads)
com o desenho dos cards da Elleva Inspira (inspira-cards.js) e o fluxo de pares original + IA."""
import base64, re
import os
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + '/'
S = R + 'scripts/inspira/'
src = open(R + 'imoveis.html', encoding='utf-8').read()

def between(s, a, b, inclusive_b=False):
    i = s.index(a); j = s.index(b, i)
    return s[i:j + (len(b) if inclusive_b else 0)]

# cabeçalho (head) com título e fontes
head = src[:src.index('</head>')]
head = head.replace('<title>Elleva Imóveis · Gerador de Cards</title>', '<title>Elleva Inspira · Gerador de Cards</title>')
head = head.replace('family=Inter:wght@700&', 'family=Inter:wght@700&family=League+Spartan:wght@600;700;800&')
assert 'League+Spartan' in head
extra_css = '''<style>
/* Elleva Inspira: envio em pares (original + IA) */
.two{display:grid;grid-template-columns:1fr 1fr;gap:16px}@media(max-width:640px){.two{grid-template-columns:1fr}}
.drop.ia{background:#fff6e0;border-color:#e8c766}.drop.ia strong{color:#8a5a00}.drop.ia:hover{background:#ffefc7;border-color:#d4a72c}
.it.par{display:grid;grid-template-columns:auto minmax(0,1fr) auto minmax(0,1fr);gap:10px;align-items:center}
.it.par .lado{display:flex;align-items:center;gap:8px;min-width:0}
.it.par .seta{color:var(--azul);font-weight:700}
.it.par .falta{color:var(--err);font-style:italic}
@media(max-width:640px){.it.par{grid-template-columns:1fr}.it.par .seta{display:none}}
</style>
'''
head = head + extra_css + '</head>\n<body>\n'

logo = re.search(r'<header>\s*<img src="([^"]+)"', src).group(1)
body = open(S + 'inspira_body.html', encoding='utf-8').read().replace('{{LOGO}}', logo)
video_html = between(src, '<div class="flow"><h2>Fluxo 4</h2>', '<div class="reports"')
video_html = video_html.replace('Junta os stories do Fluxo 3', 'Junta os stories do Fluxo 3 (capa e miolos)')
body = body.replace('{{VIDEO_SECTIONS}}', video_html.strip())

cards_js = open(R + 'inspira-cards.js', encoding='utf-8').read()
selo = 'data:image/png;base64,' + base64.b64encode(open(R + 'assets/inspira/selo-elleva-inspira.png', 'rb').read()).decode()
main_js = open(S + 'inspira_main.js', encoding='utf-8').read().replace('{{SELO}}', selo)

# bloco do vídeo, igual ao da Elleva Imóveis, refazendo os stories da Inspira quando as fotos se mexem
video_js = between(src, '/* ---------- Fluxo 4: vídeo MP4', '</script>')
old = "const GS=storyGroups();const REDRAW=(i,m)=>{PHOTO_MOTION=m;try{return drawStory(S.data,GS[i])}finally{PHOTO_MOTION=null}};"
assert old in video_js
video_js = video_js.replace(old, "const REDRAW=(i,m)=>{window.PHOTO_MOTION=m;try{return drawStorySpec(SPECS[i])}finally{window.PHOTO_MOTION=null}};")
video_js = video_js.replace("name='stories-'+S.data.codRaw", "name='inspira-stories-'+S.data.codRaw")
# o bloco de arquivos para a nuvem da Elleva Imóveis não vem junto (a Inspira tem o seu)
i = video_js.find('/* arquivos que o botão ☁ Salvar na nuvem envia */')
if i >= 0:
    j = video_js.index('};', video_js.index('window.ARQUIVOS', i)) + 2
    video_js = video_js[:i] + video_js[j:]
assert 'Elleva Imóveis' not in video_js
assert "inspira-stories-" in video_js

scripts = re.findall(r'<script>\s*/\* ---------- (?:novo layout|downloads).*?</script>', src, flags=re.S)
assert len(scripts) == 2

out = (head + body
       + '<script>\n' + cards_js + '\n</script>\n'
       + '<script>\n' + main_js + '\n' + video_js + '</script>\n'
       + '\n'.join(scripts) + '\n</body>\n</html>\n')
open(R + 'inspira.html', 'w', encoding='utf-8').write(out)
print('ok', len(out))
