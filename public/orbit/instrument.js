// Entirely synthesised sound. No AudioContext is created before the first opt-in.
export function instrument(button, label) {
  let audio,
    bus,
    filter,
    on = false,
    pan,
    delay,
    wind,
    windTone,
    timeout
  function init() {
    audio = new AudioContext()
    bus = audio.createGain()
    bus.gain.value = 0
    filter = audio.createBiquadFilter()
    filter.type = 'lowpass'
    filter.frequency.value = 265
    pan = audio.createStereoPanner()
    filter.connect(pan).connect(bus).connect(audio.destination)
    delay = audio.createDelay(1)
    delay.delayTime.value = 0.433
    const feedback = audio.createGain()
    feedback.gain.value = 0.31
    delay.connect(feedback).connect(delay)
    feedback.connect(pan)
    const loop = audio.createBuffer(1, audio.sampleRate * 3, audio.sampleRate)
    const samples = loop.getChannelData(0)
    for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1
    const air = audio.createBufferSource()
    air.buffer = loop
    air.loop = true
    wind = audio.createGain()
    wind.gain.value = 0
    windTone = audio.createBiquadFilter()
    windTone.type = 'bandpass'
    windTone.Q.value = 0.58
    air.connect(windTone).connect(wind).connect(pan)
    air.start()
    ;[55, 82.41, 110.16, 164.81, 246.94, 329.63].forEach((freq, i) => {
      const osc = audio.createOscillator(),
        gain = audio.createGain(),
        lfo = audio.createOscillator(),
        depth = audio.createGain()
      osc.type = i < 3 ? 'sine' : 'triangle'
      osc.frequency.value = freq
      gain.gain.value = 0.055 / (i * 0.45 + 1)
      depth.gain.value = gain.gain.value * 0.64
      lfo.frequency.value = 0.065 + i * 0.023
      lfo.connect(depth).connect(gain.gain)
      lfo.start()
      osc.connect(gain).connect(filter)
      osc.start()
    })
  }
  function note(index) {
    if (!on) return
    const t = audio.currentTime
    const freq = [220, 293.66, 329.63, 440, 493.88, 659.26][index % 6]
    for (const k of [1, 1.5, 2.01]) {
      const sine = audio.createOscillator(),
        gain = audio.createGain()
      sine.frequency.value = freq * k
      gain.gain.setValueAtTime(0, t)
      gain.gain.linearRampToValueAtTime(0.052 / k, t + 0.055)
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 2.6 / k)
      sine.connect(gain)
      gain.connect(pan)
      gain.connect(delay)
      sine.start()
      sine.stop(t + 2.7)
    }
  }
  function update(s) {
    if (!on) return
    filter.frequency.setTargetAtTime(
      290 + s.split * 1220 + 120 * (1 - s.y),
      audio.currentTime,
      0.11
    )
    const speed = s.flight ? s.flight.speed * Math.min(1, Math.abs(s.flight.velocity) * 2.32) : 0
    wind.gain.setTargetAtTime(0.108 * speed * speed, audio.currentTime, 0.065)
    windTone.frequency.setTargetAtTime(
      135 + 685 * speed + 500 * (s.flight?.warp || 0),
      audio.currentTime,
      0.078
    )
    pan.pan.setTargetAtTime(
      s.x * 0.54 + (s.flight ? Math.sin(s.flight.t * 6.28) * 0.39 * speed : 0),
      audio.currentTime,
      0.1
    )
  }
  button.addEventListener('click', async () => {
    if (!audio) init()
    clearTimeout(timeout)
    if (audio.state !== 'running') await audio.resume()
    on = !on
    button.setAttribute('aria-pressed', String(on))
    label.textContent = on ? 'Sound on' : 'Sound off'
    bus.gain.setTargetAtTime(on ? 0.86 : 0, audio.currentTime, on ? 0.36 : 0.06)
    if (on) note(2)
    else
      timeout = setTimeout(() => {
        if (!on) audio.suspend()
      }, 450)
  })
  document.addEventListener('visibilitychange', () => {
    if (!on) return
    if (document.hidden) audio.suspend()
    else audio.resume().catch(() => {})
  })
  return { note, update }
}

// A small comet follows the pointer. Fast gestures shed symbols along the orbit.
export function comet(canvas) {
  const ctx = canvas.getContext('2d')
  let x = 0,
    y = 0,
    px = 0,
    py = 0,
    last = 0,
    visible = false,
    trail = []
  function move(ev) {
    if (ev.pointerType === 'touch' || ev.target.closest('a,button,#reader')) {
      last = 0
      return
    }
    const now = performance.now()
    if (now - last > 320) {
      x = ev.clientX
      y = ev.clientY
    }
    const dx = ev.clientX - px,
      dy = ev.clientY - py
    if (now - last < 120 && Math.hypot(dx, dy) > 3 && trail.length < 68) {
      trail.push({ x: px, y: py, dx: dx * 0.45, dy: dy * 0.45, t: now, k: Math.random() })
    }
    px = ev.clientX
    py = ev.clientY
    last = now
  }
  function paint(now, dpr, hide, pressed) {
    const age = now - last
    if (!last || age > 1000 || hide) {
      if (visible) {
        ctx.clearRect(0, 0, innerWidth, innerHeight)
        trail = []
        visible = false
      }
      return
    }
    visible = true
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.clearRect(0, 0, innerWidth, innerHeight)
    x += (px - x) * 0.26
    y += (py - y) * 0.26
    ctx.font = '12px Plex, monospace'
    ctx.fillStyle = ctx.strokeStyle = '#ff632e'
    trail = trail.filter((p) => now - p.t < 470)
    for (const p of trail) {
      const f = (now - p.t) / 470
      ctx.globalAlpha = (1 - f) * 0.87
      const u = p.x - p.dx * f + Math.cos(p.k * 61 + f * 3) * f * 31
      const v = p.y - p.dy * f + Math.sin(p.k * 61 + f * 3) * f * 31
      if (p.k > 0.69) ctx.fillText('01*#/:+'[Math.floor(p.k * 138) % 7], u, v)
      else ctx.fillRect(u, v, 1.8, 1.8)
    }
    ctx.globalAlpha = Math.min(1, (1000 - age) / 450)
    const a = now * 0.004,
      d = pressed ? 37 : 22
    ctx.save()
    ctx.translate(x, y)
    ctx.rotate(-0.43 + Math.sin(a * 0.5) * 0.24)
    ctx.lineWidth = 0.85
    ctx.beginPath()
    ctx.ellipse(0, 0, d, d * 0.47, 0, a, a + 3.82)
    ctx.stroke()
    ctx.beginPath()
    ctx.arc(Math.cos(a) * d, Math.sin(a) * d * 0.47, 2.8, 0, Math.PI * 2)
    ctx.fill()
    ctx.restore()
    ctx.globalAlpha = 1
  }
  return { move, paint }
}
