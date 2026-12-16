import { instrument, comet } from './instrument.js'
import { stops, navigatorFor, ease, palette } from './journey.js'
import { portfolio, work } from './portfolio.js'
import { createSpace, posters } from './space.js'
import { random } from './materials.js'
const $ = (q) => document.querySelector(q)
let stage = $('#stage')
const body = document.body,
  sky = $('#sky'),
  trail = $('#trail')
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const state = {
  mx: 0,
  my: 0,
  hover: 0,
  x: 0,
  y: 0,
  rotations: stops.map(() => 0),
  time: 0,
  spin: 0,
  tilt: 0,
  split: 0,
  flight: null,
  index: 0,
  page: 0,
}
const target = { mx: 0, my: 0, hover: 0, x: 0, y: 0, tilt: 0, split: 0, page: 0 }
let w, h, pixel, cx, cy, r, space
try {
  space = createSpace(stage)
} catch (e) {
  const clean = stage.cloneNode(false)
  stage.replaceWith(clean)
  stage = clean
  space = posters(stage)
}

function starfield() {
  const ctx = sky.getContext('2d')
  let rand = random(739)
  ctx.setTransform(pixel, 0, 0, pixel, 0, 0)
  const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, r * 1.94)
  glow.addColorStop(0, '#2b221d')
  glow.addColorStop(0.52, '#131111')
  glow.addColorStop(0.86, '#090909')
  glow.addColorStop(1, '#080808')
  ctx.fillStyle = glow
  ctx.fillRect(0, 0, w, h)
  const grain = document.createElement('canvas')
  grain.width = grain.height = 240
  const g = grain.getContext('2d')
  const im = g.createImageData(240, 240)
  for (let i = 0; i < im.data.length; i += 4) {
    im.data[i] = im.data[i + 1] = im.data[i + 2] = rand() > 0.5 ? 0 : 255
    im.data[i + 3] = Math.floor(rand() * 6)
  }
  g.putImageData(im, 0, 0)
  ctx.fillStyle = ctx.createPattern(grain, 'repeat')
  ctx.fillRect(0, 0, w, h)
  for (let i = 0; i < (w * h) / 1020; i++) {
    const x = rand() * w,
      y = rand() * h,
      k = rand() ** 5
    const a = rand() ** 2 * 0.79 + 0.09
    ctx.fillStyle = rand() < 0.086 ? '#ff602c' : '#fffefa'
    ctx.globalAlpha = a * (x < cx - r * 1.12 ? 0.7 : 1)
    ctx.beginPath()
    ctx.arc(x, y, 0.27 + k * 0.81, 0, Math.PI * 2)
    ctx.fill()
  }
  for (const [x, y, size, alpha] of [
    [0.147, 0.238, 4, 0.85],
    [0.383, 0.157, 3, 0.65],
    [0.889, 0.772, 4.2, 0.96],
    [0.556, 0.822, 2.7, 0.64],
    [0.937, 0.307, 2.6, 0.89],
    [0.05, 0.746, 2, 0.77],
    [0.304, 0.801, 2, 0.75],
  ]) {
    ctx.fillStyle = '#fffcf4'
    ctx.globalAlpha = alpha
    ctx.save()
    ctx.translate(w * x, h * y)
    ctx.beginPath()
    ctx.moveTo(-size, 0)
    for (let i = 0; i < 4; i++) {
      ctx.quadraticCurveTo(0, 0, 0, -size * 1.24)
      ctx.rotate(Math.PI / 2)
    }
    ctx.fill()
    ctx.restore()
  }
  ctx.globalAlpha = 1
}
function resize() {
  w = innerWidth
  h = innerHeight
  pixel = Math.min(devicePixelRatio, 2, Math.max(1, Math.sqrt(4.5e6 / (w * h))))
  for (let c of [sky, trail]) {
    c.width = w * pixel
    c.height = h * pixel
  }
  ;({ cx, cy, r } = space.resize(w, h, pixel))
  starfield()
}
addEventListener('resize', resize)
stage.addEventListener('webglcontextrestored', () => {
  previousStill = null
  resize()
})
resize()
const sound = instrument($('#sound'), $('#soundText')),
  cursor = comet(trail)
let last = performance.now(),
  down = null,
  velocity = 0,
  keyboard = false,
  previousStill = null
