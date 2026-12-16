import { work } from './projects.js'

const email = 'me@thomasansems.nl'
const social = `<a href="https://github.com/thomasansems" target="_blank" rel="noopener">GitHub</a>
<a href="https://www.linkedin.com/in/thomas-ansems-16214319/" target="_blank" rel="noopener">LinkedIn</a>`
const experiments = [
  {
    title: 'In orbit',
    type: 'Three.js · GLSL',
    intro:
      'Spin a planet built from characters. Hold it to slice through the cloud bands and scatter its rings.',
    scene: 0,
    action: 'Play',
    image: '/orbit/posters/0.webp',
  },
  {
    title: 'ASCII Banana',
    type: 'Three.js · ASCII',
    intro: 'My 2023 experiment, back in zero gravity. Hold the banana to cut it into slices.',
    scene: 2,
    action: 'Play',
    image: '/static/images/ascii-banana.png',
  },
  {
    title: 'He never stopped dancing',
    type: '2025',
    intro: 'An experiment with movement, shaders and a dancer on a loop.',
    href: 'https://dd-dancemoves.vercel.app/',
    action: 'Open experiment',
    image: '/static/images/dancemoves-2025.png',
  },
  {
    title: 'It’s not what you think',
    type: '2024',
    intro:
      'A retro composition in primary shapes. Move the pointer and see what the flat planes are hiding.',
    href: 'https://experment-retro-sphere-etc.vercel.app/',
    action: 'Open experiment',
    image: '/static/images/retro-artpiece.png',
  },
  {
    title: 'Forgot the disco ball?',
    type: '2022',
    intro: 'A pocket-sized disco ball made with Three.js.',
    href: 'https://d-dance-discoball.vercel.app/',
    action: 'Open experiment',
    image: '/static/images/discoball.jpg',
  },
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
function projectStory(project) {
  const { title, type, headline, image, alt, story, tools, href, action } = project
  return `<article class="story">
    <div class="story-label"><a href="#work">← Work</a><span>${title}</span></div>
    <h2>${headline}</h2>
    <div class="story-layout">
      <figure>
        <img src="${image}" alt="${alt}" width="620" height="360">
        <figcaption>${tools}</figcaption>
      </figure>
      <div class="story-copy">
        <h3>${type}</h3>
        ${story.map((paragraph) => `<p>${paragraph}</p>`).join('')}
        <div class="links">
          <a target="_blank" rel="noopener" href="${href}">${action} ↗</a>
          <a href="#home">Return to scene</a>
        </div>
      </div>
    </div>
  </article>`
}

const list = (rows) =>
  rows
    .map(({ title, type, intro, image, id, action, href, scene }, i) => {
      return `
  <details class="row" name="project">
    <summary><img src="${image}" alt="" loading="lazy" decoding="async" width="104" height="62"><span class="title">${title}</span><span class="meta">${type}</span><span class="plus" aria-hidden="true"></span></summary>
    <article><p>${intro}</p>
      <div class="links">${
        id
          ? `<a href="#work/${id}">Project story →</a><button data-scene="${
              i + 1
            }">Fly to project</button>`
          : ''
      }${
        scene !== undefined
          ? `<button data-scene="${scene}">${action} ${title}</button>`
          : `<a href="${href}" target="_blank" rel="noopener">${action}</a>`
      }</div>
    </article>
  </details>`
    })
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
    const index = work.findIndex((project) => key === 'work/' + project.id)
    const project = work[index]
    const page = project ? 'work' : Object.hasOwn(pages, key) ? key : ''
    const open = !!page
    const returning = reader.classList.contains('show-story') && !open
    reader.classList.toggle('show-story', !!project)
    if (project) {
      reader.style.setProperty('--story-accent', project.accent)
      select(index + 1)
    }
    reader.hidden = !open
    mobile(false)
    body.classList.toggle('reading', open)
    setPage(open)
    for (const a of links) {
      if (a.hash === '#' + page) a.setAttribute('aria-current', 'page')
      else a.removeAttribute('aria-current')
    }
    const title = project ? project.title : page.charAt(0).toUpperCase() + page.slice(1)
    document.title = open
      ? title + ' — Thomas Ansems'
      : 'Thomas Ansems — Creative Developer & AI Engineer'
    content.innerHTML = project ? projectStory(project) : pages[page] || ''
    if (returning) {
      requestAnimationFrame(() => document.querySelector('#story').focus({ preventScroll: true }))
    }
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
