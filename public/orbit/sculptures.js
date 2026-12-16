import * as T from './lib/three.js'
import { random } from './materials.js'
import { weave, banana } from './objects.js'

// Flat faces share a material but retain their own pivots and expansion vectors.
class Forms {
  positions = []
  colors = []
  moves = []
  styles = []
  normals = []
  st = []
  face(points, col, move = [0, 0, 0], style = 0, seed = 0) {
    const [a, b, c] = points.map((v) => new T.Vector3(...v))
    const n = b.sub(a).cross(c.sub(a)).normalize()
    for (const i of points.length === 3 ? [0, 1, 2] : [0, 1, 2, 0, 2, 3]) {
      this.positions.push(...points[i])
      this.colors.push(...col)
      this.moves.push(...move)
      this.styles.push(style, seed)
      this.normals.push(n.x, n.y, n.z)
      this.st.push(i === 1 || i === 2 ? 1 : 0, i > 1 ? 1 : 0)
    }
  }
  solid(verts, ...params) {
    for (const ids of [
      [3, 2, 1, 0],
      [4, 5, 6, 7],
      [0, 1, 5, 4],
      [2, 3, 7, 6],
      [1, 2, 6, 5],
      [0, 4, 7, 3],
    ])
      this.face(
        ids.map((i) => verts[i]),
        ...params
      )
  }
  box(x, y, z, w, h, d, col, move = [0, 0, 0], style = 0, seed = 0, angle = 0) {
    const verts = []
    for (const dz of [-1, 1])
      for (const [dx, dy] of [
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, 1],
      ]) {
        const X = dx * w * 0.5,
          Y = dy * h * 0.5
        verts.push([
          x + X * Math.cos(angle) - Y * Math.sin(angle),
          y + X * Math.sin(angle) + Y * Math.cos(angle),
          z + dz * d * 0.5,
        ])
      }
    this.solid(verts, col, move, style, seed)
  }
  mesh(uniforms) {
    const g = new T.BufferGeometry()
    for (const [key, data, size] of [
      ['position', this.positions, 3],
      ['normal', this.normals, 3],
      ['uv', this.st, 2],
      ['tone', this.colors, 3],
      ['movement', this.moves, 3],
      ['kind', this.styles, 2],
    ]) {
      g.setAttribute(key, new T.Float32BufferAttribute(data, size))
    }
    const mesh = new T.Mesh(
      g,
      new T.ShaderMaterial({
        uniforms,
        side: T.DoubleSide,
        vertexShader: `
      attribute vec3 tone,movement;
      attribute vec2 kind;
      uniform float uTime,uSplit,uMorph;
      varying vec3 vNorm,vColor,vLocal,vView;
      varying vec2 vStyle,vUv;
      void main(){
        vec3 p=position;
        p+=movement*uSplit;
        if(kind.x>3.5 && kind.x<4.5){
          float phase=kind.y*8.+uTime*1.52;
          p.y+=(.127+.18*uSplit)*sin(phase)+sin(kind.y*16.-uTime*.68)*.042;
          p.z+=uSplit*.18*cos(phase);
        }
        vLocal=position;vStyle=kind;vColor=tone;vUv=uv;
        vNorm=normalMatrix*normal;
        vec4 mv=modelViewMatrix*vec4(p,1.);
        mv.xy+=mv.xy*uMorph*.17;
        vView=-mv.xyz;
        gl_Position=projectionMatrix*mv;
      }`,
        fragmentShader: `
      uniform sampler2D uRand;
      varying vec3 vNorm,vColor,vLocal,vView;
      varying vec2 vStyle,vUv;
      void main(){
        vec3 N=normalize(vNorm),V=normalize(vView);
        if(dot(N,V)<0.)N=-N;
        vec3 r=reflect(-V,N);
        float diffuse=max(0.,dot(N,normalize(vec3(-.5,.9,.42))));
        float edge=pow(1.-abs(dot(N,V)),3.);
        float key=pow(max(0.,dot(r,normalize(vec3(-.39,.76,.53)))),18.);
        float strip=pow(max(0.,1.-abs(dot(r,normalize(vec3(-.52,.46,.74))))),8.);
        float grain=texture2D(uRand,gl_FragCoord.xy/512.).g;
        float metal=.04+.37*smoothstep(-.4,.74,r.y)+key+strip*.82+.39*edge;
        float type=vStyle.x;
        vec3 col=vColor*(.19+.83*diffuse)+.062*edge;
        if(type==1.){
          col=metal*vColor+vec3(.69,.84,1.)*pow(strip,7.)*.88;
          col+=vec3(.009,.048,.15)*(.23+.75*edge)+grain*.045;
        }else if(type==2.){
          col=vColor*(.46+.7*metal)+vec3(.29,.48,.68)*strip*.32;
        }else if(type==3.){
          col=vColor*(.94+.06*grain);
        }else if(type==4.){
          float u=vLocal.z*33.+vLocal.y*53.+vStyle.y*82.;
          float v=vLocal.x*4.+vStyle.y*95.;
          float warp=texture2D(uRand,vec2(v,u*.145)/512.).r*2.;
          float wood=texture2D(uRand,vec2(v,u+warp)/512.).r;
          col=vColor*(.22+.74*diffuse+.15*wood+.05*sin(u*6.+warp*2.));
          col+=vec3(1.,.82,.64)*(.14*key+.07*strip);
        }
        vec2 border=min(vUv,1.-vUv);
        float line=1.-smoothstep(.0,1.1,min(border.x/max(fwidth(vUv.x),.00001),border.y/max(fwidth(vUv.y),.00001)));
        if(type==1.)col+=vec3(.52,.67,.91)*line*.39;
        if(type==4.)col+=vec3(1.,.72,.44)*line*.19;
        gl_FragColor=vec4(col*(.97+.06*grain),1.);
      }`,
      })
    )
    mesh.frustumCulled = false
    return mesh
  }
}

