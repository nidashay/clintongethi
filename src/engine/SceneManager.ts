import * as THREE from 'three'
import causticsVertex from '../shaders/caustics.vert?raw'
import causticsFragment from '../shaders/caustics.frag?raw'
import { MarineSnow } from './Particles'
import { WaveField } from './WaveField'
import { MarineLife } from './MarineLife'
import { milestones } from '../data/milestones'

export class SceneManager {
  private readonly host: HTMLElement
  private renderer: THREE.WebGLRenderer
  private scene = new THREE.Scene()
  private camera = new THREE.PerspectiveCamera(54, 1, 0.1, 240)
  private material: THREE.ShaderMaterial
  private snow: MarineSnow
  private waves: WaveField
  private marineLife: MarineLife
  private clock = new THREE.Clock()
  private frame = 0
  private progress = 0
  private velocity = 0
  private currentColor = new THREE.Color('#061b24')
  private reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  private resizeObserver: ResizeObserver

  constructor(host: HTMLElement) {
    this.host = host
    this.renderer = new THREE.WebGLRenderer({ alpha: false, antialias: window.devicePixelRatio < 2, powerPreference: 'high-performance' })
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    this.renderer.setSize(window.innerWidth, window.innerHeight)
    this.renderer.outputColorSpace = THREE.SRGBColorSpace
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping
    this.renderer.toneMappingExposure = 1.15
    this.renderer.domElement.className = 'deep-canvas'
    this.renderer.domElement.setAttribute('aria-hidden', 'true')
    this.host.appendChild(this.renderer.domElement)

    this.scene.fog = new THREE.Fog('#061b24', 8, 58)
    this.camera.position.set(0, 0, 8)
    this.material = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 }, uScroll: { value: 0 }, uVelocity: { value: 0 },
        uResolution: { value: new THREE.Vector2(window.innerWidth, window.innerHeight) },
      },
      vertexShader: causticsVertex,
      fragmentShader: causticsFragment,
      depthWrite: false,
    })
    const backdrop = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.material)
    backdrop.frustumCulled = false
    backdrop.position.z = -20
    this.camera.add(backdrop)
    this.scene.add(this.camera)
    this.snow = new MarineSnow(this.scene, window.innerWidth < 700 ? 1500 : 2600)
    this.waves = new WaveField(this.camera)
    this.marineLife = new MarineLife(this.scene, window.innerWidth < 700 ? 13 : 22)
    this.resizeObserver = new ResizeObserver(this.resize)
    this.resizeObserver.observe(this.host)
    this.resize()
    this.render()
  }

  setScroll(progress: number, velocity: number): void {
    this.progress = THREE.MathUtils.clamp(progress, 0, 1)
    this.velocity = velocity
  }

  private resize = (): void => {
    const width = this.host.clientWidth || window.innerWidth
    const height = this.host.clientHeight || window.innerHeight
    this.camera.aspect = width / height
    this.camera.updateProjectionMatrix()
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    this.renderer.setSize(width, height)
    this.material.uniforms.uResolution.value.set(width, height)
  }

  private render = (): void => {
    this.frame = requestAnimationFrame(this.render)
    const elapsed = this.clock.getElapsedTime()
    const zonePosition = this.progress * (milestones.length - 1)
    const index = Math.min(Math.floor(zonePosition), milestones.length - 2)
    const blend = THREE.MathUtils.smoothstep(zonePosition - index, 0, 1)
    const from = milestones[index]
    const to = milestones[index + 1]
    const fog = this.scene.fog as THREE.Fog
    this.currentColor.set(from.fog.color).lerp(new THREE.Color(to.fog.color), blend)
    fog.color.copy(this.currentColor)
    fog.near = THREE.MathUtils.lerp(from.fog.near, to.fog.near, blend)
    fog.far = THREE.MathUtils.lerp(from.fog.far, to.fog.far, blend)
    this.camera.position.x += (THREE.MathUtils.lerp(from.camera.x, to.camera.x, blend) - this.camera.position.x) * 0.035
    this.camera.position.y += (THREE.MathUtils.lerp(from.camera.y, to.camera.y, blend) - this.camera.position.y) * 0.045
    this.camera.position.z += (THREE.MathUtils.lerp(from.camera.z, to.camera.z, blend) - this.camera.position.z) * 0.035
    if (!this.reducedMotion) this.camera.rotation.z = Math.sin(elapsed * 0.08) * 0.008
    this.material.uniforms.uTime.value = this.reducedMotion ? 0 : elapsed
    this.material.uniforms.uScroll.value = this.progress
    this.material.uniforms.uVelocity.value = this.velocity
    this.snow.update(this.reducedMotion ? 0 : elapsed, this.progress, this.velocity)
    this.waves.update(elapsed, this.progress, this.velocity, this.reducedMotion)
    this.marineLife.update(this.reducedMotion ? 0 : elapsed, this.progress, this.velocity)
    this.renderer.render(this.scene, this.camera)
  }

  dispose(): void {
    cancelAnimationFrame(this.frame)
    this.resizeObserver.disconnect()
    this.snow.dispose()
    this.waves.dispose()
    this.marineLife.dispose()
    this.material.dispose()
    this.renderer.dispose()
    this.renderer.domElement.remove()
  }
}