import * as T from './lib/three.js'
import { random } from './materials.js'
import { palette } from './journey.js'

export const colorOf = (i) =>
  new T.Vector3(
    ...palette[i]
      .slice(1)
      .match(/../g)
      .map((s) => parseInt(s, 16) / 255)
  )

// A braided, open-ended volume in world space. Streak endpoints have different
// depths, so the perspective camera flies past them in both directions.
export function passage(scene, atlas) {
  const rand = random(8244)
  const uniforms = {
    uAtlas: { value: atlas },
    uPixel: { value: 1 },
    uPhase: { value: 0 },
    uPower: { value: 0 },
    uA: { value: new T.Vector3() },
    uB: { value: new T.Vector3() },
    uTravel: { value: 0 },
    uSpeed: { value: 0 },
  }
  const group = new T.Group()
  scene.add(group)
  const vertex = `
    uniform float uPixel,uPhase,uPower,uTravel,uSpeed;
    uniform vec3 uA,uB;
    attribute vec3 info;
    varying float vAlpha,vCode;
    varying vec3 vColor;
    void main(){
      float seed=info.x,weight=info.y, tail=info.z;
      float z=position.z;
      float a=position.x;
      float r=position.y;
      float wave=sin(a*5.+z*1.6+uPhase*.3)*.06+sin(a*2.-z*.54)*.08;
      float turn=z*.46+sin(z*1.7+uPhase)*.12+uTravel*.095;

      #ifndef FLY
        a+=turn;
        r*=1.+wave+.095*sin(z*2.7+a*3.+uPhase*.25);
      #endif
      vec3 p=vec3(r*cos(a)+.11*sin(z*.58),r*sin(a)+.16*cos(z*.45),z);
      #if defined(WAKE) || defined(FLY)
        p.z+=tail*(.12+weight*weight*1.35)*uSpeed;
      #endif
      vec4 mv=modelViewMatrix*vec4(p,1.);
      float depth=-mv.z;
      float visibility=smoothstep(.03,.85,depth)*(1.-smoothstep(7.,15.,depth));
      float phase=smoothstep(1.,11.,-z);
      vec3 c=mix(uA,uB,phase);
      vColor=mix(c,vec3(1.,.945,.84),pow(seed,7.)*.98);
      vAlpha=uPower*visibility*(.28+weight*.75);
      #ifdef FILAMENT
        vAlpha*=.29*(.5+.5*sin(a*16.+z*2.4));
      #endif
      #ifdef WAKE
        vAlpha*=(.86-.85*tail)*1.06;
      #endif
      #ifdef FLY
        vAlpha*=(.75-.69*tail);
      #endif
      #ifdef WAVE
        vAlpha*=.095+.86*pow(.5+.5*sin(position.x*3.+seed*56.+uPhase),6.);
      #endif
      vCode=seed>.968?floor(weight*30.)+1.:0.;
      float size=vCode>0.?14.:.55+weight*2.3;
      gl_PointSize=clamp(size*uPixel*3.1/max(.25,depth),1.,48.*uPixel);
      gl_Position=projectionMatrix*mv;
    }`
  const frag = `
    uniform sampler2D uAtlas;
    varying float vAlpha,vCode;
    varying vec3 vColor;
    void main(){
      float alpha=vAlpha;
      #ifdef MOTES
        vec2 g=gl_PointCoord;
        if(vCode>0.){
          alpha*=texture2D(uAtlas,vec2((g.x+vCode)/32.,1.-g.y)).a;
        }else alpha*=1.-smoothstep(.06,.5,length(g-.5));
      #endif
      gl_FragColor=vec4(vColor,alpha);
    }`
  function field(kind, make, points = false) {
    const positions = [],
      info = []
    function put(a, r, z, seed, weight, tail = 0) {
      positions.push(a, r, z)
      info.push(seed, weight, tail)
    }
    make(put)
    const geo = new T.BufferGeometry()
    geo.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
    geo.setAttribute('info', new T.Float32BufferAttribute(info, 3))
    const material = new T.ShaderMaterial({
      uniforms,
      defines: { [kind]: 1 },
      vertexShader: vertex,
      fragmentShader: frag,
      transparent: true,
      blending: T.AdditiveBlending,
      depthWrite: false,
    })
    const o = points ? new T.Points(geo, material) : new T.LineSegments(geo, material)
    o.renderOrder = 5
    o.frustumCulled = false
    group.add(o)
  }
  const mobile = innerWidth < 720
  field(
    'MOTES',
    (add) => {
      for (let i = 0; i < (mobile ? 19500 : 39000); i++) {
        const branch = Math.floor(rand() * 13)
        const z = 1.6 - rand() * 14.15
        const angle = (branch * 6.283) / 13 + (0.48 + rand() ** 3) * rand()
        const radius = 0.56 + rand() ** 3 * 1.67 + 0.1 * Math.sin(branch * 7.7)
        add(angle, radius, z, rand(), rand() ** 2)
      }
    },
    true
  )
  field('FILAMENT', (add) => {
    for (let i = 0; i < (mobile ? 76 : 137); i++) {
      const a = rand() * 6.283,
        r = 0.67 + rand() * 0.45,
        c = rand(),
        weight = rand()
      for (let j = 0; j < 125; j++) {
        const z = 1.4 - j * 0.111
        add(a, r, z, c, weight)
        add(a, r, z - 0.111, c, weight)
      }
    }
  })
  for (const kind of ['WAKE', 'FLY'])
    field(kind, (add) => {
      for (let i = 0; i < (mobile ? 1350 : 2900); i++) {
        const a = rand() * 6.283,
          z = kind === 'FLY' ? rand() * 14 - 9 : 1.8 - rand() * 14.3
        const r = kind === 'FLY' ? 0.22 + rand() ** 2 * 5 : 0.38 + rand() ** 2 * 1.8,
          c = rand(),
          weight = rand()
        add(a, r, z, c, weight)
        add(a, r, z, c, weight, 1)
      }
    })
  // Rings of light mark successive depths in the passage.
  field('WAVE', (add) => {
    for (let i = 0; i < 17; i++) {
      const depth = 0.62 - i * 0.745,
        radius = 0.74 + 0.175 * Math.cos(1.43 * i)
      for (let lane = 0; lane < 7; lane++) {
        const c = rand() * 0.84
        for (let j = 0; j < 196; j++) {
          const a = (j * 6.283185) / 196
          const put = (t) =>
            add(
              t,
              radius + lane * 0.005,
              depth - lane * 0.024 + 0.08 * Math.sin(5 * t + i * 0.72),
              c,
              lane === 0 ? 0.97 : 0.15
            )
          put(a)
          put(a + 6.283185 / 196)
        }
      }
    }
  })
  return (flight, time, pixel) => {
    group.visible = !!flight
    if (!flight) return
    uniforms.uA.value.copy(colorOf(flight.from))
    uniforms.uB.value.copy(colorOf(flight.to))
    uniforms.uPower.value = flight.warp
    uniforms.uPhase.value = time * 0.75
    uniforms.uTravel.value = flight.distance
    uniforms.uSpeed.value = flight.speed * Math.min(1.3, Math.abs(flight.velocity) * 2.32)
    uniforms.uPixel.value = pixel
  }
}
