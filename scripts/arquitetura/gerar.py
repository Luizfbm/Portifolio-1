#!/usr/bin/env python3
"""Desenha as arquiteturas de projetos.py em SVG, nos dois idiomas e em dois formatos (largo e de celular).

    python3 -m venv /tmp/arq && /tmp/arq/bin/pip install fonttools brotli
    /tmp/arq/bin/python scripts/arquitetura/gerar.py

Sai em public/assets/arquitetura/<slug>[-en][-celular].svg, com as medidas em src/data/arquitetura.json. As fontes do site vão dentro de cada arquivo, só com as
letras usadas, porque um SVG aberto por <img> não enxerga as fontes da página.
"""
import base64
import io
import json
import re
from concurrent.futures import ProcessPoolExecutor
from html import escape
from pathlib import Path

from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

from projetos import PROJETOS

AQUI = Path(__file__).parent
RAIZ = AQUI.parent.parent
SAIDA = RAIZ / 'public/assets/arquitetura'
MEDIDAS_JSON = RAIZ / 'src/data/arquitetura.json'
ICONES = json.loads((AQUI / 'icones.json').read_text())
MODULOS = RAIZ / 'node_modules'

FUNDO, CARTAO, PLACA = '#0d0e10', '#17191d', '#22262b'
TINTA, APAGADA, FRACA = '#ecebe6', '#a9aeb2', '#80868b'
OURO, AZUL = '#f3c263', '#5b8bd6'


def fonte(caminho, peso=None):
    f = TTFont(MODULOS / caminho)
    f.flavor = None
    if peso:
        f = instancer.instantiateVariableFont(f, {'wght': peso})
    return f


FONTES = {
    'forte': fonte('@fontsource-variable/instrument-sans/files/instrument-sans-latin-wght-normal.woff2', 600),
    'texto': fonte('@fontsource-variable/instrument-sans/files/instrument-sans-latin-wght-normal.woff2', 440),
    'pixel': fonte('@fontsource/departure-mono/files/departure-mono-latin-400-normal.woff2'),
}
MEDIDAS = {k: (f.getBestCmap(), f['hmtx'], f['head'].unitsPerEm) for k, f in FONTES.items()}


def largura(txt, qual, corpo):
    cmap, hmtx, em = MEDIDAS[qual]
    return sum(hmtx[cmap[ord(c)]][0] for c in txt) * corpo / em


def quebra(txt, qual, corpo, cabe):
    linhas = ['']
    for p in txt.split(' '):
        t = (linhas[-1] + ' ' + p).strip()
        if linhas[-1] and largura(t, qual, corpo) > cabe:
            linhas.append(p)
        else:
            linhas[-1] = t
    # evita uma palavra curta sozinha na última linha
    if len(linhas) > 1:
        a, b = linhas[-2].rsplit(' ', 1) if ' ' in linhas[-2] else (None, None)
        if a and largura(linhas[-1], qual, corpo) < cabe * 0.3 and largura(f'{b} {linhas[-1]}', qual, corpo) <= cabe:
            linhas[-2:] = [a, f'{b} {linhas[-1]}']
    for l in linhas:
        if largura(l, qual, corpo) > cabe + 0.5:
            raise SystemExit(f'não cabe: {l!r} em {cabe:.0f}px')
    return linhas


def embute(qual, letras):
    b = io.BytesIO()
    FONTES[qual].save(b)
    b.seek(0)
    f = TTFont(b)
    o = subset.Options(flavor='woff2', layout_features=['kern', 'liga'], hinting=False, desubroutinize=True)
    s = subset.Subsetter(o)
    s.populate(text=''.join(sorted(letras)))
    s.subset(f)
    f.flavor = 'woff2'
    d = io.BytesIO()
    f.save(d)
    return base64.b64encode(d.getvalue()).decode()


LARGO = dict(W=1000, m=16, pad=22, gap=56, zona=58, topo=30, base=22, linha=46, t=17.5, tl=21, s=14, sl=18, rot=13.5, zn=14, selo=12, trilho=34, r=12)
CELULAR = dict(W=372, m=3, pad=7, gap=20, zona=46, topo=22, base=12, linha=40, t=12.4, tl=14.6, s=11, sl=13.6, rot=10.6, zn=11, selo=8.6, trilho=16, r=8)