const tau = Math.PI * 2
const silver = [0.83, 0.92, 1],
  blue = [0.035, 0.32, 1.12],
  black = [0.04, 0.06, 0.105]
function rotor(uniforms) {
  const node = new T.Group()
  // Concentric curved vanes, an anodised rim and a machined central hub.
  function wheel(count, ri, ro, twist, front, thickness, slope, coverage, paint, explode) {
    const f = new Forms(),
      step = tau / count
    for (let i = 0; i < count; i++) {
      const seed = i / count
      const a = step * i
      const move = [
        Math.cos(a) * explode,
        Math.sin(a) * explode,
        explode * (0.44 * Math.sin(i * 2.74) + slope),
      ]
      const shape = (d, k, z) => {
        const rad = ri + (ro - ri) * d
        const b = a + step * coverage * k + twist * d
        return [
          rad * Math.cos(b),
          rad * Math.sin(b),
          front + d * slope + z * thickness + (k - 0.5) * Math.min(thickness, 0.05),
        ]
      }
      const arr = []
      for (let z = 0; z < 2; z++)
        for (const [d, k] of [
          [0, 0],
          [1, 0],
          [1, 1],
          [0, 1],
        ])
          arr.push(shape(d, k, z))
      f.solid(arr, paint(i), move, 1, seed)
    }
    return f
  }
  const main = wheel(
    42,
    0.23,
    0.893,
    0.38,
    -0.095,
    0.126,
    -0.17,
    0.69,
    (i) => (i % 7 === 0 ? blue : silver),
    0.31
  ).mesh(uniforms)
  const back = wheel(
    66,
    0.42,
    0.976,
    -0.43,
    -0.29,
    0.082,
    -0.045,
    0.76,
    (i) => (i % 4 ? [0.13, 0.37, 0.87] : black),
    0.15
  ).mesh(uniforms)
  const rim = new Forms()
  for (const [radius, depth, width, col, glow] of [
    [0.98, -0.25, 0.04, silver, 1],
    [0.935, -0.17, 0.009, [0.13, 0.56, 1.2], 3],
    [0.99, -0.09, 0.016, silver, 1],
    [0.864, -0.21, 0.012, blue, 3],
    [0.226, 0.07, 0.045, silver, 1],
    [0.232, 0.105, 0.009, blue, 3],
    [0.113, 0.13, 0.027, silver, 1],
    [0.148, 0.146, 0.006, [0.5, 0.79, 1], 3],
  ]) {
    const n = 180
    for (let i = 0; i < n; i++) {
      const pts = []
      for (const [d, j] of [
        [0, 0],
        [1, 0],
        [1, 1],
        [0, 1],
      ]) {
        let t = (tau * (i + j)) / n
        pts.push([
          (radius - width * d) * Math.cos(t),
          (radius - width * d) * Math.sin(t),
          depth + d * width * 0.47,
        ])
      }
      rim.face(pts, col, [0, 0, radius > 0.4 ? -0.24 : 0.27], glow)
      rim.face(
        [
          pts[0],
          pts[3],
          pts[3].map((v, k) => (k === 2 ? v - 0.12 : v)),
          pts[0].map((v, k) => (k === 2 ? v - 0.12 : v)),
        ],
        col,
        [0, 0, radius > 0.4 ? -0.24 : 0.27],
        1
      )
    }
  }
  for (let i = 0; i < 100; i++) {
    const t = (i * tau) / 100
    rim.face(
      [
        [0, 0, 0.097],
        [0.204 * Math.cos(t), 0.204 * Math.sin(t), 0.09],
        [0.204 * Math.cos(t + 0.064), 0.204 * Math.sin(t + 0.064), 0.09],
      ],
      black,
      [0, 0, 0.27],
      1
    )
  }
  node.add(rim.mesh(uniforms), main, back)
  node.update = (s) => {
    main.rotation.z = s.time * 0.31 + s.spin * 5 + s.split * 0.9
    back.rotation.z = -s.time * 0.25 - s.spin * 4
    node.rotation.set(
      0.43 + s.tilt + 0.17 * Math.sin(s.time * 0.46) + s.y * 0.4,
      -0.54 + s.x * 0.62 + Math.sin(s.time * 0.22) * 0.16,
      0.19
    )
    node.scale.setScalar(0.985)
  }
  return node
}

