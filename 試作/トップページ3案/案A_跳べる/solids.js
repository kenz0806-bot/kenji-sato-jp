// 立体の字・数字・塊。光の向きは1つ（左上の手前）に決めてある
import * as THREE from './three.module.min.js';
import { GLYPHS } from './glyphs.js';

export const LIGHT = new THREE.Vector3(-.26, .44, .86).normalize();
export const FONT = '"Zen Kaku Gothic New","Hiragino Sans","Yu Gothic UI",sans-serif';
const color = c => new THREE.Color(c), VERT = `varying vec3 vN,vP,vL;varying float vZ;
void main(){vec4 w=modelMatrix*vec4(position,1.);vN=mat3(modelMatrix)*normal;vL=normal;vP=w.xyz;vec4 v=viewMatrix*w;vZ=-v.z;gl_Position=projectionMatrix*v;}`;

/* ───────── 字と数字の材質：明るい面・中間・陰の3色で塗り分ける ───────── */
export function solid(lit, mid, dark, rim = '#6ea8f0') {
  return new THREE.ShaderMaterial({
    uniforms: { uL: { value: LIGHT }, uLit: { value: color(lit) }, uMid: { value: color(mid) }, uDark: { value: color(dark) }, uRim: { value: color(rim) }, uFog: { value: color('#1c62c0') } },
    vertexShader: VERT,
    fragmentShader: `uniform vec3 uL,uLit,uMid,uDark,uRim,uFog;varying vec3 vN,vP,vL;varying float vZ;
void main(){
  vec3 n=normalize(vN);float d=dot(n,uL);
  vec3 c=mix(uDark,uMid,smoothstep(-.5,.34,d));c=mix(c,uLit,smoothstep(.4,.82,d));
  c+=uRim*pow(1.-max(dot(n,normalize(cameraPosition-vP)),0.),4.)*.35;       // 縁の照り返し
  gl_FragColor=vec4(mix(c,uFog,smoothstep(30.,80.,vZ)*.55),1.);}`
  });
}

// 角度の浅い所だけ法線をならす（丸い字は丸く、角は立てる）
function crease(g, cos) {
  const p = g.attributes.position, n = g.attributes.normal, map = new Map();
  const key = i => `${Math.round(p.getX(i) * 2e3)},${Math.round(p.getY(i) * 2e3)},${Math.round(p.getZ(i) * 2e3)}`;
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), face = [];
  for (let i = 0; i < p.count; i += 3) {
    a.fromBufferAttribute(p, i); b.fromBufferAttribute(p, i + 1); c.fromBufferAttribute(p, i + 2);
    const w = c.clone().sub(b).cross(a.clone().sub(b)), u = w.clone().normalize();
    for (let k = 0; k < 3; k++) { face.push([w, u]); const q = key(i + k); (map.get(q) || map.set(q, []).get(q)).push(i + k); }
  }
  for (let i = 0; i < p.count; i++) {
    const s = new THREE.Vector3(); for (const j of map.get(key(i))) if (face[i][1].dot(face[j][1]) > cos) s.add(face[j][0]);
    s.normalize(); n.setXYZ(i, s.x, s.y, s.z);
  }
  return g;
}

/* ───────── 字形データから、立体の字を作る ───────── */
export function glyphGeo(ch, size, depth, bevel = .03) {
  const { w, d } = GLYPHS[ch], k = size / 1000, t = d.split(' '), path = new THREE.ShapePath();
  const x = v => (v - w / 2) * k, y = v => (v - 380) * k;
  for (let i = 0; i < t.length;) {
    const c = t[i];
    if (c === 'Z') { i++; continue; }
    if (c[0] === 'M') { path.moveTo(x(+c.slice(1)), y(+t[i + 1])); i += 2; }
    else if (c[0] === 'L') { path.lineTo(x(+c.slice(1)), y(+t[i + 1])); i += 2; }
    else { path.quadraticCurveTo(x(+c.slice(1)), y(+t[i + 1]), x(+t[i + 2]), y(+t[i + 3])); i += 4; }
  }
  const g = new THREE.ExtrudeGeometry(path.toShapes(), { depth: depth - bevel * 2, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel * .8, bevelOffset: -bevel * .8, bevelSegments: 2, curveSegments: size > 3 ? 14 : 8 });
  g.translate(0, 0, -depth / 2 + bevel); return crease(g, .82);
}

/* ───────── 塊：表は黒（いま）、裏は白（目指す状態）。重さが見えるよう、厚くする ───────── */
export const PW = 9.2, PH = 4.1, PD = 3;