class Desenho:
    def __init__(self, slug, idioma, celular):
        self.p, self.i, self.cel, self.k = PROJETOS[slug], idioma, celular, CELULAR if celular else LARGO
        self.letras = {k: set() for k in FONTES}
        self.fundo, self.linhas, self.frente, self.usados = [], [], [], {}
        self.nos, self.zonas, self.trilhas = {}, [], []

    def txt(self, x, y, s, qual, corpo, cor, ancora='start', extra=''):
        self.letras[qual].update(s)
        fam, peso = {'forte': ('IS', 600), 'texto': ('IS', 440), 'pixel': ('DM', 400)}[qual]
        a = '' if ancora == 'start' else f' text-anchor="{ancora}"'
        return f'<text x="{x:.1f}" y="{y:.1f}" font-family="{fam}" font-weight="{peso}" font-size="{corpo}" fill="{cor}"{a}{extra}>{escape(s)}</text>'

    def icone(self, nome, x, y, lado):
        """Cada desenho entra uma vez; os ids internos ganham o nome dele para não colidir com os dos outros."""
        d = ICONES[nome]
        if nome not in self.usados:
            corpo = re.sub(r'id="([^"]+)"', lambda m: f'id="{nome}-{m[1]}"', d['corpo'])
            corpo = re.sub(r'url\(#([^)]+)\)', lambda m: f'url(#{nome}-{m[1]})', corpo)
            corpo = re.sub(r'href="#([^"]+)"', lambda m: f'href="#{nome}-{m[1]}"', corpo)
            self.usados[nome] = f'<symbol id="i-{nome}" viewBox="0 0 {d["w"]} {d["h"]}">{corpo}</symbol>'
        return f'<use href="#i-{nome}" x="{x:.1f}" y="{y:.1f}" width="{lado}" height="{lado}" fill="{TINTA}" color="{TINTA}"/>'

    def coloca(self):
        k = self.k
        self.dir = k['W'] - k['m'] - (k['trilho'] if self.p.get('trilho') else 0)
        dentro = self.dir - k['m'] - 2 * k['pad']
        self.w = (dentro - 2 * k['gap']) / 3
        self.passo = self.w + k['gap']
        y = k['m'] + k['topo'] / 2
        for nome, linhas in self.p['zonas']:
            z = dict(y=y, nome=(nome[2] if self.cel and len(nome) > 2 else nome)[self.i])
            y += k['topo']
            for j, linha in enumerate(linhas):
                if j:
                    y += k['linha']
                alt = 0
                for n in linha:
                    n = dict(n, x=k['m'] + k['pad'] + n['col'] * self.passo, w=self.w + (n['larg'] - 1) * self.passo)
                    lado_a_lado = not self.cel or n['larg'] > 1
                    n['lado'] = lado_a_lado
                    placa = 50 if not self.cel else 36
                    cabe = n['w'] - (placa + (42 if not self.cel else 28) if lado_a_lado else 7)
                    # no celular o cartão é estreito: nome comprido encolhe um pouco em vez de partir no meio
                    maior = max(largura(p, 'forte', k['t']) for p in n['t'][self.i].split(' '))
                    n['ct'] = round(k['t'] * min(1, max(.84, cabe / maior)), 2)
                    n['tt'] = quebra(n['t'][self.i], 'forte', n['ct'], cabe)
                    n['ss'] = quebra(n['s'][self.i], 'texto', k['s'], cabe)
                    texto = len(n['tt']) * k['tl'] + 2 + len(n['ss']) * k['sl']
                    n['texto'] = texto
                    alt = max(alt, max(texto, placa) + (28 if not self.cel else 20) if lado_a_lado else 9 + placa + 6 + texto + 9)
                    n['placa'] = placa
                    n['y'] = y
                    self.nos[n['id']] = n
                for n in linha:
                    self.nos[n['id']]['h'] = alt
                y += alt
            y += k['base']
            z['h'] = y - z['y']
            self.zonas.append(z)
            y += k['zona']
        self.H = y - k['zona'] + k['m']

    def cartoes(self):
        k = self.k
        for z in self.zonas:
            w = self.dir - k['m']
            self.fundo.append(f'<rect x="{k["m"]}" y="{z["y"]:.1f}" width="{w:.1f}" height="{z["h"]:.1f}" rx="{16 if not self.cel else 11}" fill="#ecebe6" fill-opacity=".028" stroke="#ecebe6" stroke-opacity=".13"/>')
        for n in self.nos.values():
            x, y, w, h, p = n['x'], n['y'], n['w'], n['h'], n['placa']
            s = [f'<rect x="{x:.1f}" y="{y:.1f}" width="{w:.1f}" height="{h:.1f}" rx="{10 if not self.cel else 8}" fill="{CARTAO}" stroke="#ecebe6" stroke-opacity=".2"/>']
            if n['lado']:
                px, py = x + (14 if not self.cel else 10), y + (h - p) / 2
                tx, ty, anc = px + p + (14 if not self.cel else 10), y + (h - n['texto']) / 2, 'start'
            else:
                px, py = x + (w - p) / 2, y + 9
                tx, ty, anc = x + w / 2, py + p + 6, 'middle'
            i = p * 0.6
            s.append(f'<rect x="{px:.1f}" y="{py:.1f}" width="{p}" height="{p}" rx="{p * .22:.1f}" fill="{PLACA}"/>' + self.icone(n['ic'][0], px + (p - i) / 2, py + (p - i) / 2, i))
            if len(n['ic']) > 1:
                m = p * 0.46
                mx, my = px + p - m * 0.62, py + p - m * 0.62
                s.append(f'<rect x="{mx:.1f}" y="{my:.1f}" width="{m:.1f}" height="{m:.1f}" rx="{m * .28:.1f}" fill="{CARTAO}" stroke="#ecebe6" stroke-opacity=".28"/>' + self.icone(n['ic'][1], mx + m * .17, my + m * .17, round(m * .66, 1)))
            for l in n['tt']:
                ty += k['tl']
                s.append(self.txt(tx, ty - k['tl'] * .24, l, 'forte', n['ct'], TINTA, anc))
            ty += 2
            for l in n['ss']:
                ty += k['sl']
                s.append(self.txt(tx, ty - k['sl'] * .24, l, 'texto', k['s'], APAGADA, anc))
            self.fundo.append(''.join(s))

    def rotulos(self):
        """Nome da zona na borda de cima, sempre num trecho por onde nenhuma seta passa."""
        k = self.k
        q, perto, x0 = (8, 9, k['m'] + 22) if not self.cel else (6, 6, k['m'] + 10)
        folga = 20 if not self.cel else 11
        vagas = []
        for z in self.zonas:
            z['lw'] = q + perto + largura(z['nome'].upper(), 'pixel', k['zn'])
            corta = [a[0] for pts in self.trilhas for a, b in zip(pts, pts[1:]) if a[0] == b[0] and min(a[1], b[1]) < z['y'] < max(a[1], b[1])]
            tenta = sorted({x0, *(c + folga for c in corta)})
            livre = lambda x, lw=z['lw'], corta=corta: x + lw < self.dir - 12 and not any(x - folga + .5 < c < x + lw + folga * .7 for c in corta)
            vagas.append((livre, [x for x in tenta if livre(x)]))
        comum = [x for x in sorted({x for _, v in vagas for x in v}) if all(l(x) for l, _ in vagas)]
        for z, (_, v) in zip(self.zonas, vagas):
            if not v:
                raise SystemExit(f'sem vaga para {z["nome"]!r}')
            x = (comum or v)[0]
            self.frente.append(f'<rect x="{x - 9:.1f}" y="{z["y"] - 4:.1f}" width="{z["lw"] + 18:.1f}" height="8" fill="{FUNDO}"/><rect x="{x:.1f}" y="{z["y"] - q / 2:.1f}" width="{q}" height="{q}" fill="{AZUL}"/>')
            self.frente.append(self.txt(x + q + perto, z['y'] + k['zn'] * 0.33, z['nome'].upper(), 'pixel', k['zn'], TINTA))

    def caminho(self, pts):
        """Linha com cantos arredondados."""
        r0 = 10 if not self.cel else 7
        d = f'M{pts[0][0]:.1f} {pts[0][1]:.1f}'
        for a, b, c in zip(pts, pts[1:], pts[2:]):
            la, lc = abs(a[0] - b[0]) + abs(a[1] - b[1]), abs(c[0] - b[0]) + abs(c[1] - b[1])
            r = min(r0, la / 2, lc / 2)
            u = ((a[0] - b[0]) / la * r, (a[1] - b[1]) / la * r)
            v = ((c[0] - b[0]) / lc * r, (c[1] - b[1]) / lc * r)
            d += f'L{b[0] + u[0]:.1f} {b[1] + u[1]:.1f}Q{b[0]:.1f} {b[1]:.1f} {b[0] + v[0]:.1f} {b[1] + v[1]:.1f}'
        return d + f'L{pts[-1][0]:.1f} {pts[-1][1]:.1f}'

    def ponta(self, a, b, cor):
        t = 8 if not self.cel else 5.6
        dx, dy = (b[0] > a[0]) - (b[0] < a[0]), (b[1] > a[1]) - (b[1] < a[1])
        q = [(b[0], b[1]), (b[0] - dx * t - dy * t * .62, b[1] - dy * t - dx * t * .62), (b[0] - dx * t + dy * t * .62, b[1] - dy * t + dx * t * .62)]
        return '<path d="M' + 'L'.join(f'{x:.1f} {y:.1f}' for x, y in q) + f'Z" fill="{cor}"/>'

    def risca(self, pts, n, fundo):
        self.trilhas.append(pts)
        cor = OURO if n else FRACA
        t = 8 if not self.cel else 5.6
        a, b = pts[-2], pts[-1]
        dx, dy = (b[0] > a[0]) - (b[0] < a[0]), (b[1] > a[1]) - (b[1] < a[1])
        d = self.caminho([*pts[:-1], (b[0] - dx * t * .8, b[1] - dy * t * .8)])
        e = (2.2 if n else 1.6) * (1 if not self.cel else .8)
        tr = ' stroke-dasharray="5 5"' if fundo else ''
        self.linhas.append(f'<path d="{d}" fill="none" stroke="{cor}" stroke-width="{e:.2f}"{tr}/>' + self.ponta(a, b, cor))

    def setas(self):
        k = self.k
        zona_de = {n['id']: zi for zi, (_, ls) in enumerate(self.p['zonas']) for l in ls for n in l}
        for s in self.p['setas']:
            a, b = self.nos[s['de']], self.nos[s['para']]
            if a['y'] == b['y']:
                y = a['y'] + a['h'] / 2
                pts = [(a['x'] + a['w'], y), (b['x'], y)] if a['x'] < b['x'] else [(a['x'], y), (b['x'] + b['w'], y)]
                meio = ((pts[0][0] + pts[1][0]) / 2, y)
                selo, rot = meio, None
                if self.cel:
                    selo = (meio[0], y - 14)
            else:
                xa, xb = a['x'] + a['w'] / 2 + s['sai'] * self.passo, b['x'] + b['w'] / 2 + s['chega'] * self.passo
                desce = a['y'] < b['y']
                ya, yb = (a['y'] + a['h'], b['y']) if desce else (a['y'], b['y'] + b['h'])
                if abs(xa - xb) < 1:
                    pts = [(xa, ya), (xa, yb)]
                else:
                    # a dobra fica no vão logo acima do destino, para não cruzar cartões
                    vao = yb - k['topo'] - k['zona'] * .34 if desce else yb + k['base'] + k['zona'] * .34
                    pts = [(xa, ya), (xa, vao), (xb, vao), (xb, yb)]
                # o selo mora no vão entre as zonas, perto da saída, longe do nome da zona de baixo
                if zona_de[s['de']] != zona_de[s['para']]:
                    cima = self.zonas[min(zona_de[s['de']], zona_de[s['para']]) if abs(zona_de[s['de']] - zona_de[s['para']]) == 1 else zona_de[s['de']]]
                    ys = cima['y'] + cima['h'] + k['zona'] * (.36 if not self.cel else .33)
                else:
                    ys = (ya + yb) / 2
                selo = (xa if desce else xb, ys) if len(pts) == 2 else (xa, min(ys, vao) if desce else ys)
                if len(pts) == 4:
                    selo = ((xa + xb) / 2, vao)
                rot = (selo[0] + (k['selo'] + 8 if s['n'] else 10), selo[1] + k['rot'] * .34)
            self.risca(pts, s['n'], s['fundo'])
            if s['n']:
                self.frente.append(f'<circle cx="{selo[0]:.1f}" cy="{selo[1]:.1f}" r="{k["selo"]}" fill="{OURO}"/>' + self.txt(selo[0] + .4, selo[1] + k['selo'] * .42, str(s['n']), 'pixel', round(k['selo'] * 1.25, 1), '#15130c', 'middle'))
            if s['r'] and rot and not self.cel:
                self.frente.append(self.txt(rot[0], rot[1], s['r'][self.i], 'texto', k['rot'], '#d3d4d0', extra=f' stroke="{FUNDO}" stroke-width="5" stroke-linejoin="round" paint-order="stroke"'))
        if t := self.p.get('trilho'):
            a, b = self.zonas[t[0]], self.zonas[t[1]]
            x = self.dir + k['trilho'] * .62
            ya, yb = a['y'] + a['h'] / 2, b['y'] + b['h'] / 2
            self.risca([(self.dir, ya), (x, ya), (x, yb), (self.dir, yb)], 0, True)
            if not self.cel:
                m = (ya + yb) / 2
                self.frente.append(self.txt(0, 0, t[2][self.i], 'texto', k['rot'], '#d3d4d0', 'middle', f' transform="translate({x - 4.5:.1f} {m:.1f}) rotate(90)" stroke="{FUNDO}" stroke-width="9" stroke-linejoin="round" paint-order="stroke"'))

    def legenda(self):
        k = self.k
        itens = [(('caminho principal, na ordem dos números', 'main path, in number order'), OURO, ''), (('outras conversas', 'other calls'), FRACA, '')]
        if any(s['fundo'] for s in self.p['setas']) or self.p.get('trilho'):
            itens.append((('em segundo plano', 'in the background'), FRACA, ' stroke-dasharray="5 5"'))
        x, y = k['m'] + (4 if not self.cel else 6), self.H + (16 if not self.cel else 14)
        c = 13 if not self.cel else 10.8
        for (nome, cor, tr) in itens:
            w = 26 if not self.cel else 18
            tw = largura(nome[self.i], 'texto', c)
            if x + w + 8 + tw > k['W'] - 4:
                x, y = k['m'] + 6, y + 17
            self.frente.append(f'<path d="M{x} {y - c * .3:.1f}h{w}" stroke="{cor}" stroke-width="2"{tr}/>' + self.txt(x + w + 8, y, nome[self.i], 'texto', c, APAGADA))
            x += w + 8 + tw + (26 if not self.cel else 16)
        self.H = y + (12 if not self.cel else 9)

    def svg(self, titulo):
        self.coloca(); self.cartoes(); self.setas(); self.rotulos(); self.legenda()
        W, H = self.k['W'], round(self.H)
        isf = self.letras['forte'], self.letras['texto']
        css = ''.join(f"@font-face{{font-family:{f};font-weight:{p};src:url(data:font/woff2;base64,{embute(q, l)}) format('woff2')}}" for f, p, q, l in [('IS', 600, 'forte', isf[0]), ('IS', 440, 'texto', isf[1]), ('DM', 400, 'pixel', self.letras['pixel'])])
        return (f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}" role="img"><title>{escape(titulo)}</title><style>{css}</style>'
                f'<defs>{"".join(self.usados.values())}</defs><rect width="{W}" height="{H}" fill="{FUNDO}"/>{"".join(self.fundo)}{"".join(self.linhas)}{"".join(self.frente)}</svg>\n')


def um(tarefa):
    slug, i, sufixo, celular = tarefa
    nome = f'{slug}{sufixo}{"-celular" if celular else ""}.svg'
    d = Desenho(slug, i, celular)
    (SAIDA / nome).write_text(d.svg(('Arquitetura: ' if i == 0 else 'Architecture: ') + slug))
    return nome, d.k['W'], round(d.H), (SAIDA / nome).stat().st_size


def main():
    SAIDA.mkdir(parents=True, exist_ok=True)
    tarefas = [(slug, i, sufixo, c) for slug in PROJETOS for i, sufixo in enumerate(['', '-en']) for c in (False, True)]
    with ProcessPoolExecutor(4) as p:
        feitos = list(p.map(um, tarefas))
    # o site reserva o espaço de cada desenho com estas medidas
    MEDIDAS_JSON.write_text(json.dumps({nome: [w, h] for nome, w, h, _ in feitos}, indent=2) + '\n')
    for nome, w, h, peso in feitos:
        print(f'{nome:44} {w}x{h} {peso // 1024} KB')


if __name__ == '__main__':
    main()
