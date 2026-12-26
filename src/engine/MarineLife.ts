import * as THREE from 'three'

type Fish = {
  group: THREE.Group
  phase: number
  speed: number
  radius: number
  base: THREE.Vector3
  fleeing: number
  alive: boolean
}

type PredatorKind = 'shark' | 'squid' | 'barracuda' | 'orca'

const palette = [0xf2a65a, 0x42c6bd, 0xf0d36d, 0x719ee8, 0xe58ab7, 0xc6d7d2, 0xff875e]

function makeFish(color: number, scale: number): THREE.Group {
  const group = new THREE.Group()
  const bodyMat = new THREE.MeshStandardMaterial({ color, roughness: 0.38, metalness: 0.08 })
  const finMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(color).multiplyScalar(0.72), roughness: 0.48, side: THREE.DoubleSide })
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.34 * scale, 16, 12), bodyMat)
  body.scale.set(1.65, 0.72, 0.72)
  group.add(body)

  const tail = new THREE.Mesh(new THREE.ConeGeometry(0.25 * scale, 0.48 * scale, 3), finMat)
  tail.rotation.z = Math.PI / 2
  tail.position.x = -0.63 * scale
  group.add(tail)

  const dorsal = new THREE.Mesh(new THREE.ConeGeometry(0.16 * scale, 0.3 * scale, 3), finMat)
  dorsal.position.set(0.02 * scale, 0.25 * scale, 0)
  dorsal.rotation.z = -0.15
  group.add(dorsal)

  const eyeMat = new THREE.MeshBasicMaterial({ color: 0x07151b })
  for (const side of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.035 * scale, 8, 8), eyeMat)
    eye.position.set(0.39 * scale, 0.055 * scale, side * 0.22 * scale)
    group.add(eye)
  }
  return group
}

function makePredator(kind: PredatorKind): THREE.Group {
  const group = new THREE.Group()
  const dark = new THREE.MeshStandardMaterial({ color: kind === 'orca' ? 0x172c39 : 0x536f79, roughness: 0.32, metalness: 0.12 })
  const pale = new THREE.MeshStandardMaterial({ color: kind === 'orca' ? 0xe9f1ec : 0xa9c7c5, roughness: 0.55 })
  if (kind === 'squid') {
    const mantle = new THREE.Mesh(new THREE.ConeGeometry(0.62, 1.65, 12), dark)
    mantle.rotation.z = -Math.PI / 2
    mantle.position.x = 0.45
    group.add(mantle)
    const eyeGeo = new THREE.SphereGeometry(0.075, 10, 8)
    for (const side of [-1, 1]) {
      const eye = new THREE.Mesh(eyeGeo, pale)
      eye.position.set(-0.02, 0.08, side * 0.36)
      group.add(eye)
      const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 8), new THREE.MeshBasicMaterial({ color: 0x07151b }))
      pupil.position.set(-0.04, 0.08, side * 0.41)
      group.add(pupil)
      for (let i = 0; i < 4; i++) {
        const points = [new THREE.Vector3(-0.35, -0.12, side * (0.12 + i * 0.055)), new THREE.Vector3(-0.8, -0.28 - i * 0.04, side * (0.16 + i * 0.07)), new THREE.Vector3(-1.25, -0.1 + i * 0.08, side * (0.2 + i * 0.08))]
        const tentacle = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 12, 0.035, 5, false), dark)
        group.add(tentacle)
      }
    }
  } else {
    const length = kind === 'orca' ? 2.05 : kind === 'barracuda' ? 2.15 : 1.85
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.48, 20, 14), dark)
    body.scale.set(length, 0.72, 0.62)
    group.add(body)
    const belly = new THREE.Mesh(new THREE.SphereGeometry(0.43, 16, 10), pale)
    belly.scale.set(length * 0.88, 0.27, 0.53)
    belly.position.y = -0.22
    group.add(belly)
    const tail = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.78, 3), dark)
    tail.rotation.z = Math.PI / 2
    tail.position.x = -length * 0.94
    group.add(tail)
    const dorsal = new THREE.Mesh(new THREE.ConeGeometry(0.27, 0.55, 3), dark)
    dorsal.position.set(0.12, 0.47, 0)
    group.add(dorsal)
    if (kind === 'orca') {
      const patch = new THREE.Mesh(new THREE.SphereGeometry(0.19, 12, 10), pale)
      patch.scale.set(0.7, 1.15, 0.42)
      patch.position.set(0.7, 0.13, 0.29)
      group.add(patch)
    }
  }
  return group
}

export class MarineLife {
  private readonly scene: THREE.Scene
  private readonly camera: THREE.Camera
  private readonly fish: Fish[] = []
  private predator: THREE.Group | null = null
  private predatorKind: PredatorKind | null = null
  private target: Fish | null = null
  private attackStarted = 0
  private nextAttack = 9
  private lastKind: PredatorKind | null = null
  private readonly kinds: PredatorKind[] = ['shark', 'squid', 'barracuda', 'orca']

