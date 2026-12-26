import { useEffect } from 'react'
import './index.css'

const projects = [
  { number: '01', name: 'VEYRA', type: 'CINEMA DISCOVERY PLATFORM', description: 'A cinematic place to discover films and television, with a growing collection of discovery and playback experiments.', tags: 'REACT / TYPESCRIPT / API DESIGN', href: 'https://github.com/nidashay/Veyra' },
  { number: '02', name: 'BATCH2BASH', type: 'DEVELOPER TOOLING', description: 'A utility project from my experiments with scripting, automation and practical developer workflows.', tags: 'PYTHON / BASH / AUTOMATION', href: 'https://github.com/nidashay/Batch2Bash' },
  { number: '03', name: 'POPFLIX', type: 'MEDIA & INTERFACE EXPERIMENT', description: 'An earlier exploration of media discovery and building interfaces around things people love to watch.', tags: 'JAVASCRIPT / WEB / MEDIA', href: 'https://github.com/nidashay/Popflix' },
  { number: '04', name: 'HIANIME CLI', type: 'OPEN SOURCE CLI', description: 'A command-line project exploring ways to bring media discovery workflows into the terminal.', tags: 'CLI / TYPESCRIPT / OPEN SOURCE', href: 'https://github.com/nidashay/hianime-cli' },
]