// 正面の色は一定に、横腹は向きで塗り分け、面取りした角だけ光らせる
function blockMat(face, lit, mid, dark, edge) {
  return new THREE.ShaderMaterial({
    uniforms: { uL: { value: LIGHT }, uFace: { value: color(face) }, uLit: { value: color(lit) }, uMid: { value: color(mid) }, uDark: { value: color(dark) }, uEdge: { value: color(edge) } },
    vertexShader: VERT,
    fragmentShader: `uniform vec3 uL,uFace,uLit,uMid,uDark,uEdge;varying vec3 vN,vP,vL;varying float vZ;
void main(){
  vec3 n=normalize(vN),l=abs(normalize(vL));float d=dot(n,uL);
  vec3 side=mix(uDark,uMid,smoothstep(-.6,.05,d));side=mix(side,uLit,smoothstep(.05,.5,d));
  vec3 c=mix(side,uFace*(.93+.09*smoothstep(-.2,1.,d)),smoothstep(.9,.99,l.z));
  float bevel=1.-smoothstep(.93,.995,max(l.x,max(l.y,l.z)));
  c=mix(c,uEdge,bevel*smoothstep(-.1,.7,d)*.9);gl_FragColor=vec4(c,1.);}`
  });
}
function halfGeo(z) {
  const e = .07, r = .05, a = PW / 2, b = PH / 2, s = new THREE.Shape();
  s.moveTo(-a + r, -b); s.lineTo(a - r, -b); s.lineTo(a, -b + r); s.lineTo(a, b - r); s.lineTo(a - r, b); s.lineTo(-a + r, b); s.lineTo(-a, b - r); s.lineTo(-a, -b + r); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: PD / 2 - e * 2, bevelEnabled: true, bevelThickness: e, bevelSize: e, bevelOffset: -e, bevelSegments: 1 });
  g.translate(0, 0, z + e); return g;
}
// 面の文字は、大きな画像に組んでから貼る
export function faceTexture(label, lines, ink) {
  const S = 208, c = document.createElement('canvas'), g = c.getContext('2d'); c.width = PW * S; c.height = PH * S;
  g.fillStyle = ink; g.textBaseline = 'alphabetic';
  let f = 176; g.font = `900 ${f}px ${FONT}`;
  f = Math.min(f, f * (c.width - 190) / Math.max(...lines.map(s => g.measureText(s).width))); g.font = `900 ${f}px ${FONT}`;
  const lh = f * 1.27, top = (c.height - lh * lines.length) / 2 + f * .9 + (label ? 46 : 0);
  lines.forEach((s, i) => g.fillText(s, 100, top + lh * i));
  if (label) { g.font = `700 74px ${FONT}`; const k = Math.min(1, (c.width - 200) / g.measureText(label).width); g.font = `700 ${74 * k}px ${FONT}`; g.fillText(label, 104, 152); }
  const t = new THREE.CanvasTexture(c); t.anisotropy = 8; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.userData = { ink }; return t;
}
let black, white, front, back, sheet;
export function block(a, b, flip) {
  black ||= blockMat('#0d121e', '#4a5a80', '#2a3552', '#0b101c', '#8fa6d6');
  white ||= blockMat('#ffffff', '#e6f0fd', '#a9c5ee', '#5d8bd0', '#ffffff');
  front ||= halfGeo(0); back ||= halfGeo(-PD / 2); sheet ||= new THREE.PlaneGeometry(PW, PH);
  const o = new THREE.Group(), text = (t, z) => {
    const m = new THREE.Mesh(sheet, new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, uniforms: { t: { value: t }, uC: { value: color(t.userData.ink) } },
      vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position.z-=.0006*gl_Position.w;}',
      fragmentShader: 'uniform sampler2D t;uniform vec3 uC;varying vec2 u;void main(){float a=texture2D(t,u).a;if(a<.01)discard;gl_FragColor=vec4(uC,a);}'
    }));
    m.position.z = z; o.add(m); return m;
  };
  o.add(new THREE.Mesh(front, a.white ? white : black), new THREE.Mesh(back, white));
  const fa = text(a.t, PD / 2 + .012), fb = b && text(b.t, -PD / 2 - .012);
  if (fb) { if (flip === 'x') fb.rotation.x = Math.PI; else fb.rotation.y = Math.PI; }
  o.userData.free = () => { a.t.dispose(); b?.t.dispose(); }; return o;
}
