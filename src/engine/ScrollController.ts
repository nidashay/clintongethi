import Lenis from 'lenis'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

export interface ScrollState {
  progress: number
  target: number
  velocity: number
}

export class ScrollController {
  private lenis: Lenis
  private state: ScrollState = { progress: 0, target: 0, velocity: 0 }
  private onUpdate: (state: ScrollState) => void
  private reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  constructor(onUpdate: (state: ScrollState) => void) {
    this.onUpdate = onUpdate
    this.lenis = new Lenis({
      autoRaf: false,
      duration: this.reducedMotion ? 0 : 1.25,
      smoothWheel: !this.reducedMotion,
      syncTouch: true,
      touchMultiplier: 1.15,
    })
    this.lenis.on('scroll', (event: { progress: number; velocity: number }) => {
      this.state.target = event.progress
      this.state.velocity = event.velocity
      ScrollTrigger.update()
    })
    gsap.ticker.add(this.tick)
    gsap.ticker.lagSmoothing(0)
    ScrollTrigger.scrollerProxy(document.documentElement, {
      scrollTop: (value?: number) => {
        if (typeof value === 'number') this.lenis.scrollTo(value, { immediate: true })
        return this.lenis.scroll
      },
      getBoundingClientRect: () => ({ top: 0, left: 0, width: window.innerWidth, height: window.innerHeight }),
      pinType: document.documentElement.style.transform ? 'transform' : 'fixed',
    })
    ScrollTrigger.addEventListener('refresh', this.refresh)
    ScrollTrigger.refresh()
  }

  private tick = (time: number) => {
    this.lenis.raf(time * 1000)
    this.state.progress += (this.state.target - this.state.progress) * (this.reducedMotion ? 1 : 0.12)
    this.onUpdate({ ...this.state })
  }

  private refresh = () => this.lenis.resize()

  getState(): ScrollState {
    return { ...this.state }
  }

  destroy(): void {
    gsap.ticker.remove(this.tick)
    ScrollTrigger.removeEventListener('refresh', this.refresh)
    ScrollTrigger.getAll().forEach((trigger) => trigger.kill())
    this.lenis.destroy()
  }
}