function App() {
  useEffect(() => {
    const host = document.getElementById('scene-root')
    if (!host) return
    let disposed = false
    let cleanup: (() => void) | undefined

    void Promise.all([
      import('./engine/SceneManager'),
      import('./engine/ScrollController'),
      import('./ui/HudOverlay'),
    ]).then(([sceneModule, scrollModule, hudModule]) => {
      if (disposed) return
      const scene = new sceneModule.SceneManager(host)
      const hud = new hudModule.HudOverlay(document.body)
      const scroll = new scrollModule.ScrollController((state) => {
        scene.setScroll(state.progress, state.velocity)
        hud.update(state.progress)
      })
      cleanup = () => {
        scroll.destroy()
        hud.dispose()
        scene.dispose()
      }
    }).catch((error: unknown) => {
      console.error('WebGL experience could not initialise:', error)
      host.classList.add('scene-fallback')
    })

    return () => {
      disposed = true
      cleanup?.()
    }
  }, [])

  return (
    <>
      <div id="scene-root" aria-hidden="true" />
      <main className="experience" id="top">
        <section className="chapter chapter-hero" id="surface">
          <div className="eyebrow"><span className="pulse-dot" /> SYSTEMS PROGRAMMER / CYBERSECURITY ENTHUSIAST</div>
          <div className="hero-copy">
            <p className="overline">A LITTLE CURIOSITY GOES A LONG WAY</p>
            <h1>Clinton<br /><em>Gethi.</em></h1>
            <p className="hero-intro">Self-taught developer from Kenya. I work close to the metal, explore reverse engineering, build games and tools, and follow interesting questions a little too far.</p>
            <div className="hero-links"><a href="https://github.com/nidashay" target="_blank" rel="noreferrer">GITHUB ↗</a><a href="https://youtube.com/@dumb_nidashay" target="_blank" rel="noreferrer">YOUTUBE ↗</a><a href="https://app.hackthebox.com/profile/1149480" target="_blank" rel="noreferrer">HACK THE BOX ↗</a></div>
            <a className="text-link" href="#twilight">BEGIN THE DESCENT <span>↘</span></a>
          </div>
          <div className="hero-aside"><span>01 — 05</span><span>SCROLL TO EXPLORE</span><span className="vertical-label">A DIGITAL FIELD JOURNAL</span></div>
          <div className="chapter-foot"><span>EST. 2008 / ALWAYS LEARNING</span><span>LAT 00° / LONG 37°</span></div>
        </section>

        <section className="chapter chapter-about" id="twilight">
          <div className="section-meta"><span>01 / THE TWILIGHT ZONE</span><span>200 METRES</span></div>
          <div className="chapter-content">
            <p className="overline">A DEVELOPER IN CONSTANT MOTION</p>
            <h2>Drawn to the<br /><em>unknown.</em></h2>
            <p className="body-copy">I'm Clinton — a systems programmer and cybersecurity enthusiast based in Embu, Kenya. I spend my time diving into low-level code, reversing binaries, and building custom tools. I'm also the founder of Gum Bee Tech.</p>
            <p className="body-copy muted">“Society is the error I am just trying to debug it; One project at a time; Code Till I Die.”</p>
          </div>
          <div className="coordinate-note"><span>FIELD NOTE 001</span><p>Curiosity is a renewable resource.</p></div>
        </section>

        <section className="chapter chapter-projects" id="midnight">
          <div className="section-meta"><span>02 / THE MIDNIGHT ZONE</span><span>1,000 METRES</span></div>
          <div className="chapter-content project-heading"><p className="overline">SELECTED EXPEDITIONS</p><h2>Things I've<br /><em>made.</em></h2><p className="body-copy">A few things pulled up from the depths. Some are ongoing, all are learning experiences.</p></div>
          <div className="project-list">
            {projects.map((project) => (
              <a className="project-row" href={project.href} target="_blank" rel="noreferrer" key={project.number}>
                <span className="project-number">{project.number}</span><div className="project-main"><span className="project-type">{project.type}</span><h3>{project.name}</h3><p>{project.description}</p><span className="project-tags">{project.tags}</span></div><span className="project-arrow">↗</span>
              </a>
            ))}
          </div>
        </section>

        <section className="chapter chapter-lab" id="abyss">
          <div className="section-meta"><span>03 / THE ABYSS</span><span>4,000 METRES</span></div>
          <div className="chapter-content">
            <p className="overline">TOOLS OF THE TRADE</p><h2>Always<br /><em>experimenting.</em></h2>
            <div className="skill-grid"><div><span>01</span><strong>LANGUAGES</strong><p>C · Python · Bash · TypeScript</p></div><div><span>02</span><strong>BUILDING</strong><p>Docker · Linux · Neovim · Git</p></div><div><span>03</span><strong>EXPLORING</strong><p>Reverse engineering · Networking · Game dev</p></div><div><span>04</span><strong>APPROACH</strong><p>Low-level programming · Tool building · Research</p></div></div>
          </div>
        </section>

        <section className="chapter chapter-contact" id="hadal">
          <div className="section-meta"><span>04 / THE HADAL ZONE</span><span>8,000 METRES</span></div>
          <div className="chapter-content">
            <p className="overline">END OF THE KNOWN MAP</p><h2>Let's make<br /><em>something.</em></h2>
            <p className="body-copy">Have an interesting idea, a challenging problem, or just want to talk about technology? My inbox is open.</p>
            <a className="contact-link" href="mailto:hello@clintongethi.fun">SAY HELLO <span>↗</span></a>
            <div className="social-links"><a href="https://github.com/nidashay" target="_blank" rel="noreferrer">GITHUB ↗</a><a href="https://youtube.com/@dumb_nidashay" target="_blank" rel="noreferrer">YOUTUBE ↗</a><a href="https://instagram.com/clint_be_me" target="_blank" rel="noreferrer">INSTAGRAM ↗</a><a href="https://tiktok.com/@clint_be_me" target="_blank" rel="noreferrer">TIKTOK ↗</a><a href="https://twitch.tv/dumb_nidashay" target="_blank" rel="noreferrer">TWITCH ↗</a></div>
          </div>
          <footer className="site-footer"><span>© 2026 CLINTON GETHI</span><span>BUILT WITH CURIOSITY & A LITTLE DEPTH.</span><a href="#top">BACK TO SURFACE ↑</a></footer>
        </section>
      </main>
    </>
  )
}

export default App
