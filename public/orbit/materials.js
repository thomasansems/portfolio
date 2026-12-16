import * as T from './lib/three.js'

// The atlas is sampled in screen space, so glyphs stay sharp as the ball turns.
export function makeAtlas() {
  const c = document.createElement('canvas'),
    ctx = c.getContext('2d')
  c.width = 32 * 32
  c.height = 40
  ctx.font = 'bold 34px monospace'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillStyle = 'white'
  Array.from(' .:,+~-~=;*crvsxbdq0IXZ#%8&@TA/$').forEach((ch, i) =>
    ctx.fillText(ch, i * 32 + 16, 21)
  )
  const t = new T.CanvasTexture(c)
  t.minFilter = T.LinearFilter
  t.generateMipmaps = false
  return t
}

export function random(seed = 24743) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
}

export function noiseMap() {
  const rand = random(324),
    data = new Uint8Array(512 * 512 * 4)
  for (let i = 0; i < data.length; i++) data[i] = Math.floor(rand() * 256)
  const tex = new T.DataTexture(data, 512, 512, T.RGBAFormat)
  tex.wrapS = tex.wrapT = T.RepeatWrapping
  tex.magFilter = T.LinearFilter
  tex.minFilter = T.LinearMipmapLinearFilter
  tex.generateMipmaps = true
  tex.needsUpdate = true
  return tex
}

const general = `
  uniform float uTime,uPixel,uRadius,uSplit,uMorph,uSpin;
  uniform vec2 uOrigin,uAim,uCursor,uViewport;
  uniform float uHover;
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
  float noise(vec2 p){return texture2D(uRand,p/512.).r;}
  float fbm(vec2 p) {
    vec2 offset=vec2(4.,38.);
    mat2 r=mat2(1.6,1.2,-1.2,1.6);
    float f=.5*noise(p);
    p=r*p+offset; f+=.25*noise(p);
    p=r*p+offset; f+=.125*noise(p);
    p=r*p+offset; f+=.0625*noise(p);
    p=r*p+offset; f+=.03125*noise(p);
    p=r*p+offset; f+=.015625*noise(p);
    return f;
  }
`