  constructor(scene: THREE.Scene, camera: THREE.Camera, count = 22) {
    this.scene = scene
    this.camera = camera
    this.scene.add(new THREE.HemisphereLight(0xbceeff, 0x102c3a, 2.0))
    const keyLight = new THREE.DirectionalLight(0xe4f8ff, 2.2)
    keyLight.position.set(-4, 8, 10)
    this.scene.add(keyLight)
    for (let i = 0; i < count; i++) {
      const scale = 0.58 + Math.random() * 0.85
      const group = makeFish(palette[i % palette.length], scale)
      const base = new THREE.Vector3((Math.random() - 0.5) * 12, (Math.random() - 0.5) * 6.5, -5 - Math.random() * 10)
      group.position.set(this.camera.position.x + base.x, this.camera.position.y + base.y, this.camera.position.z + base.z)
      scene.add(group)
      this.fish.push({ group, phase: Math.random() * Math.PI * 2, speed: 0.35 + Math.random() * 0.7, radius: scale, base, fleeing: 0, alive: true })
    }
  }

  private beginAttack(time: number): void {
    const candidates = this.fish.filter(f => f.alive)
    if (!candidates.length) {
      for (const fish of this.fish) { fish.alive = true; fish.group.visible = true }
      candidates.push(...this.fish)
    }
    this.target = candidates[Math.floor(Math.random() * candidates.length)]
    const choices = this.kinds.filter(kind => kind !== this.lastKind)
    this.predatorKind = choices[Math.floor(Math.random() * choices.length)]
    this.lastKind = this.predatorKind
    this.predator = makePredator(this.predatorKind)
    this.predator.scale.setScalar(this.predatorKind === 'squid' ? 0.9 : 0.82)
    this.predator.position.set(this.camera.position.x - 14, this.camera.position.y + this.target.base.y, this.camera.position.z + this.target.base.z - 1)
    this.scene.add(this.predator)
    this.target.fleeing = time
    this.attackStarted = time
  }

  update(time: number, scroll: number, velocity: number): void {
    const safeTime = time
    for (const fish of this.fish) {
      if (!fish.alive) continue
      const t = safeTime * fish.speed + fish.phase
      const fleeing = fish.fleeing > 0 && safeTime - fish.fleeing < 2.2
      const scatter = fleeing ? (safeTime - fish.fleeing) * 3.8 : 0
      fish.group.position.set(
        this.camera.position.x + fish.base.x + Math.sin(t * 0.48) * 1.6 + THREE.MathUtils.clamp(velocity * 0.0003, -0.35, 0.35) + (fleeing ? scatter : 0),
        this.camera.position.y + fish.base.y + Math.sin(t * 1.15) * 0.42,
        this.camera.position.z + fish.base.z + Math.cos(t * 0.38) * 0.7
      )
      fish.group.rotation.y = Math.sin(t * 0.48) * 0.13
      fish.group.rotation.z = Math.sin(t * 1.15) * 0.08
      const tail = fish.group.children[1]
      if (tail) tail.rotation.y = Math.sin(t * 5) * 0.38
    }

    if (!this.predator && safeTime >= this.nextAttack) this.beginAttack(safeTime)
    if (this.predator && this.target && this.predatorKind) {
      const elapsed = safeTime - this.attackStarted
      const targetPos = this.target.group.position
      const direction = this.predatorKind === 'squid' ? 1 : 1
      const approach = THREE.MathUtils.smoothstep(elapsed, 0.2, 3.1)
      this.predator.position.x = THREE.MathUtils.lerp(this.camera.position.x - 14, targetPos.x + 0.5, approach)
      this.predator.position.y = targetPos.y + Math.sin(elapsed * 2.3) * 0.3
      this.predator.position.z = targetPos.z - 0.6
      this.predator.rotation.z = Math.sin(elapsed * 1.7) * 0.07
      this.predator.rotation.y = direction * 0.05
      if (elapsed > 3.1 && this.target.alive) {
        this.target.alive = false
        this.target.group.visible = false
      }
      if (elapsed > 5.2) {
        this.scene.remove(this.predator)
        this.predator.traverse(object => {
          if (object instanceof THREE.Mesh) {
            object.geometry.dispose()
            const material = object.material
            if (Array.isArray(material)) material.forEach(m => m.dispose())
            else material.dispose()
          }
        })
        this.predator = null
        this.predatorKind = null
        this.target = null
        this.nextAttack = safeTime + 10 + Math.random() * 9
      }
    }
  }

  dispose(): void {
    for (const fish of this.fish) {
      this.scene.remove(fish.group)
      fish.group.traverse(object => {
        if (object instanceof THREE.Mesh) {
          object.geometry.dispose()
          const material = object.material
          if (Array.isArray(material)) material.forEach(m => m.dispose())
          else material.dispose()
        }
      })
    }
    if (this.predator) {
      this.scene.remove(this.predator)
      this.predator.traverse(object => {
        if (object instanceof THREE.Mesh) {
          object.geometry.dispose()
          const material = object.material
          if (Array.isArray(material)) material.forEach(m => m.dispose())
          else material.dispose()
        }
      })
    }
  }
}
