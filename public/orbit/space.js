import { sculpture } from './sculptures.js'
import { passage, colorOf } from './passage.js'
import { palette, focus, span, ease, mix, clamp } from './journey.js'
import * as T from './lib/three.js'
import {
  planetVertex,
  planetFragment,
  moonVertex,
  moonFragment,
  dustVertex,
  dustFragment,
  bandVertex,
  bandFragment,
  noiseMap,
  makeAtlas,
  slices,
  random,
} from './materials.js'

function dust(count) {
  const rand = random(442)
  const pos = [],
    info = []
  const belts = [
    [1.28, 0.014],
    [1.365, 0.037],
    [1.485, 0.088],
    [1.59, 0.01],
    [1.68, 0.041],
    [1.845, 0.004],
  ]
  for (let j = 0; j < count; j++) {
    const [center, spread] = belts[Math.floor(rand() * belts.length)]
    const halo = rand() < 0.215
    const r = halo ? 1.13 + rand() ** 1.5 * 1.04 : center + spread * (rand() + rand() - 1)
    const y = halo
      ? (rand() - 0.5) * (0.014 + 0.35 * rand() ** 4)
      : (rand() - 0.5) * (0.008 + 0.061 * rand() ** 4)
    const hero = halo && rand() > 0.971
    const size = hero ? 5 + rand() * 5 : 0.5 + rand() ** 4 * (halo ? 2.2 : 1.6)
    pos.push(r, rand() * Math.PI * 2, y)
    info.push(rand(), size, rand(), 0.18 + rand() ** 2 * 0.78)
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  geo.setAttribute('info', new T.Float32BufferAttribute(info, 4))
  return geo
}

function orbitalTrack(radius, color, opacity) {
  const points = []
  for (let i = 0; i <= 720; i++) {
    const angle = (Math.PI * i) / 360
    points.push(Math.cos(angle) * radius, 0, Math.sin(angle) * radius)
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(points, 3))
  return new T.Line(
    geo,
    new T.LineBasicMaterial({ color, opacity, transparent: true, depthWrite: false })
  )
}

function layout(w, h) {
  const portrait = h >= w,
    phone = w / h <= 0.75
  if (portrait) {
    return {
      r: Math.min(w * (phone ? 0.36 : 0.29), h * (w < 721 ? 0.211 : 0.191)),
      cx: w * (phone ? 0.56 : 0.603),
      cy: h * (phone ? 0.328 : 0.32),
    }
  }
  return { r: Math.min(w * 0.208, h * 0.341), cx: w * 0.707, cy: h * 0.477 }
}

// Rendered frames from the same shaders, for browsers without WebGL 2.
export function posters(canvas) {
  const ctx = canvas.getContext('2d')
  let r,
    cx,
    cy,
    pixel,
    cache = [],
    latest
  function resize(w, h, dpr) {
    pixel = dpr
    canvas.width = w * dpr
    canvas.height = h * dpr
    ;({ r, cx, cy } = layout(w, h))
    return { r, cx, cy }
  }
  const rand = random(55)
  const streaks = Array.from({ length: 820 }, () => [
    rand() * Math.PI * 2,
    0.53 + rand() * 2.2,
    1.4 - rand() * 14,
    0.18 + rand() * 0.83,
  ])
  function draw(state) {
    latest = state
    const { x, y, page, index, split, flight: f } = state
    const c = f?.center || 0
    const ox = mix(cx + r * (x * 0.055 + page * 0.68), innerWidth * 0.5, c)
    const oy = mix(cy + r * y * 0.047, innerHeight * 0.5, c)
    ctx.setTransform(pixel, 0, 0, pixel, 0, 0)
    ctx.clearRect(0, 0, innerWidth, innerHeight)
    ctx.translate(ox, oy)
    ctx.rotate(-(f?.roll || 0))
    function render(id, size, gate = 0) {
      const j = id * 2
      for (let i = j; i <= j + 1; i++) {
        if (cache[i]) continue
        const img = new Image()
        img.onload = () => {
          img.ready = true
          draw(latest)
        }
        cache[i] = img
        img.src = new URL(`./posters/${i}.webp`, import.meta.url).href
      }
      if (size < 0.01 || gate > Math.hypot(innerWidth, innerHeight)) return
      ctx.save()
      if (gate > 0) {
        ctx.beginPath()
        ctx.rect(-innerWidth * 2, -innerHeight * 2, innerWidth * 4, innerHeight * 4)
        ctx.moveTo(gate, 0)
        ctx.arc(0, 0, gate, 0, 2 * Math.PI)
        ctx.clip('evenodd')
      }
      const angle = f ? state.rotations[id] : state.spin
      ctx.rotate(x * 0.077 + angle * 2.7)
      const width = (r * size * (1 - 0.1 * page)) / 0.208
      for (let i = j; i <= j + 1; i++)
        if (cache[i].ready) {
          ctx.globalAlpha = i === j ? 1 - split : split
          if (ctx.globalAlpha > 0)
            ctx.drawImage(cache[i], -width / 2, -width / 3, width, (width * 2) / 3)
        }
      ctx.restore()
    }
    if (!f) {
      render(index, 1)
      return
    }
    const distance = focus - f.distance
    render(f.to, (f.incoming * focus) / (span + distance))
    ctx.save()
    for (const [a, rad, z, k] of streaks) {
      const d = distance - z
      if (d < 0.45 || d > 15) continue
      const factor = (rad * focus * r) / d
      const xx = factor * Math.cos(a),
        yy = factor * Math.sin(a)
      ctx.globalAlpha = 0.92 * f.warp * k
      ctx.strokeStyle = k > 0.94 ? '#fdfaf2' : palette[z < -5 ? f.to : f.from]
      ctx.beginPath()
      ctx.moveTo(xx, yy)
      ctx.lineTo(xx * (1 + 0.9 / d), yy * (1 + 0.9 / d))
      ctx.stroke()
    }
    ctx.restore()
    if (distance > 0.01) render(f.from, focus / distance, (r * f.opening ** 2 * focus) / distance)
  }
  return { resize, draw }
}

export function createSpace(canvas) {
  // Use the lighter 2D journey if the browser reports a major GPU performance caveat.
  const settings = {
    alpha: true,
    antialias: true,
    powerPreference: 'high-performance',
    failIfMajorPerformanceCaveat: true,
  }
  const context = canvas.getContext('webgl2', settings)
  if (!context) return posters(canvas)
  const renderer = new T.WebGLRenderer({ canvas, context, ...settings })
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(22, 1, 0.024, 60)
  const atlas = makeAtlas(),
    noise = noiseMap(),
    fly = passage(scene, atlas)
  const worlds = []
  let w, h, r, cx, cy, ratio
  function build(index) {
    const root = new T.Group(),
      equator = new T.Group()
    const uniforms = {
      uTime: { value: 0 },
      uPixel: { value: 1 },
      uRadius: { value: 260 },
      uSpin: { value: 0 },
      uOrigin: { value: new T.Vector2() },
      uAim: { value: new T.Vector2() },
      uCursor: { value: new T.Vector2() },
      uHover: { value: 0 },
      uDepth: { value: focus },
      uGateColor: { value: colorOf(index) },
      uLens: { value: new T.Vector4() },
      uGate: { value: 0 },
      uViewport: { value: new T.Vector2() },
      uSplit: { value: 0 },
      uMorph: { value: 0 },
      uRand: { value: noise },
      uAtlas: { value: atlas },
    }
    const makeMat = (vertexShader, fragmentShader, options = {}) =>
      new T.ShaderMaterial({ vertexShader, fragmentShader, uniforms, ...options })
    let object = null
    if (index === 0) {
      root.add(equator)
      const globe = new T.Mesh(slices(), makeMat(planetVertex, planetFragment))
      const glow = { depthWrite: false, transparent: true, blending: T.AdditiveBlending }
      const plane = new T.PlaneGeometry(5, 5)
      plane.rotateX(-Math.PI / 2)
      const rings = new T.Mesh(
        plane,
        makeMat(bandVertex, bandFragment, { ...glow, side: T.DoubleSide, forceSinglePass: true })
      )
      const particles = new T.Points(
        dust(innerWidth < 680 ? 30000 : 60000),
        makeMat(dustVertex, dustFragment, glow)
      )
      rings.renderOrder = 2
      particles.renderOrder = 3
      equator.add(globe, particles, rings)
      for (const [rad, alpha] of [
        [1.168, 0.3],
        [1.24, 0.15],
        [1.795, 0.3],
        [2.12, 0.25],
        [2.16, 0.11],
        [2.58, 0.18],
      ])
        equator.add(orbitalTrack(rad, 0xff682a, alpha))
    } else {
      object = sculpture(index, uniforms)
      root.add(object)
    }
    const tracks = []
    function satellite(radius, tilt, angle, a, speed, size, tint, opacity) {
      const group = new T.Group()
      const sphere = new T.Mesh(
        new T.SphereGeometry(size, 48, 32),
        makeMat(moonVertex, moonFragment, { uniforms: { ...uniforms, tint: { value: tint } } })
      )
      const line = orbitalTrack(radius, 0xeee9e4, opacity)
      group.add(line, sphere)
      root.add(group)
      tracks.push({ group, sphere, radius, a, speed, tilt, angle, line, opacity })
    }
    const gray = new T.Vector3(1.06, 1.055, 1.03)
    satellite(1.72, 0.6, -0.43, Math.PI + 0.24, 0.041, 0.108, gray, 0.32)
    satellite(1.43, 0.68, -0.71, 0.41, 0.062, 0.047, colorOf(index).multiplyScalar(1.38), 0.17)
    satellite(2.22, 0.39, 0.49, 2.52, -0.027, 0.023, gray, 0.17)
    satellite(1.2, 0.415, 0.78, 0.8, -0.044, 0.019, gray, 0.13)
    root.visible = false
    scene.add(root)
    function update(s, z, size, open, X, Y) {
      if (s.flight) s = { ...s, spin: s.rotations[index] }
      const { x, y, time, spin, tilt, split, page } = s
      const depth = camera.position.z - z
      root.visible = size > 0.001 && depth > -2.68
      if (!root.visible) return
      root.position.z = z
      root.scale.setScalar(size * (1 - 0.1 * page - 0.154 * split))
      const u = uniforms
      u.uRadius.value = r
      u.uPixel.value = ratio
      u.uDepth.value = depth
      u.uViewport.value.set(w, h)
      u.uLens.value.set(X, h - Y, ratio, r)
      u.uGate.value = (0.96 * open * open * focus) / Math.max(0.5, depth)
      u.uOrigin.value.set(X, h - Y)
      u.uAim.value.set(x, y)
      u.uCursor.value.set(s.mx * w, h - s.my * h)
      u.uHover.value = s.hover * (1 - page) * (s.flight ? 1 - s.flight.center : 1)
      u.uTime.value = time
      u.uSpin.value = spin + time * 0.009
      u.uSplit.value = split
      u.uMorph.value = open
      if (!index) {
        equator.rotation.set(
          (0.196 + y * 0.09 + tilt * 0.46 + 0.019 * Math.sin(time * 0.4)) * (1 - open),
          0,
          0.386 + x * 0.086 + tilt * 0.14 + open * 0.27,
          'ZXY'
        )
        for (const child of equator.children) if (child.isLine) child.visible = open < 0.94
      } else object.update(s)
      tracks.forEach(({ group, sphere, radius, a, speed, tilt: t, angle, line, opacity }, i) => {
        group.rotation.set(t - y * 0.11 + tilt * 0.32, 0, angle + x * 0.077 + tilt * 0.23, 'ZXY')
        const theta = a + speed * time + spin * (i % 2 === 0 ? 1 : -1) * 3.3
        sphere.position.set(Math.cos(theta) * radius, 0, Math.sin(theta) * radius)
        sphere.rotation.y = theta * 2
        line.material.opacity = opacity * (1 - open)
      })
    }
    worlds[index] = { root, update }
    return worlds[index]
  }
  const get = (i) => worlds[i] || build(i)
  get(0)
  function resize(width, height, pixel) {
    w = width
    h = height
    ratio = pixel
    renderer.setPixelRatio(ratio)
    renderer.setSize(w, h, false)
    ;({ r, cx, cy } = layout(w, h))
    camera.fov = (Math.atan(h / (2 * r * focus)) * 360) / Math.PI
    camera.aspect = w / h
    camera.updateProjectionMatrix()
    return { cx, cy, r }
  }
  // An off-axis frustum preserves the typography's negative space at each stop.
  // Both objects occupy the same scene throughout the passage. No camera cut.
  function draw(state) {
    const { x, y, time, split, page, index, flight: f } = state
    const center = f?.center || 0
    const X = mix(cx + r * (x * 0.055 + page * 0.68), w * 0.5, center)
    const Y = mix(cy + r * (y * 0.047 + 0.063 * split), h * 0.5, center)
    camera.setViewOffset(w, h, w / 2 - X, h / 2 - Y, w, h)
    camera.position.set(
      center * 0.07 * Math.sin((f?.t || 0) * 13),
      center * 0.057 * Math.cos((f?.t || 0) * 15),
      focus - (f?.distance || 0)
    )
    camera.rotation.z = f?.roll || 0
    for (const world of worlds) if (world) world.root.visible = false
    if (f) {
      get(f.from).update(state, 0, 1, f.opening, X, Y)
      get(f.to).update(state, -span, f.incoming, 0, X, Y)
    } else get(index).update(state, 0, 1, 0, X, Y)
    fly(f, time, ratio)
    renderer.render(scene, camera)
  }
  // Compile materials and upload the next geometry before the first fly-through.
  let pending = 1
  function prepare() {
    if (pending >= palette.length) return
    const next = get(pending++)
    if (renderer.compileAsync) renderer.compileAsync(next.root, camera, scene).catch(() => {})
    setTimeout(prepare, 120)
  }
  setTimeout(prepare, 340)
  return { resize, draw }
}