function architecture(uniforms) {
  const f = new Forms()
  const bone = [0.95, 0.912, 0.814],
    rust = [1.05, 0.268, 0.056],
    smoke = [0.088, 0.096, 0.105]
  const rand = random(361)
  for (let k = 0; k < 6; k++) {
    const y = k * 0.224 - 0.664,
      shift = k % 2 ? 0.13 : -0.13
    const m = [shift * 1.33, (k - 2.5) * 0.167, k % 2 ? 0.115 : -0.115]
    const ox = k >= 4 ? -0.1 : 0
    const slab = (x, Y, z, w, h, d, c, style = 0) =>
      f.box(x + shift + ox, y + Y, z, w, h, d, c, m, style, k)
    slab(0, 0, 0, 1.29, 0.049, 0.99, bone)
    if (k === 5) {
      slab(0.22, 0.067, -0.12, 0.66, 0.095, 0.47, smoke)
      slab(0.22, 0.125, -0.12, 0.69, 0.028, 0.52, bone)
      for (let i = 0; i < 14; i++) slab(i * 0.04 - 0.062, 0.148, -0.12, 0.018, 0.02, 0.43, rust)
      break
    }
    slab(0.02, 0.11, -0.04, 1.04, 0.19, 0.66, smoke)
    slab(-0.31, 0.1, -0.07, 0.277, 0.206, 0.84, rust)
    for (let j = 0; j < 12; j++) {
      const x = -0.51 + j * 0.093
      slab(
        x,
        0.11,
        0.325,
        0.081,
        0.166,
        0.024,
        rand() > 0.89 ? [0.92, 0.56, 0.27] : [0.16, 0.226, 0.255],
        2
      )
      if (j % 3 === 0) slab(x - 0.04, 0.11, 0.386, 0.017, 0.19, 0.092, bone)
    }
    for (let j = 0; j < 14; j++) {
      const z = -0.369 + 0.057 * j
      slab(0.553, 0.11, z, 0.108, 0.186, 0.018, k % 2 ? rust : bone)
    }
    if (k === 2 || k === 4) slab(0.18, 0.13, 0.403, 0.59, 0.133, 0.122, bone)
    for (let j = 0; j < 7; j++) {
      slab(0.09, 0.053 + j * 0.017, 0.43, 0.65, 0.008, 0.125, j > 5 ? rust : smoke)
    }
  }
  const mesh = f.mesh(uniforms)
  mesh.update = (s) => {
    mesh.rotation.set(
      0.46 + s.y * 0.26 + s.tilt,
      -0.61 + s.time * 0.084 + s.spin * 5 + s.x * 0.24,
      0,
      'XYZ'
    )
    mesh.scale.setScalar(1.025)
    mesh.position.y = 0.068 + 0.038 * Math.sin(s.time * 0.83)
  }
  return mesh
}

