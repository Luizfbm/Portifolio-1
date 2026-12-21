import relevoUrl from './relevo.webp';

const retratoUrl = '/assets/luiz-portrait.png?v=4';

/** Posição da lâmpada em volta do rosto (x direita, y cima, z para a câmera) e quanto ela ilumina. */
export type Luz = { x: number; y: number; z: number; forca: number; ambiente: number };

const VERT = `attribute vec2 p;varying vec2 u;void main(){u=p*.5+.5;gl_Position=vec4(p,0.,1.);}`;

/**
 * A foto não muda: o relevo (profundidade estimada da própria foto) só diz para
 * onde cada ponto aponta, e a lâmpada clareia ou escurece aquele ponto.
 */
const FRAG = `precision highp float;varying vec2 u;uniform sampler2D foto,relevo;uniform vec3 l;uniform vec2 f;
void main(){
  vec4 c=texture2D(foto,u);
  vec3 r=texture2D(relevo,u).rgb;
  vec2 n=r.xy*2.-1.;
  vec3 N=normalize(vec3(n,sqrt(max(0.,1.-dot(n,n)))));
  vec3 L=normalize(l-vec3((u-vec2(.5,.62))*1.1,r.z*.35));
  float d=pow(clamp((dot(N,L)+.2)/1.2,0.,1.),1.45);
  float g=dot(c.rgb,vec3(.299,.587,.114));
  float v=g*(f.y+f.x*d);
  v=v/(1.+.32*v)*1.12;
  gl_FragColor=vec4(vec3(clamp(v,0.,1.))*c.a,c.a);
}`;

type Motor = (luz: Luz, tamanho: number) => HTMLCanvasElement;

function imagem(src: string): Promise<HTMLImageElement> {
  return new Promise((ok, erro) => {
    const img = new Image();
    img.onload = () => ok(img);
    img.onerror = erro;
    img.src = src;
  });
}

async function criarMotor(): Promise<Motor | null> {
  const tela = document.createElement('canvas');
  tela.width = tela.height = 1400;
  const gl = tela.getContext('webgl', { premultipliedAlpha: true, antialias: false });
  if (!gl) return null;
  const [foto, relevo] = await Promise.all([imagem(retratoUrl), imagem(relevoUrl)]);

  const prog = gl.createProgram();
  for (const [tipo, fonte] of [
    [gl.VERTEX_SHADER, VERT],
    [gl.FRAGMENT_SHADER, FRAG]
  ] as const) {
    const s = gl.createShader(tipo);
    if (!s) return null;
    gl.shaderSource(s, fonte);
    gl.compileShader(s);
    gl.attachShader(prog, s);
  }
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const p = gl.getAttribLocation(prog, 'p');
  gl.enableVertexAttribArray(p);
  gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  [foto, relevo].forEach((img, i) => {
    gl.activeTexture(gl.TEXTURE0 + i);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    for (const lado of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, lado, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.uniform1i(gl.getUniformLocation(prog, i ? 'relevo' : 'foto'), i);
  });
  const l = gl.getUniformLocation(prog, 'l');
  const f = gl.getUniformLocation(prog, 'f');

  return (luz, tamanho) => {
    gl.viewport(0, 1400 - tamanho, tamanho, tamanho);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform3f(l, luz.x, luz.y, luz.z);
    gl.uniform2f(f, luz.forca, luz.ambiente);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    return tela;
  };
}

let motor: Promise<Motor | null> | null = null;

/** Um contexto WebGL só para a página toda; cada retrato recebe uma cópia 2D. */
export function pegarMotor(): Promise<Motor | null> {
  motor ??= criarMotor().catch(() => null);
  return motor;
}

export const RETRATO = retratoUrl;