const descriptions = [
  'A live chat widget for BMW customers around the world, and the tools behind it for the teams who run it.',
  'Give Uncle AI a topic and see if he can make you laugh. A first experiment with ChatGPT, built with friends in 2022.',
  'A Christmas greeting you can play. I built this little browser game with the creative team at Emotion.',
  'An independent designer and I built this Dutch construction company’s website in Drupal in 2017.',
  'I built and maintained an international flooring shop in WooCommerce, from the storefront to its marketing automation.',
  'I built a way for AI agents to ask people for help. The service is offline, but you can still explore how it worked.',
]
const titles = [
  '',
  'BMW Group',
  'AI Is a Joke',
  'Centraal<span> </span><br>Beheer',
  'Bouwmij<span> </span><br>Janssen',
  'Vivafloors',
  'HeySummon',
]
const home = $('#home'),
  destination = $('#destination')
$('#badge').append($('.spark').cloneNode(true))
let displayed = -1
function present(i) {
  if (displayed === i) return
  displayed = i
  body.dataset.scene = String(i)
  body.style.setProperty('--accent', palette[i])
  home.hidden = i !== 0
  destination.hidden = i === 0
  if (i) {
    const [, type, , url, action] = work[i - 1]
    $('#kind').textContent = type
    $('#projectTitle').innerHTML = titles[i]
    $('#description').textContent = descriptions[i - 1]
    $('#visit').href = url
    $('#visit').setAttribute('aria-label', action + ' · ' + stops[i][0])
    $('#visit span').textContent = action
  }
  $('#number').textContent = String(i + 1).padStart(2, '0')
  $('.scale i').style.transform = 'translateX(' + i * 100 + '%)'
  $('#worldName').textContent = stops[i][0]
  $('#gesture').textContent = stops[i][1]
  stage.setAttribute('aria-label', stops[i][2])
}
function blocked() {
  return body.classList.contains('menu-open') || target.page > 0
}
const journey = navigatorFor(state, {
  reduced,
  blocked,
  onLaunch() {
    endDrag()
    target.split = target.tilt = target.hover = 0
    keyboard = false
    velocity = 0
    body.classList.add('flying')
    destination.inert = true
  },
  onLand(i) {
    present(i)
    body.classList.remove('flying')
    destination.inert = blocked()
    state.spin = state.rotations[i]
    velocity = 0
    state.tilt = target.tilt = 0
    home.removeAttribute('style')
    destination.removeAttribute('style')
    stage.removeAttribute('style')
    $('#sky').style.transform = ''
    $('header').style.opacity = $('footer').style.opacity = ''
    sound.note(i + 1)
  },
})
function flightUI(f) {
  const progress = f.t < 0.5 ? 1 - f.exit : f.enter
  present(f.t < 0.5 ? f.from : f.to)
  const title = displayed ? destination : home
  title.style.setProperty('--shown', progress)
  title.style.setProperty('--travel', (1 - progress) * (f.t < 0.5 ? -1 : 1))
  const ui = 1 - ease(0.05, 0.32, f.t) * (1 - ease(0.68, 0.97, f.t))
  $('header').style.opacity = $('footer').style.opacity = ui
  stage.style.setProperty('--opening', f.center)
  sky.style.transform = 'scale(' + (1 + 0.34 * f.speed) + ') rotate(' + -f.roll * 0.4 + 'rad)'
}
present(0)
$('#next').addEventListener('click', () => journey.step(1))
$('#prev').addEventListener('click', () => journey.step(-1))
window.addEventListener('keydown', (e) => {
  if (blocked() || e.altKey || e.ctrlKey || e.metaKey) return
  if (['ArrowRight', 'ArrowDown', 'PageDown', 'ArrowLeft', 'ArrowUp', 'PageUp'].includes(e.key)) {
    e.preventDefault()
    journey.step(['ArrowRight', 'ArrowDown', 'PageDown'].includes(e.key) ? 1 : -1)
  }
  if (e.key === 'Home') journey.select(0, -1)
  if (e.key === 'End') journey.select(stops.length - 1)
  if (e.code === 'Space' && !e.target.closest('button,a') && !journey.busy) {
    e.preventDefault()
    if (!keyboard) sound.note(state.index + 3)
    target.split = 1
    keyboard = true
  }
})
window.addEventListener('keyup', (e) => {
  if (e.code === 'Space' && keyboard) {
    target.split = 0
    keyboard = false
  }
})
portfolio({
  select: journey.select,
  setPage(open) {
    target.page = open ? 1 : 0
    if (open) {
      endDrag()
      keyboard = false
      target.split = 0
    }
  },
})
function frame(now) {
  const dt = Math.max(0.001, Math.min(0.045, (now - last) / 1e3))
  last = now
  state.time += reduced.matches ? 0 : dt
  for (const key of ['x', 'y', 'tilt', 'split', 'page', 'hover', 'mx', 'my']) {
    state[key] +=
      (target[key] - state[key]) *
      (1 - Math.exp(-dt * (key === 'mx' || key === 'my' ? 22 : key === 'split' ? 5.8 : 5)))
  }
  if (!down) {
    state.spin += velocity * dt
    velocity *= Math.exp(-dt * 3.1)
  }
  if (reduced.matches) velocity = 0
  if (!journey.busy) state.rotations[state.index] = state.spin
  journey.tick(dt)
  if (state.flight) {
    flightUI(state.flight)
  }
  const stillKey = reduced.matches
    ? [
        state.index,
        w,
        h,
        state.spin,
        ...['split', 'page', 'tilt', 'x', 'y', 'hover'].map((q) => Math.round(state[q] * 1e3)),
      ].join('/')
    : null
  if (!reduced.matches || stillKey !== previousStill) space.draw(state)
  previousStill = stillKey
  cursor.paint(now, pixel, reduced.matches || blocked() || journey.busy, down || keyboard)
  sound.update(state)
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
window.addEventListener('pointermove', (ev) => {
  if (!reduced.matches) {
    if (!journey.busy) cursor.move(ev)
    const mx = ev.clientX / w,
      my = ev.clientY / h
    if (state.hover < 0.005) {
      state.mx = mx
      state.my = my
    }
    target.mx = mx
    target.my = my
    target.hover = !journey.busy && ev.target === stage ? 1 : 0
    target.x = (ev.clientX / w) * 2 - 1
    target.y = (ev.clientY / h) * 2 - 1
  }
  if (!down || ev.pointerId !== down.id) return
  const dx = ev.clientX - down.x,
    dy = ev.clientY - down.y
  let tx = ev.clientX - down.startX,
    ty = ev.clientY - down.startY
  if (down.touch && !down.mode && Math.hypot(tx, ty) > 7) {
    down.mode = Math.abs(ty) > Math.abs(tx) * 1.1 ? 'swipe' : 'spin'
    clearTimeout(down.timer)
    if (down.mode === 'spin' && !journey.busy) target.split = 1
  }
  if (down.mode === 'swipe') {
    if (Math.abs(ty) > Math.min(46, h * 0.057)) {
      endDrag()
      journey.step(ty < 0 ? 1 : -1)
    }
    return
  }
  if (journey.busy || !down.mode) return
  const dt = Math.max(9, ev.timeStamp - down.t)
  state.spin -= dx / (r * 4.4)
  velocity = Math.max(-0.93, Math.min(0.93, ((-dx / (r * 4.4)) * 1000) / dt))
  target.tilt = Math.max(-1.25, Math.min(1.25, target.tilt + dy / (r * 1.5)))
  down.x = ev.clientX
  down.y = ev.clientY
  down.t = ev.timeStamp
})
stage.addEventListener('pointerdown', (ev) => {
  if (down || blocked() || ev.button !== 0) return
  const touch = ev.pointerType === 'touch'
  if (journey.busy && !touch) return
  stage.setPointerCapture(ev.pointerId)
  down = {
    id: ev.pointerId,
    x: ev.clientX,
    y: ev.clientY,
    t: ev.timeStamp,
    startX: ev.clientX,
    startY: ev.clientY,
    touch,
    mode: touch ? '' : 'spin',
  }
  function press() {
    if (!down || down.mode === 'swipe' || journey.busy) return
    body.classList.add('dragging')
    sound.note(state.index + 3)
    target.split = 1
  }
  velocity = 0
  if (touch) down.timer = setTimeout(press, 210)
  else press()
})
function endDrag() {
  if (!down) return
  clearTimeout(down.timer)
  if (performance.now() - down.t > 90) velocity = 0
  down = null
  target.split = 0
  target.tilt = 0
  target.hover = 0
  body.classList.remove('dragging')
}
stage.addEventListener('lostpointercapture', endDrag)
window.addEventListener('blur', () => {
  endDrag()
  keyboard = false
  target.split = target.hover = 0
})
reduced.addEventListener('change', () => {
  target.hover = target.x = target.y = 0
})
document.addEventListener('pointerleave', () => {
  target.x = target.y = target.hover = 0
})