function timber(uniforms) {
  const f = new Forms(),
    rand = random(1996)
  // Each floating stave has a slightly different grain and cross section.
  for (let i = 0; i < 57; i++) {
    const t = (i - 28) / 28,
      h = Math.sqrt(Math.max(0.02, 1 - t * t)),
      a = t * 0.96 + 0.14
    const len = 2.06 * h
    const tone = 0.61 + rand() * 0.45
    const wood = i % 8 === 1 ? [0.43, 0.178, 0.072] : [tone, tone * 0.685, tone * 0.408]
    f.box(
      0.1 * Math.sin(t * 3),
      0.135 * Math.cos(t * 4),
      t * 0.878,
      len,
      0.17 + 0.19 * h,
      0.027,
      wood,
      [0.16 * Math.sin(t * 3), 0.11 * t, t * 0.38],
      4,
      t,
      a
    )
  }
  const mesh = f.mesh(uniforms)
  mesh.update = (s) => {
    mesh.rotation.set(
      0.61 + s.y * 0.23 + s.tilt,
      -0.95 + s.x * 0.33 + s.spin * 5 + Math.sin(s.time * 0.43) * 0.27,
      -0.11 + 0.18 * Math.cos(s.time * 0.28)
    )
    mesh.scale.setScalar(0.99)
  }
  return mesh
}

