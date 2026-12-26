import { milestones } from '../data/milestones'

export class HudOverlay {
  private root: HTMLDivElement
  private depth: HTMLSpanElement
  private zone: HTMLSpanElement
  private progressBar: HTMLDivElement
  private reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  constructor(host: HTMLElement) {
    this.root = document.createElement('div')
    this.root.className = 'hud'
    this.root.setAttribute('aria-live', 'off')
    this.root.innerHTML = `
      <div class="hud-top"><a class="hud-mark" href="#top" aria-label="Back to top">CG<span>®</span></a><span class="hud-coordinate">PELAGIC SYSTEMS / 001</span><span class="hud-status"><i></i> FIELD NOTES · LIVE</span></div>
      <div class="hud-bottom"><div class="hud-depth"><span class="hud-kicker">CURRENT DEPTH</span><strong class="hud-depth-value">0000<span>m</span></strong><span class="hud-zone">THE SURFACE</span></div><div class="hud-track"><div class="hud-track-fill"></div><span class="hud-track-label">SCROLL TO DESCEND</span></div><span class="hud-index">01 <i>/</i> 05</span></div>`
    host.appendChild(this.root)
    this.depth = this.root.querySelector('.hud-depth-value') as HTMLSpanElement
    this.zone = this.root.querySelector('.hud-zone') as HTMLSpanElement
    this.progressBar = this.root.querySelector('.hud-track-fill') as HTMLDivElement
  }

  update(progress: number): void {
    const position = progress * (milestones.length - 1)
    const index = Math.min(Math.round(position), milestones.length - 1)
    const depth = Math.round(progress * 8000).toString().padStart(4, '0')
    this.depth.innerHTML = `${depth}<span>m</span>`
    this.zone.textContent = milestones[index].title
    this.progressBar.style.transform = `scaleX(${progress})`
    this.root.style.setProperty('--hud-accent', milestones[index].accent)
    if (!this.reducedMotion) this.progressBar.style.transition = 'transform 80ms linear'
  }

  dispose(): void {
    this.root.remove()
  }
}