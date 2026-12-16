// One gesture chooses one destination. The same rail can be traversed in either direction.
export const clamp = (v, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v))
export function ease(a, b, x) {
  const u = clamp((x - a) / (b - a))
  return u * u * (3 - 2 * u)
}
export const mix = (a, b, u) => a + (b - a) * u
export const focus = 8.5,
  span = 22
export const palette = ['#ff5724', '#549bff', '#ffcd37', '#70dbe6', '#ff7640', '#e4a66c', '#ff6834']
export const stops = [
  ['Orbit', 'split', 'An interactive ASCII planet with rings of orange stardust'],
  ['BMW Group', 'expand', 'A floating blue and silver turbine with counter-rotating blades'],
  ['AI Is a Joke', 'slice', 'A spinning banana drawn with golden ASCII characters'],
  ['Centraal Beheer', 'snow', 'A lit cabin and pine trees inside a miniature snow globe'],
  ['Bouwmij Janssen', 'lift', 'An architectural model that opens floor by floor'],
  ['Vivafloors', 'ripple', 'A wave of interlocking wood slats'],
  ['HeySummon', 'unravel', 'A knot of light woven from thousands of signal paths'],
]

// Quintic motion has zero speed and acceleration at both ends.
export function route(t) {
  const d = t * t * t * (10 + t * (-15 + 6 * t))
  const center = ease(0, 0.37, t) * (1 - ease(0.63, 1, t))
  return {
    t,
    distance: d * span,
    center,
    speed: 16 * t * t * (1 - t) * (1 - t),
    opening: ease(0.19, 0.46, t),
    warp: ease(0.245, 0.43, t) * (1 - ease(0.56, 0.82, t)),
    incoming: ease(0.255, 0.825, t),
    roll: center * (0.42 + 0.2 * Math.sin(t * 7 - 1.4)),
    exit: ease(0.0, 0.225, t),
    enter: ease(0.735, 1, t),
  }
}

export function navigatorFor(state, { reduced, blocked, onLaunch, onLand }) {
  let trip = null,
    queue = null,
    boost = 0,
    lastWheel = -Infinity,
    lastDirection = 0
  let total = 0,
    consumed = false
  const wrap = (i) => (i + stops.length) % stops.length
  function select(index, dir = 1) {
    const dest = wrap(index)
    if (trip) {
      if (dest === trip.to || dest === trip.from) {
        trip.goal = dest === trip.to ? 1 : 0
        queue = null
      } else queue = { dest, dir }
      return
    }
    const start = state.index
    if (dest === start) return
    if (reduced.matches) {
      state.index = dest
      onLand(dest)
      return
    }
    trip =
      dir > 0 ? { from: start, to: dest, t: 0, goal: 1 } : { from: dest, to: start, t: 1, goal: 0 }
    trip.velocity = 0

    onLaunch(dest)
  }
  function step(dir) {
    if (trip) {
      // A reversal decelerates before changing direction. Ignore the tail of a flick.
      if (trip.goal !== (dir > 0 ? 1 : 0)) {
        trip.goal = dir > 0 ? 1 : 0
        queue = null
        boost = 0
      } else boost = Math.min(0.32, boost + 0.09)
    } else select(state.index + dir, dir)
  }
  function wheel(e) {
    if (e.ctrlKey || e.metaKey || blocked() || Math.abs(e.deltaY) < Math.abs(e.deltaX) || !e.deltaY)
      return
    e.preventDefault()
    const delta = e.deltaY * (e.deltaMode === 1 ? 20 : e.deltaMode === 2 ? innerHeight : 1)
    const dir = Math.sign(delta)
    const now = performance.now(),
      gap = now - lastWheel
    const fresh = gap > 155 || dir !== lastDirection
    lastWheel = now
    lastDirection = dir
    if (fresh) {
      total = 0
      consumed = false
    }
    total += Math.abs(delta)
    if (total < 6) return
    if (!trip && consumed) return
    consumed = true
    step(dir)
  }
  window.addEventListener('wheel', wheel, { passive: false })
  function tick(dt) {
    if (!trip) return
    const dir = trip.goal ? 1 : -1
    boost *= Math.exp(-dt * 2.9)
    trip.velocity += ((dir * (1 + boost)) / 2.32 - trip.velocity) * (1 - Math.exp(-dt * 15))
    trip.t = clamp(trip.t + trip.velocity * dt)
    if (reduced.matches) trip.t = trip.goal
    state.flight = { ...route(trip.t), from: trip.from, to: trip.to, velocity: trip.velocity }
    if (trip.t === trip.goal) {
      state.index = trip.goal === 1 ? trip.to : trip.from
      trip = null
      boost = 0
      state.flight = null
      onLand(state.index)
      if (queue) {
        const { dest, dir } = queue
        queue = null
        select(dest, dir)
      }
    }
  }
  return {
    select,
    step,
    tick,
    get busy() {
      return !!trip
    },
  }
}
