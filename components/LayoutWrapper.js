import { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/router'
import ProjectTitle from './ProjectTitle'
import { work, projectsFor } from '@/data/orbit'

const num = (i) => String(i).padStart(2, '0')
const legacy = {
  work: '/projects',
  experiments: '/experiment',
  contact: '/contact',
  about: '/about',
  blog: '/blog',
}
const nav = [
  ['/projects', 'Work', 'Werk'],
  ['/experiment', 'Experiments', 'Experimenten'],
  ['/blog', 'Blog', 'Blog'],
  ['/about', 'About', 'Over mij'],
  ['/contact', 'Contact', 'Contact'],
]
export function sceneUrl(index) {
  return index > 0 ? '/#scene/' + work[index - 1].id : '/'
}
function Spark() {
  return (
    <svg
      className="spark"
      viewBox="0 0 26 26"
      width="26"
      height="26"
      stroke="currentColor"
      strokeWidth="3.5"
      aria-hidden="true"
    >
      <path d="M13 0v26M0 13h26M3.8 3.8l18.4 18.4m0-18.4L3.8 22.2" />
    </svg>
  )
}
function Arrow({ back }) {
  return (
    <svg
      width="19"
      height="19"
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      aria-hidden="true"
    >
      <path d={back ? 'M12.5 4 6.5 10 12.5 16' : 'm7.5 4 6 6-6 6'} />
    </svg>
  )
}
export default function LayoutWrapper({ children, projectId, availableLocales }) {
  const router = useRouter()
  const { locale, pathname, asPath } = router
  const nl = locale === 'nl'
  const t = (en, dutch) => (nl ? dutch : en)
  const open = pathname !== '/'
  const article = pathname.startsWith('/blog/') && !pathname.startsWith('/blog/page/')
  const works = projectsFor(locale)
  const projectIndex = works.findIndex((p) => p.id === projectId) + 1
  const [scene, setScene] = useState(projectIndex)
  const [menu, setMenu] = useState(false)
  const [sound, setSound] = useState(false)
  const [progress, setProgress] = useState(null)
  const engine = useRef(null)
  const reader = useRef(null)
  const path = asPath.split(/[?#]/)[0]
  const current = works[scene - 1]
  const closingScene = projectIndex || scene
  const languagePath = open ? path : sceneUrl(scene)
  const targetLocale = nl ? 'en' : 'nl'
  const canTranslate = !availableLocales || availableLocales.includes(targetLocale)
  const returnTo = article || pathname.startsWith('/tags') ? '/blog' : sceneUrl(closingScene)
  const closeLabel =
    article || pathname.startsWith('/tags')
      ? t('Back to blog', 'Terug naar blog')
      : t('Return to scene', 'Terug naar scène')
  useEffect(() => {
    let cancelled = false
    const hash = window.location.hash.slice(1)
    if (!open && (legacy[hash] || hash.startsWith('work/'))) {
      router.replace(legacy[hash] || '/projects/' + hash.slice(5))
      return
    }
    const requested = hash.startsWith('scene/')
      ? work.findIndex((p) => p.id === hash.slice(6)) + 1
      : 0
    const index = open ? projectIndex || undefined : requested
    setMenu(false)
    setProgress(null)
    if (reader.current) {
      reader.current.scrollTop = 0
      if (open) reader.current.focus({ preventScroll: true })
    }
    import(/* webpackIgnore: true */ '/orbit/app.js').then((module) => {
      if (cancelled) return
      engine.current = module
      module.sync({ open, index, reportScene: setScene, reportSound: setSound })
    })
    return () => {
      cancelled = true
    }
  }, [asPath, locale, projectIndex, open]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!open) return
    const el = reader.current
    function measure() {
      const distance = el.scrollHeight - el.clientHeight
      setProgress(
        distance > 1
          ? Math.min(100, Math.max(0, Math.round((100 * el.scrollTop) / distance)))
          : null
      )
    }
    const observer = new ResizeObserver(measure)
    observer.observe(el)
    observer.observe(el.firstElementChild)
    el.addEventListener('scroll', measure)
    return () => {
      observer.disconnect()
      el.removeEventListener('scroll', measure)
    }
  }, [open, path, locale])
  useEffect(() => {
    function key(e) {
      if (e.key !== 'Escape') return
      if (menu) {
        setMenu(false)
        document.getElementById('menu').focus()
      } else if (open) router.push(returnTo)
    }
    const desktop = window.matchMedia('(min-width:721px)')
    const reset = () => setMenu(false)
    desktop.addEventListener('change', reset)
    window.addEventListener('keydown', key)
    return () => {
      window.removeEventListener('keydown', key)
      desktop.removeEventListener('change', reset)
    }
  }, [router, menu, open, returnTo])
  const Hero = open ? 'div' : 'h1'
  const gesture = current?.gesture || t('split', 'te splitsen')
  const count = works.length + 1
  const story = works[projectIndex - 1]
  function homeClick() {
    setMenu(false)
    engine.current?.select(0)
  }
  return (
    <main
      className={[
        open ? 'reading' : '',
        menu ? 'menu-open' : '',
        article ? 'article-open' : '',
      ].join(' ')}
    >
      <div id="universe" aria-hidden={open || menu}>
        <canvas id="sky" aria-hidden="true" />
        <canvas
          id="stage"
          role="img"
          aria-label={
            current?.sculpture ||
            t(
              'An interactive ASCII planet with rings of orange stardust',
              'Een interactieve ASCII-planeet met ringen van oranje sterrenstof'
            )
          }
        />
        <canvas id="trail" aria-hidden="true" />
      </div>
      <header>
        <Link href="/" scroll={false}>
          <a
            className="brand"
            onClick={homeClick}
            hidden={!scene && !open && !menu}
            aria-label={t('Thomas Ansems, home', 'Thomas Ansems, startpagina')}
          >
            Thomas
            <br />
            Ansems<span>.</span>
          </a>
        </Link>
        <nav
          aria-label="Portfolio"
          id="navigation"
          onClick={(e) => {
            if (e.target.closest('a')) setMenu(false)
          }}
        >
          {nav.map(([href, en, dt]) => (
            <Link key={href} href={href} scroll={false}>
              <a
                className={href === '/contact' ? 'contact' : undefined}
                aria-current={path === href || path.startsWith(href + '/') ? 'page' : undefined}
              >
                {t(en, dt)}
                {href === '/contact' && (
                  <svg
                    width="17"
                    height="15"
                    viewBox="0 0 18 15"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.45"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <rect x="1" y="1.5" width="16" height="12" rx="2.1" />
                    <path d="m1.5 3 7.5 5.5L16.5 3" />
                  </svg>
                )}
              </a>
            </Link>
          ))}
          <div className="languages" role="group" aria-label={t('Language', 'Taal')}>
            {['nl', 'en'].map((lang) =>
              lang === locale ? (
                <span key={lang} aria-current="true">
                  {lang}
                </span>
              ) : (
                <Link
                  key={lang}
                  href={canTranslate ? languagePath : '/blog'}
                  locale={lang}
                  scroll={false}
                >
                  <a
                    lang={lang}
                    hrefLang={lang}
                    aria-label={lang === 'nl' ? 'Nederlands' : 'English'}
                  >
                    {lang}
                  </a>
                </Link>
              )
            )}
          </div>
        </nav>
        <button
          id="menu"
          aria-label={menu ? t('Close menu', 'Menu sluiten') : t('Open menu', 'Menu openen')}
          aria-expanded={menu}
          aria-controls="navigation"
          onClick={() => setMenu(!menu)}
        >
          <span />
          <span />
        </button>
      </header>
      <section className="intro" id="home" hidden={!!scene} aria-hidden={open || menu}>
        <Hero className="hero-name">
          Thomas
          <br />
          Ansems<span className="period">.</span>
        </Hero>
        <p>
          <Spark />
          {t('Web architect & creative developer', 'Webarchitect en creatief ontwikkelaar')}
        </p>
      </section>
      <section
        className="intro destination"
        id="destination"
        hidden={!scene}
        aria-hidden={open || menu}
      >
        {current && (
          <>
            <div className="discipline">
              <span id="badge" aria-hidden="true">
                <Spark />
              </span>
              {current.type}
            </div>
            <ProjectTitle project={current} scene />
            <p id="description">{current.intro}</p>
            <div className="project-actions">
              <Link href={'/projects/' + current.id} scroll={false}>
                <a id="story">
                  {t('Project story', 'Het verhaal')} <span>→</span>
                </a>
              </Link>
              <a id="visit" target="_blank" rel="noopener noreferrer" href={current.href}>
                {current.action} ↗
              </a>
            </div>
          </>
        )}
      </section>
      <div
        id="reader"
        ref={reader}
        inert={menu ? '' : undefined}
        key={locale + path}
        hidden={!open}
        className={story ? 'show-story' : ''}
        style={story ? { '--story-accent': story.accent } : undefined}
        tabIndex={-1}
      >
        <div className="inner">
          <div id="content">{children}</div>
        </div>
      </div>
      <footer style={{ '--progress': (progress || 0) / 100 }}>
        <button id="sound" aria-pressed={sound} aria-label={t('Sound', 'Geluid')}>
          <span className="eq" aria-hidden="true">
            {[1, 2, 3, 4, 5, 6, 7].map((n) => (
              <i key={n} />
            ))}
          </span>
          <span id="soundText">
            {sound ? t('Sound on', 'Geluid aan') : t('Sound off', 'Geluid uit')}
          </span>
        </button>
        {open ? (
          <>
            <div className="read-status" data-domain={story?.movie ? true : undefined}>
              {article
                ? t('Reading', 'Lezen')
                : story?.title ||
                  nav.find(([p]) => path === p)?.[nl ? 2 : 1] ||
                  t('Articles', 'Artikelen')}
              {progress !== null && (
                <>
                  <span>
                    <i />
                  </span>
                  {progress}%
                </>
              )}
            </div>
            <Link href={returnTo} scroll={false}>
              <a className="close" aria-label={closeLabel}>
                <span>{t('Close', 'Sluiten')}</span>
                <span className="circle">
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 20 20"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.65"
                    aria-hidden="true"
                  >
                    <path d="M4 4l12 12M4 16 16 4" />
                  </svg>
                </span>
              </a>
            </Link>
          </>
        ) : (
          <>
            <div className="guide">
              <svg
                aria-hidden="true"
                width="15"
                height="22"
                viewBox="0 0 16 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.4"
              >
                <rect x="1" y="1" width="14" height="22" rx="7" />
                <path d="M8 6v4" strokeLinecap="round" strokeWidth="2" />
              </svg>
              <span>
                <span className="scrollText">{t('Scroll to fly', 'Scroll om te vliegen')}</span>
                <span className="swipeText">{t('Swipe to fly', 'Veeg om te vliegen')}</span>
                <i />
                <span className="dragText">{t('Drag to spin', 'Sleep om te draaien')}</span>
                <i className="dragText" />
                <span className="holdText">
                  {t('Hold to ', 'Houd vast om ')}
                  <span id="gesture">{gesture}</span>
                </span>
              </span>
            </div>
            <div className="controls" aria-label={t('Interactive scenes', 'Interactieve scènes')}>
              <div className="sceneName" aria-live="polite" aria-atomic="true">
                <span id="number">{num(scene + 1)}</span>
                <span className="scale" style={{ '--count': count }}>
                  <i style={{ transform: 'translateX(' + scene * 100 + '%)' }} />
                </span>
                <span id="total">{num(count)}</span>
                <span className="sr" id="worldName">
                  {current?.title || t('Orbit', 'Planeet')}
                </span>
              </div>
              <button
                id="prev"
                className="circle"
                aria-label={t('Previous scene', 'Vorige scène')}
                onClick={() => engine.current?.step(-1)}
              >
                <Arrow back />
              </button>
              <button
                id="next"
                className="circle"
                aria-label={t('Next scene', 'Volgende scène')}
                onClick={() => engine.current?.step(1)}
              >
                <Arrow />
              </button>
            </div>
          </>
        )}
      </footer>
    </main>
  )
}
