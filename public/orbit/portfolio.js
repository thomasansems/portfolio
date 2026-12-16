const email = 'me@thomasansems.nl'
const social = `<a href="https://github.com/thomasansems" target="_blank" rel="noopener">GitHub</a>
<a href="https://www.linkedin.com/in/thomas-ansems-16214319/" target="_blank" rel="noopener">LinkedIn</a>`
export const work = [
  [
    'BMW Group',
    'Live chat',
    'I developed the customer chat widget and the internal tool for managing it. I also worked on accessibility across devices, so more people could use the same service.',
    'https://www.bmw.co.uk',
    'BMW UK',
    '/static/images/bmw-website-live-chat.jpg',
  ],
  [
    'AI Is a Joke',
    'Generative AI',
    'In December 2022 a few friends and I gave ChatGPT its first gig as a stand-up comedian. Give Uncle AI a topic and see if you get a laugh.',
    'https://www.aiisajoke.com',
    'Try a joke',
    '/static/images/aiisajoke.jpg',
  ],
  [
    'Centraal Beheer',
    'Interactive experience',
    'I worked with the creative team at Emotion on a digital Christmas experience. We used PixiJS to turn a holiday greeting into a little browser game.',
    'https://www.youtube.com/watch?v=0_qohgK7e6A',
    'Watch the film',
    '/static/images/kersthuis-centraalbeheer.jpg',
  ],
  [
    'Bouwmij Janssen',
    'Web development',
    'I worked with an independent designer to build this construction company’s website in Drupal in 2017.',
    'https://www.bouwmij-janssen.nl/',
    'Bouwmij Janssen',
    '/static/images/corporate-website-bouwmijjanssen.jpg',
  ],
  [
    'Vivafloors',
    'E-commerce',
    'I built and maintained the international WooCommerce store and worked on its marketing automation.',
    'https://www.vivafloors.nl',
    'Visit Vivafloors',
    '/static/images/woocommerce-vivafloors.jpg',
  ],
  [
    'HeySummon',
    'AI infrastructure',
    'I built HeySummon so AI agents could ask human experts for help and pick up where they left off. The service is now offline.',
    '/blog/from-bmw-engineer-to-platform-builder',
    'Read the story',
    '/static/images/heysummon.jpg',
  ],
]
const experiments = [
  [
    'In orbit',
    'Three.js · GLSL',
    'Spin a planet built from characters. Hold it to slice through the cloud bands and scatter its rings.',
    0,
    'Play',
    '/orbit/posters/0.webp',
  ],
  [
    'Tangled light',
    'Three.js · GLSL',
    'Threads of light trace a trefoil knot. Pull it apart and watch each thread find its way back.',
    6,
    'Play',
    '/orbit/posters/12.webp',
  ],
  [
    'ASCII Banana',
    'Three.js · ASCII',
    'My 2023 experiment, back in zero gravity. Hold the banana to cut it into slices.',
    2,
    'Play',
    '/static/images/ascii-banana.png',
  ],
  [
    'He never stopped dancing',
    '2025',
    'An experiment with movement, shaders and a dancer on a loop.',
    'https://dd-dancemoves.vercel.app/',
    'Open experiment',
    '/static/images/dancemoves-2025.png',
  ],
  [
    'It’s not what you think',
    '2024',
    'A retro composition in primary shapes. Move the pointer and see what the flat planes are hiding.',
    'https://experment-retro-sphere-etc.vercel.app/',
    'Open experiment',
    '/static/images/retro-artpiece.png',
  ],
  [
    'Forgot the disco ball?',
    '2022',
    'A pocket-sized disco ball made with Three.js.',
    'https://d-dance-discoball.vercel.app/',
    'Open experiment',
    '/static/images/discoball.jpg',
  ],
]
const writing = [
  ['Why I built an n8n skill for OpenClaw', 'Mar 2026', 'why-i-built-an-n8n-skill-for-openclaw'],
  [
    'The AI revolution that’s still not for everyone',
    'Jan 2026',
    'clawdbot-ai-revolution-not-for-everyone',
  ],
  ['How a personal AI assistant changed my daily life', 'Jan 2026', 'octo-personal-ai-assistant'],
]
const list = (rows) =>
  rows
    .map(
      ([title, type, text, href, action, image], i) => `
  <details class="row" name="project">
    <summary><img src="${image}" alt="" loading="lazy" decoding="async" width="104" height="62"><span class="title">${title}</span><span class="meta">${type}</span><span class="plus" aria-hidden="true"></span></summary>
    <article><p>${text}</p>
      <div class="links">${
        rows === work ? `<button data-scene="${i + 1}">Fly to project</button>` : ''
      }${
        typeof href === 'number'
          ? `<button data-scene="${href}">${action} ${title}</button>`
          : `<a href="${href}" target="_blank" rel="noopener">${action}</a>`
      }</div>
    </article>
  </details>`
    )
    .join('')
