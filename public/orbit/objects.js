import * as T from './lib/three.js'
import { random } from './materials.js'
const shared = `
uniform float uTime,uPixel,uRadius,uSplit,uMorph,uSpin;
uniform vec2 uOrigin,uAim;uniform float uDepth;
uniform sampler2D uAtlas,uRand;
float hash(vec2 p){
  vec3 p3=fract(vec3(p.xyx)*.1031);
  p3+=dot(p3,p3.yzx+33.33);
  return fract((p3.x+p3.y)*p3.z);
}
float glyph(vec2 grid,float idx){
  vec2 g=fract(grid);
  return texture2D(uAtlas,vec2((floor(idx)+g.x)/32.,g.y)).a;
}
`

// The banana is a curved, lightly ridged five-sided sweep. Each section has cut faces.
export function banana(uniforms) {
  const rand = random(3291)
  const pos = [],
    coords = [],
    info = [],
    indices = []
  const steps = 10,
    segments = 12,
    rings = 44
  const profile = [
    [0, 0.015],
    [0.018, 0.056],
    [0.045, 0.082],
    [0.09, 0.131],
    [0.17, 0.193],
    [0.36, 0.222],
    [0.56, 0.225],
    [0.73, 0.19],
    [0.827, 0.141],
    [0.884, 0.074],
    [0.906, 0.057],
    [0.971, 0.068],
    [0.987, 0.076],
    [1, 0.062],
  ]
  function radius(t) {
    const j = profile.findIndex((p) => p[0] >= t)
    if (j <= 0) return profile[0][1]
    const [a, r] = profile[j - 1],
      [b, s] = profile[j]
    return r + ((s - r) * (t - a)) / (b - a)
  }
  function point(t) {
    const a = 2.19 * t - 1.11
    return new T.Vector3(
      1.235 * Math.sin(a) - 0.02,
      1.52 * (1 - Math.cos(a)) - 0.35,
      0.08 * Math.sin(5.5 * t)
    )
  }
  for (let j = 0; j < segments; j++) {
    const start = pos.length / 3,
      phase = rand()
    for (let k = -1; k <= steps + 1; k++) {
      const cap = k < 0 || k > steps,
        t = (j + Math.min(1, Math.max(0, k / steps))) / segments
      const center = point(t),
        tangent = point(t + 0.0001)
          .sub(center)
          .normalize()
      const a = new T.Vector3(0, 0, 1).cross(tangent).normalize()
      const b = tangent.clone().cross(a).normalize()
      for (let l = 0; l <= rings; l++) {
        const angle = (l / rings) * Math.PI * 2,
          v = angle + Math.sin(t * 4) * 0.36
        const dist = cap ? 0 : radius(t) * (1 + 0.058 * Math.cos(v * 5))
        const p = center
          .clone()
          .addScaledVector(a, dist * Math.cos(angle))
          .addScaledVector(b, dist * Math.sin(angle))
        pos.push(p.x, p.y, p.z)
        coords.push(t, l / rings)
        info.push((j - 5.5) / 6, phase, cap ? 1 : 0)
        if (k >= 0 && l > 0) {
          const d = start + (k + 1) * (rings + 1) + l,
            prev = d - rings - 1
          indices.push(prev - 1, d - 1, d, d, prev, prev - 1)
        }
      }
    }
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  geo.setAttribute('uv', new T.Float32BufferAttribute(coords, 2))
  geo.setAttribute('info', new T.Float32BufferAttribute(info, 3))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  const mesh = new T.Mesh(
    geo,
    new T.ShaderMaterial({
      uniforms,
      side: T.DoubleSide,
      vertexShader:
        shared +
        `
    attribute vec3 info;
    varying vec2 vUv;
    varying vec3 vNorm;
    varying float vCap;
    void main(){
      vec3 p=position;
      float offset=sin(uTime*2.+info.x*9.);
      p+=uSplit*vec3(info.x*.36,offset*.25+.28*(info.y-.5),cos(info.y*4.+uTime)*.34);
      vNorm=normalMatrix*normal;
      vUv=uv;
      vCap=info.z;
      vec4 mv=modelViewMatrix*vec4(p,1.);mv.y+=sign(info.x)*uMorph*.18;gl_Position=projectionMatrix*mv;
    }`,
      fragmentShader:
        shared +
        `
    varying vec2 vUv;
    varying vec3 vNorm;
    varying float vCap;
    void main(){
      vec3 n=normalize(vNorm);
      float grain=hash(gl_FragCoord.xy);
      vec2 grid=(gl_FragCoord.xy/uPixel-uOrigin)/vec2(7.,10.)/clamp(uRadius/270.,.78,1.33);
      float t=vUv.x;
      float seed=hash(floor(grid));
      float ink=glyph(grid,floor(6.+seed*26.));
      float light=.2+.87*max(0.,dot(-n,normalize(vec3(-.48,.78,.55))))+.08*grain;
      float ridge=.84+.16*abs(sin(vUv.y*15.708+sin(t*4.)*.83));
      float speck=texture2D(uRand,vec2(t*.28,vUv.y*.133)).g;
      vec3 base=vec3(1.35,.97,.061);
      if(t>.85)base=mix(base,vec3(.54,.57,.06),smoothstep(.85,.962,t));
      if(t<.04||t>.974||speck>.947) base=vec3(.22,.072,.013);
      if(vCap>.001)base=vec3(1.4,1.24,.68)*(.8-vCap*.27);
      float val=light*ridge;
      vec3 col=base*val*(.25+.29*grain+ink*.92)+vec3(.18,.115,.016)*ink;
      col+=vec3(.26,.26,.23)*pow(val,3.)+vec3(.1,.065,.01)*pow(1.-abs(n.z),2.);
      gl_FragColor=vec4(col,1.);
    }`,
    })
  )
  return mesh
}
