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

// A trefoil braid. The surface and the loose threads use the same moving frame.
const thread = `
  vec3 center(float t){
    float p=.56+.135*cos(3.*t+uTime*.63)+.04*sin(5.*t);
    return vec3(p*cos(t*2.),p*sin(t*2.),.38*sin(3.*t+uTime*.63));
  }
  vec3 along(float t,float v,float u,float drift){
    vec3 core=center(t);
    vec3 dir=normalize(center(t+.001)-core);
    vec3 norm=normalize(cross(dir,vec3(0.,0.,1.)));
    vec3 side=cross(norm,dir);
    float phase=v+t*3.+sin(3.*t+uTime)*.44;
    float size=.19+.032*sin(3.*phase+t*4.+uTime*2.)+.022*cos(5.*phase+t*3.);
    vec3 p=core+size*(cos(phase)*norm+sin(phase)*side)*u;
    p+=drift*norm;
    return p*1.097;
  }
`
export function weave(uniforms) {
  const node = new T.Group()
  const g = new T.PlaneGeometry(1, 1, 415, 80)
  const core = new T.Mesh(
    g,
    new T.ShaderMaterial({
      uniforms,
      side: T.DoubleSide,
      vertexShader:
        shared +
        thread +
        `
      varying vec2 vUv;
      varying vec3 vNorm;
      varying float vZ;
      void main(){
        float t=uv.x*6.2831853,v=uv.y*6.2831853;
        float speed=.94-uSplit*.92;
        vec3 p=along(t,v,speed,0.);
        vec3 a=along(t+.002,v,speed,0.),b=along(t,v+.002,speed,0.);
        vNorm=normalMatrix*normalize(cross(b-p,a-p));
        vUv=uv;
        vec4 mv=modelViewMatrix*vec4(p,1.);
        mv.xy*=1.+uMorph*.32;
        vZ=mv.z+uDepth;
        gl_Position=projectionMatrix*mv;
      }`,
      fragmentShader:
        shared +
        `
      varying vec2 vUv;
      varying vec3 vNorm;
      varying float vZ;
      void main(){
        vec3 n=normalize(vNorm);
        float fine=hash(gl_FragCoord.xy);
        float light=dot(n,normalize(vec3(-.2,.82,.6)));
        float hot=pow(abs(dot(n,normalize(vec3(.48,.73,.29)))),12.);
        float edge=pow(1.-abs(n.z),2.);
        float arc=.55+.45*sin(vUv.x*100.53-uTime*1.7);
        float density=fract(vUv.y*132.+.64*sin(12.566*vUv.x+uTime*.65));
        float wire=smoothstep(.35,.85,density);
        float base=clamp(.28+edge*.5+light*.31+hot*.31,0.,1.)*(.54+.54*wire+fine*.4);
        vec3 col=mix(vec3(.09,.006,.003),vec3(1.,.25,.037),base);
        col+=vec3(.8,.6,.35)*hot*wire*arc;
        gl_FragColor=vec4(col*(.72+clamp(vZ,-1.,1.)*.37)*(1.-uSplit*.75),1.);
      }`,
    })
  )
  const rand = random(53453),
    pos = []
  const n = innerWidth < 700 ? 117 : 198
  const samples = n * 6
  for (let j = 0; j < n; j++) {
    const angle = (j / n) * 2 * Math.PI
    const dist = 0.91 + rand() ** 3 * 0.4
    for (let i = 0; i < samples; i++) pos.push((i / samples) * 2 * Math.PI, angle, dist)
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  const silk = new T.Points(
    geo,
    new T.ShaderMaterial({
      uniforms,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      vertexShader:
        shared +
        thread +
        `
      varying vec3 color;
      varying float opacity;
      void main(){
        float k=position.y;
        float t=position.x;
        float phase=hash(vec2(k,4.));
        float pull=sin(uTime*2.+t*4.+phase*17.);
        float spread=1.+uSplit*(phase-.4)*1.24;
        float angle=k+sin(3.*t+uTime+phase*.47)*.42+uSplit*pull*2.;
        vec3 p=along(t,angle,position.z*spread,.035*pull+uSplit*.17*pull);
        vec4 mv=modelViewMatrix*vec4(p,1.);
        mv.xy*=1.+uMorph*.32;
        float depth=clamp(.6+(mv.z+uDepth)*.67,0.,1.);
        float live=.5+.5*sin(t*8.+k-uTime*1.4);
        float glow=pow(live,4.);
        color=mix(vec3(1.,.095,.008),vec3(1.,.63,.24),phase*phase*live);
        if(phase>.958)color=vec3(1.,.97,.91);
        opacity=(.21+.53*depth)*(.4+glow*.7+phase*.2);
        gl_Position=projectionMatrix*mv;
        gl_PointSize=max(1.,uPixel*(.85+1.25*phase*phase+.46*glow)*clamp(uRadius/260.,.73,1.3)*clamp(8.5/max(.1,-mv.z),.14,5.));
      }`,
      fragmentShader: `
      varying vec3 color;
      varying float opacity;
      void main(){
        gl_FragColor=vec4(color,opacity*(1.-smoothstep(.15,.5,length(gl_PointCoord-.5))));
      }`,
    })
  )
  silk.frustumCulled = core.frustumCulled = false
  node.add(silk, core)
  return node
}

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