const pages = {
  work: `<h2>Selected work</h2>${list(
    work
  )}<div class="links"><a href="/projects">All projects</a></div>`,
  experiments: `<h2>Experiments</h2>${list(
    experiments
  )}<div class="links"><a href="/experiment">Experiment archive</a></div>`,
  about: `<h2 class="about-title">About<img class="portrait" src="/static/images/me.jpeg" alt="Thomas Ansems" width="96" height="96"></h2>
  <p class="lead">As a kid I wanted to be an architect. These days I design systems for AI agents and build strange little worlds in the browser.</p>
  <p>I’m Thomas Ansems, a full-stack engineer based in the Netherlands. I’ve built live chat for BMW and a Christmas game for Centraal Beheer. After hours, I play with light, motion and the occasional ASCII banana.</p>
  <div class="links"><a href="#contact">Get in touch</a>${social}</div>
  <h3 class="subhead">Writing</h3>
  ${writing
    .map(
      ([title, date, path]) =>
        `<div class="row"><a href="/blog/${path}" target="_blank" rel="noopener"><h3>${title}</h3><span class="meta">${date}</span></a></div>`
    )
    .join('')}
  <div class="links"><a href="/blog" target="_blank" rel="noopener">All writing</a><a href="/nl" lang="nl" hreflang="nl">Nederlands</a></div>`,
  contact: `<h2>Get in touch</h2><a href="mailto:${email}" class="email">${email}</a>
  <div class="links"><button id="copy" aria-live="polite">Copy email</button>${social}</div>`,
}
export function portfolio({ setPage, select }) {
  const body = document.body,
    menu = document.querySelector('#menu')
  const reader = document.querySelector('#reader'),
    content = document.querySelector('#content')
  const links = document.querySelectorAll('nav a')
  function mobile(open) {
    body.classList.toggle('menu-open', open)
    menu.setAttribute('aria-expanded', String(open))
    menu.setAttribute('aria-label', open ? 'Close menu' : 'Open menu')
    reader.inert = open
    document.querySelector('#destination').inert = open || !reader.hidden
    document.querySelector('footer').inert = open || !reader.hidden
  }
  function show() {
    const key = location.hash.slice(1)
    const page = Object.hasOwn(pages, key) ? key : ''
    const open = !!page
    reader.hidden = !open
    mobile(false)
    body.classList.toggle('reading', open)
    setPage(open)
    for (const a of links) {
      if (a.hash === '#' + page) a.setAttribute('aria-current', 'page')
      else a.removeAttribute('aria-current')
    }
    document.title = open
      ? page[0].toUpperCase() + page.slice(1) + ' — Thomas Ansems'
      : 'Thomas Ansems — Creative Developer & AI Engineer'
    content.innerHTML = pages[page] || ''
    if (open) {
      reader.scrollTop = 0
      content.style.animation = 'none'
      void content.offsetWidth
      content.style.animation = ''
      content.tabIndex = -1
      content.focus({ preventScroll: true })
    }
  }
  menu.addEventListener('click', () => {
    const opening = !body.classList.contains('menu-open')
    mobile(opening)
    if (opening && menu.matches(':focus-visible')) links[0].focus()
  })
  document.querySelector('header').addEventListener('click', (e) => {
    if (e.target.closest('a')) mobile(false)
    if (e.target.closest('.brand')) {
      e.preventDefault()
      select(0)
      location.hash = 'home'
    }
  })
  document.querySelector('.close').addEventListener('click', () => {
    location.hash = 'home'
  })
  content.addEventListener('click', async (e) => {
    const button = e.target.closest('button')
    if (!button) return
    if (button.dataset.scene !== undefined) {
      select(+button.dataset.scene)
      location.hash = 'home'
    }
    if (button.id === 'copy') {
      try {
        await navigator.clipboard.writeText(email)
        button.textContent = 'Copied'
      } catch {
        const range = document.createRange()
        range.selectNodeContents(document.querySelector('.email'))
        const selection = getSelection()
        selection.removeAllRanges()
        selection.addRange(range)
        button.textContent = 'Email selected'
      }
      setTimeout(() => (button.textContent = 'Copy email'), 1800)
    }
  })
  addEventListener('hashchange', show)
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (body.classList.contains('menu-open')) {
        mobile(false)
        menu.focus()
      } else if (!reader.hidden) {
        location.hash = 'home'
        document.querySelector('.brand').focus()
      }
    }
  })
  matchMedia('(max-width:720px)').addEventListener('change', () => mobile(false))
  show()
}