// A sphere made of capped, independent latitude strips, all in one draw call.
export function slices(count = 13, longitudes = 216) {
  const vertices = [],
    normals = [],
    coords = [],
    levels = [],
    indices = []
  const per = 12
  for (let k = 0; k < count; k++) {
    const start = vertices.length / 3
    for (let i = -1; i <= per + 1; i++) {
      const cap = i < 0 || i > per
      const t = Math.max(0, Math.min(1, i / per))
      const y = ((k + t) / count) * 2 - 1
      const r = cap ? 0 : Math.sqrt(Math.max(0, 1 - y * y))
      for (let j = 0; j <= longitudes; j++) {
        const f = j / longitudes,
          phi = f * Math.PI * 2
        const x = Math.sin(phi) * r,
          z = Math.cos(phi) * r
        vertices.push(x, y, z)
        normals.push(x, cap ? (i < 0 ? -1 : 1) : y, z)
        levels.push(k - (count - 1) / 2, cap ? 1 : 0, t)
        coords.push(f, Math.asin(y) / Math.PI + 0.5)
        if (i > -1 && j > 0) {
          const d = start + (i + 1) * (longitudes + 1) + j,
            b = d - longitudes - 1
          indices.push(b - 1, b, d, d, d - 1, b - 1)
        }
      }
    }
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
  geo.setAttribute('normal', new T.Float32BufferAttribute(normals, 3))
  geo.setAttribute('uv', new T.Float32BufferAttribute(coords, 2))
  geo.setAttribute('band', new T.Float32BufferAttribute(levels, 3))
  geo.setIndex(indices)
  return geo
}
export const planetVertex =
  general +
  `
  attribute vec3 band;
  varying vec2 vUv;
  varying vec3 vNorm,vBand,vLocal;
  void main(){
    vUv=uv;vBand=band;
    vNorm=normalMatrix*normal;
    vec3 p=position;
    float offset=sin(band.x*.83+uTime*1.65+uAim.x*3.);
    float amount=uSplit*(.72+.28*cos(band.x*.5+uTime));
    p.x+=amount*(offset*.44+uAim.x*.36*cos(band.x*.51));
    p.y+=uSplit*band.x*.056;
    p.z+=uSplit*.16*cos(band.x*2.+uTime);
    // The seam opens into two banks of independently lifting strata.
    float side=sign(band.x-.1);
    p.y+=uMorph*side*(.56+.042*abs(band.x));
    p.x+=uMorph*sin(2.4*band.x+uTime*.22)*.21;
    vLocal=p;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
  }`

export const planetFragment =
  general +
  `
  varying vec2 vUv;
  varying vec3 vNorm,vBand,vLocal;
  void main(){
    vec3 n=normalize(vNorm);
    vec2 screen=gl_FragCoord.xy/uPixel;
    vec2 p=(screen-uOrigin)/uRadius;
    vec2 cell=vec2(6.55,9.3)*clamp(uRadius/260.,.72,1.15)*(1.+2.45*uMorph);
    vec2 delta=screen-uCursor;
    float lens=uHover*exp(-dot(delta,delta)/(.046*uRadius*uRadius));
    vec2 grid=(screen-uOrigin-lens*.49*delta)/cell;
    vec2 id=floor(grid);
    float rnd=hash(id);
    float grain=hash(gl_FragCoord.xy);
    // Periodic longitude and a warped latitude field give the clouds their grain.
    float lat=vUv.y;
    float angle=6.2831853*(vUv.x+uSpin+vBand.x*.09*uSplit);
    float lon=.5+.24*sin(angle)+.02*cos(3.*angle);
    vec2 uv=vec2(lon*2.,lat+cos(angle)*.051);
    float drift=.022*uTime;
    vec2 st=uv*vec2(5.,10.);
    float field=fbm(st+vec2(drift,0.));
    float flow=fbm(vec2(uv.x*4.,uv.y*17.)+vec2(field*2.,field*3.1-drift*.6));
    float warp=field*.05+flow*.052;
    float y=lat+warp;
    float bands=fbm(vec2(uv.x*2.,y*78.)+flow*2.);
    float cracks=fbm(vec2(uv.x*20.,y*135.)+8.*flow);
    float detail=noise(vec2(uv.x*35.,y*620.));
    float turbulence=(bands-.5)*.8+(cracks-.5)*.63+(detail-.5)*.26+(field-.5)*.46;
    turbulence+=.12*sin(y*137.+field*4.)+.06*sin(y*412.+flow*10.);
    float light=dot(n,normalize(vec3(-.76,.71,.23)));
    float rim=1.-abs(n.z);
    float lit=pow(max(0.,light+.08+turbulence*.34),.75);
    float surface=clamp(lit*(.87+turbulence*1.46)+.03,0.,1.15);
    surface+=pow(rim,4.)*(.12+.58*max(light,0.));
    float grain2=hash(floor(screen*1.25));
    float density=clamp(surface+(rnd-.5)*.27,0.,1.);
    float idx=floor(1.+density*20.+hash(id+7.)*6.);
    if(rnd>.91) idx=28.+floor(hash(id+4.)*4.);
    float ink=glyph(grid,idx);
    float dots=step(grain2,surface*.73)*.255;
    float val=surface*(.17+grain*.31+.27*surface)+dots+ink*(.41+.76*surface)*smoothstep(.035,.36,surface);
    val*=.85+rnd*.37;
    float shadow=pow(1.-clamp(light+.55,0.,1.),1.8);
    vec3 color=vec3(1.,.992,.951)*val;
    color+=vec3(.012,.012,.014);
    float scan=sin(length(delta)*.09-uTime*3.)*.25+.75;
    color=mix(color,vec3(1.,.254,.02)*(ink*(.65+scan)+val*.65),lens*.91);
    color+=vec3(1.,.24,.037)*(.34*pow(rim,2.4)*shadow*(.4+grain)+.043*pow(rim,3.));
    color+=vec3(1.,.185,.014)*pow(max(0.,1.-abs(vLocal.y+.22)),10.)*shadow*(.23+grain*.12);
    if(vBand.y>.001){
      float pulse=.25+.75*pow(.5+.5*cos(vBand.y*178.-uTime*2.7),15.);
      color=vec3(1.,.18,.01)*(.035+.64*pow(1.-vBand.y,9.)+.061*grain)*(uSplit+uMorph);
      color+=vec3(1.,.28,.032)*pulse*uMorph*(.35+.24*grain+.31*ink);
    }
    float seam=(1.-smoothstep(.0,.032,min(vBand.z,1.-vBand.z)))*step(vBand.y,.001);
    color+=vec3(1.,.18,.025)*seam*(uSplit+uMorph);
    gl_FragColor=vec4(color,1.);
  }`

export const moonVertex = `
  varying vec3 vNorm;
  varying vec2 vUv;
  void main(){
    vUv=uv;
    vNorm=normalMatrix*normal;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
  }`

export const moonFragment =
  general +
  `
  varying vec3 vNorm;
  varying vec2 vUv;
  uniform vec3 tint;
  void main(){
    vec3 n=normalize(vNorm);
    float terrain=fbm(vUv*13.);
    float light=dot(n,normalize(vec3(-.79,.65,.26)))+(terrain-.5)*.55;
    float grain=hash(gl_FragCoord.xy);
    float v=pow(max(light+.08,0.),.67)*(.62+grain*.68+(terrain-.5)*1.3);
    v+=pow(1.-abs(n.z),2.)*(.18+grain*.2);
    gl_FragColor=vec4(tint*v+vec3(.023),1.);
  }`

export const dustVertex =
  general +
  `
  attribute vec4 info;
  varying float vAlpha,vG,vAscii;
  void main(){
    float radius=position.x;
    float angle=position.y+uTime*(.075+.05*info.z)*pow(radius,-1.45)+uSpin*2.;
    float depth=position.z;
    float scale=1.+uSplit*(info.x-.18)*.65+uMorph*info.z*.85;
    float x=cos(angle)*radius,z=sin(angle)*radius;
    float flutter=uSplit*(.2+.65*info.z)*sin(info.x*160.+uTime*2.7);
    vec3 p=vec3(x*scale,depth+flutter,z*scale);
    vec4 projected=projectionMatrix*modelViewMatrix*vec4(p,1.);
    vec2 delta=(projected.xy/projected.w*.5+.5)*uViewport-uCursor;
    float zone=uHover*exp(-dot(delta,delta)/(.062*uRadius*uRadius));
    vec2 swirl=mat2(-.68,.78,-.78,-.68)*delta*(.35+info.x);
    projected.xy+=zone*swirl*2./uViewport*projected.w;
    gl_Position=projected;
    gl_PointSize=max(1.,info.y*uPixel*clamp(uRadius/265.,.7,1.45)*(1.+uSplit*1.1)*clamp(8.5/max(.1,projected.w),.35,7.));
    float shadow=smoothstep(-1.65,.45,z+.3);
    vAlpha=(1.-uMorph*.93)*1.27*info.w*(.52+.58*shadow)*(.76+.24*sin(uTime*1.6+info.x*225.));
    vAscii=step(4.,info.y);
    vG=info.x;
  }`
export const dustFragment =
  general +
  `
  varying float vAlpha,vG,vAscii;
  void main(){
    float a=1.-smoothstep(.15,.5,length(gl_PointCoord-.5));
    if(vAscii>.5)a=glyph(vec2(gl_PointCoord.x,1.-gl_PointCoord.y),7.+floor(vG*25.));
    vec3 tint=mix(vec3(1.,.125,.003),vec3(1.,.47,.085),vG);
    if(vG>.955)tint=vec3(1.,.72,.42);
    gl_FragColor=vec4(tint,a*vAlpha);
  }`

export const bandVertex = `
  varying vec3 vPoint;
  void main(){
    vPoint=position;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
  }`

export const bandFragment =
  general +
  `
  varying vec3 vPoint;
  void main(){
    float r=length(vPoint.xz);
    float x=vPoint.x;
    float z=vPoint.z;
    float a=atan(z,x);
    float broad=exp(-abs(r-1.53)*8.);
    float variation=noise(vec2(r*80.,2.));
    float rings=noise(vec2(r*590.,1.));
    float arc=sin(21.*a-uTime*.25+r*280.)*.16+.84;
    float shade=.42+.58*smoothstep(-1.,1.,z+.2);
    float level=pow(variation,1.2)*(.25+.75*rings)*arc;
    float amp=smoothstep(1.23,1.34,r)*(1.-smoothstep(1.64,1.88,r));
    amp*=.34+.66*smoothstep(.009,.02,abs(r-1.62));
    float line1=1.-smoothstep(.0008,.0015+fwidth(r)*.65,abs(r-1.29));
    float line2=1.-smoothstep(.0005,.001+fwidth(r)*.6,abs(r-1.69));
    float line3=1.-smoothstep(.0001,.001+fwidth(r)*.5,abs(r-1.9));
    float alpha=(amp*level*1.1+broad*.21+line1*.75+line2*.68+line3*.41)*shade;
    gl_FragColor=vec4(1.,.205,.019,alpha*(1.-uSplit*.88)*(1.-uMorph));
  }`