function winter(uniforms) {
  const node = new T.Group(),
    village = new T.Group(),
    f = new Forms(),
    rand = random(28)
  const snow = [0.938, 1, 1.04],
    wood = [0.32, 0.132, 0.066],
    gold = [1.43, 0.693, 0.213],
    slate = [0.14, 0.216, 0.25]
  function cone(x, y, z, height, radius, color, step = 12, style = 0) {
    for (let i = 0; i < step; i++) {
      const rim = (j) => [
        x + radius * Math.cos((j * tau) / step),
        y,
        z + radius * Math.sin((j * tau) / step),
      ]
      f.face([rim(i + 1), rim(i), [x, y + height, z]], color, [0, 0, 0], style)
    }
  }
  function tree(x, z, H) {
    const y = -0.364
    f.box(x, y + 0.096, z, 0.034, 0.23, 0.034, wood)
    for (let j = 0; j < 5; j++) {
      const h = y + (0.12 + j * 0.145) * H,
        radius = H * (0.24 - 0.036 * j)
      cone(x, h, z, 0.346 * H, radius, slate)
      cone(x, h + 0.034 * H, z, 0.37 * H, radius * 0.98, snow)
    }
  }
  for (const [x, z, H] of [
    [-0.61, 0.084, 0.73],
    [-0.38, -0.2, 1.01],
    [0.46, -0.33, 0.75],
    [0.69, 0.105, 0.62],
    [0.55, 0.31, 0.4],
    [-0.62, 0.39, 0.39],
    [0.22, -0.49, 1.18],
    [-0.13, -0.54, 0.83],
    [-0.47, 0.412, 0.267],
  ])
    tree(x, z, H)
  f.box(0, -0.116, 0.13, 0.671, 0.44, 0.574, wood)
  for (const z of [-0.157, 0.421])
    f.face(
      [
        [-0.341, 0.091, z],
        [0.341, 0.091, z],
        [0, 0.369, z],
      ],
      wood
    )
  for (let i = -1; i <= 1; i += 2) {
    f.box(
      i * 0.211,
      0.181,
      0.13,
      0.557,
      0.074,
      0.738,
      slate,
      [0, 0, 0],
      0,
      0,
      -0.213 * tau * i * 0.51
    )
    f.box(
      i * 0.211,
      0.216,
      0.13,
      0.562,
      0.06,
      0.747,
      snow,
      [0, 0, 0],
      0,
      0,
      -0.213 * tau * i * 0.51
    )
    for (const x of [0.165, 0.24])
      for (let j = 0; j < 2; j++)
        f.box(i * x, j * 0.1 - 0.151, 0.429, 0.064, 0.083, 0.012, gold, [0, 0, 0], 3)
    for (const z of [0, 0.24]) f.box(i * 0.34, -0.096, z, 0.012, 0.145, 0.12, gold, [0, 0, 0], 3)
  }
  f.box(0, -0.19, 0.435, 0.158, 0.296, 0.019, slate)
  f.box(0, -0.167, 0.448, 0.092, 0.17, 0.011, gold, [0, 0, 0], 3)
  f.box(0, 0.177, 0.426, 0.076, 0.084, 0.016, gold, [0, 0, 0], 3)
  f.box(-0.2, 0.269, -0.02, 0.105, 0.304, 0.117, wood)
  f.box(-0.2, 0.437, -0.02, 0.131, 0.035, 0.15, snow)
  for (let j = 0; j < 24; j++) {
    const x = (j / 23 - 0.5) * 0.787
    f.box(x, 0.326 - Math.abs(x) * 0.826, 0.508, 0.016, 0.018, 0.014, gold, [0, 0, 0], 3)
  }
  // Spherical snowcap below the miniature.
  for (let j = 0; j < 19; j++)
    for (let i = 0; i < 56; i++) {
      const p = (u, v) => {
        const a = (u * tau) / 56,
          phi = 1.94 + (v * (Math.PI - 1.94)) / 19
        return [
          0.988 * Math.sin(phi) * Math.cos(a),
          0.988 * Math.cos(phi),
          0.988 * Math.sin(phi) * Math.sin(a),
        ]
      }
      const a = p(i, j),
        b = p(i + 1, j)
      if (!j) f.face([[0, -0.293, 0], a, b], snow)
      f.face([a, b, p(i + 1, j + 1), p(i, j + 1)], [0.49, 0.73, 0.843])
    }
  village.add(f.mesh(uniforms))
  node.add(village)
  const geometry = new T.BufferGeometry(),
    pts = []
  for (let k = 0; k < 2750; k++) {
    const a = rand() * tau,
      d = Math.sqrt(rand())
    pts.push(Math.cos(a) * d, rand(), Math.sin(a) * d)
  }
  geometry.setAttribute('position', new T.Float32BufferAttribute(pts, 3))
  const flakes = new T.Points(
    geometry,
    new T.ShaderMaterial({
      uniforms,
      transparent: true,
      depthWrite: false,
      vertexShader: `
    uniform float uTime,uRadius,uSplit,uMorph,uPixel;
    varying float opacity;
    void main(){
      float seed=position.y;
      float a=uTime*(.075+.13*seed)+uSplit*(1.9+seed);
      vec2 xz=mat2(cos(a),-sin(a),sin(a),cos(a))*position.xz;
      float y=1.-1.4*fract(seed+uTime*(.044+.061*seed)+uSplit*(seed*1.41+1.));
      vec3 p=vec3(xz.x,y,xz.y);
      opacity=(1.-smoothstep(.93,1.,length(p)))*smoothstep(-.36,-.21,y)*(.46+.49*seed);
      p*=1.+uSplit*(seed*.42+.16)+uMorph*.89;
      vec4 mv=modelViewMatrix*vec4(p,1.);
      gl_Position=projectionMatrix*mv;
      gl_PointSize=clamp(8.5/max(.01,-mv.z)*(.71+seed*seed*2.7)*uPixel*(1.+uSplit*.75),1.,20.);
    }`,
      fragmentShader: `varying float opacity; void main(){gl_FragColor=vec4(.9,.98,1.,opacity*(1.-smoothstep(.1,.5,length(gl_PointCoord-.5))));}`,
    })
  )
  flakes.renderOrder = 2
  node.add(flakes)
  const glass = new T.Mesh(
    new T.SphereGeometry(1, 96, 64),
    new T.ShaderMaterial({
      uniforms,
      transparent: true,
      depthWrite: false,
      vertexShader: `varying vec3 N,V;void main(){N=normalMatrix*normal;vec4 p=modelViewMatrix*vec4(position,1.);V=-p.xyz;gl_Position=projectionMatrix*p;}`,
      fragmentShader: `
      varying vec3 N,V;
      uniform float uMorph;
      void main(){
        vec3 n=normalize(N);
        float fresnel=pow(1.-abs(dot(n,normalize(V))),2.);
        float key=exp(-19.*pow(n.y-.56,2.)-48.*pow(n.x+.52,2.));
        vec3 col=mix(vec3(.057,.244,.33),vec3(.69,.94,1.),clamp(fresnel*2.+key*.93,0.,1.));
        gl_FragColor=vec4(col,(.143+.77*fresnel+.31*key)*(1.-uMorph));
      }`,
    })
  )
  glass.renderOrder = 3
  node.add(glass)
  node.update = (s) => {
    village.rotation.set(
      0.174 + s.tilt * 0.64 + s.y * 0.126,
      -0.34 + s.x * 0.61 + Math.sin(s.time * 0.32) * 0.3 + s.spin * 6,
      0
    )
    node.scale.setScalar(0.973)
  }
  return node
}

export function sculpture(index, uniforms) {
  const create = [null, rotor, banana, winter, architecture, timber, weave][index]
  const mesh = create(uniforms)
  if (create === weave)
    mesh.update = ({ time, x, y, spin, tilt }) => {
      mesh.rotation.set(
        0.38 + tilt + 0.55 * Math.sin(time * 0.49) + y * 0.48,
        x * 0.5 + spin * 5 + time * 0.22,
        0.08 * time
      )
    }
  if (create === banana)
    mesh.update = ({ time, x, y, spin, tilt }) => {
      mesh.rotation.set(
        0.2 + y * 0.65 + Math.sin(time * 0.86) * 0.19 + tilt,
        x * 0.36 + spin * 5 + Math.sin(time * 0.53) * 0.39,
        0.45 + Math.sin(time * 0.73) * 0.086,
        'ZXY'
      )
      mesh.scale.setScalar(0.99)
    }
  // Open the surface around the camera's optical axis, preserving depth and
  // silhouette even when a mesh spans the entire screen.
  const gate = `
  uniform vec3 uGateColor;
  uniform vec4 uLens;
  uniform float uGate;
  void portal(){
    if(uGate<=0.)return;
    vec2 p=(gl_FragCoord.xy/uLens.z-uLens.xy)/uLens.w;
    float a=atan(p.y,p.x);
    float d=length(p)-uGate;
    float glow=exp(-abs(d)*9.);
    if(d<0.)discard;
    float rim=1.-smoothstep(.0,.012,d);
    float wave=.7+.3*sin(16.*a+10.*uGate);
    gl_FragColor.rgb=mix(gl_FragColor.rgb,gl_FragColor.rgb*uGateColor,.55*glow);
    gl_FragColor.rgb+=(uGateColor*1.1*(glow*.84+exp(-d*52.))*wave+vec3(rim*.83))*smoothstep(.0,.12,uGate);
  }`
  mesh.traverse((child) => {
    const mat = child.material
    if (!mat || !mat.isShaderMaterial) return
    mat.fragmentShader =
      gate +
      '\n' +
      mat.fragmentShader.replace(/void main\s*\(\s*\)/, 'void surface()') +
      '\nvoid main(){surface();portal();}'
  })
  return mesh
}
