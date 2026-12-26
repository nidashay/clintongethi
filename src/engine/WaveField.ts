import * as THREE from 'three'

interface WaveLayer {
  line: THREE.Line<THREE.BufferGeometry, THREE.LineBasicMaterial>
  points: THREE.Points<THREE.BufferGeometry, THREE.PointsMaterial>
  positions: Float32Array
  checkpoints: THREE.Mesh[]
  amplitude: number
  frequency: number
  speed: number
  phase: number
  y: number
  width: number
}

export class WaveField {
  private group = new THREE.Group()
  private layers: WaveLayer[] = []
  private readonly count = 220
  private readonly checkpointCount = 5

  constructor(camera: THREE.Camera) {
    this.group.position.set(0, 0, -9)
    camera.add(this.group)
    this.layers = [
      this.createLayer({ amplitude: 0.62, frequency: 1.35, speed: 0.42, phase: 0.3, y: 1.15, width: 17.5, color: '#a5f3e5', pointSize: 0.075 }),
      this.createLayer({ amplitude: 0.22, frequency: 2.65, speed: -0.71, phase: 2.1, y: -0.95, width: 12.5, color: '#78a9ff', pointSize: 0.045 }),
    ]
  }

  private createLayer(config: { amplitude: number; frequency: number; speed: number; phase: number; y: number; width: number; color: string; pointSize: number }): WaveLayer {
    const positions = new Float32Array(this.count * 3)
    const geometry = new THREE.BufferGeometry()
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3).setUsage(THREE.DynamicDrawUsage))
    geometry.setDrawRange(0, 0)
    const line = new THREE.Line(geometry, new THREE.LineBasicMaterial({ color: config.color, transparent: true, opacity: 0.72 }))
    line.frustumCulled = false

    const pointGeometry = new THREE.BufferGeometry()
    pointGeometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(this.count * 3), 3).setUsage(THREE.DynamicDrawUsage))
    pointGeometry.setDrawRange(0, 0)
    const points = new THREE.Points(pointGeometry, new THREE.PointsMaterial({ color: config.color, size: config.pointSize, transparent: true, opacity: 0.9, sizeAttenuation: true }))
    points.frustumCulled = false

    const checkpoints = Array.from({ length: this.checkpointCount }, (_, index) => {
      const marker = new THREE.Mesh(
        new THREE.SphereGeometry(index === 0 ? 0.075 : 0.055, 12, 12),
        new THREE.MeshBasicMaterial({ color: config.color, transparent: true, opacity: 0.12 })
      )
      marker.visible = false
      this.group.add(marker)
      return marker
    })
    this.group.add(line, points)
    return { line, points, positions, checkpoints, amplitude: config.amplitude, frequency: config.frequency, speed: config.speed, phase: config.phase, y: config.y, width: config.width }
  }

  update(time: number, progress: number, velocity: number, reducedMotion: boolean): void {
    const reveal = THREE.MathUtils.smoothstep(progress, 0.015, 0.98)
    this.layers.forEach((layer, layerIndex) => {
      const phase = layer.phase + (reducedMotion ? 0 : time * layer.speed) + Math.min(Math.abs(velocity), 3) * 0.035
      const visibleCount = Math.max(10, Math.floor((this.count - 1) * reveal))
      const attribute = layer.line.geometry.getAttribute('position') as THREE.BufferAttribute
      const pointAttribute = layer.points.geometry.getAttribute('position') as THREE.BufferAttribute
      const points = pointAttribute.array as Float32Array
      for (let i = 0; i < this.count; i += 1) {
        const t = i / (this.count - 1)
        const x = (t - 0.5) * layer.width
        const envelope = 0.7 + 0.3 * Math.sin(t * Math.PI)
        const y = layer.y + Math.sin(t * Math.PI * 2 * layer.frequency + phase) * layer.amplitude * envelope
          + Math.sin(t * Math.PI * 4.1 - phase * 0.63) * layer.amplitude * 0.16
        const z = Math.sin(t * 9 + phase) * 0.13
        layer.positions[i * 3] = x
        layer.positions[i * 3 + 1] = y
        layer.positions[i * 3 + 2] = z
        points[i * 3] = x
        points[i * 3 + 1] = y
        points[i * 3 + 2] = z + 0.015
      }
      attribute.needsUpdate = true
      pointAttribute.needsUpdate = true
      layer.line.geometry.setDrawRange(0, visibleCount)
      layer.points.geometry.setDrawRange(0, visibleCount)

      layer.checkpoints.forEach((marker, index) => {
        const checkpointProgress = (index + 1) / (this.checkpointCount + 1)
        const reached = reveal >= checkpointProgress
        const sample = Math.min(this.count - 1, Math.floor(checkpointProgress * (this.count - 1)))
        marker.visible = reveal > checkpointProgress - 0.045
        marker.position.set(layer.positions[sample * 3], layer.positions[sample * 3 + 1], layer.positions[sample * 3 + 2] + 0.025)
        const pulse = reached ? 0.8 + Math.sin(time * 3.2 + index * 1.7 + layerIndex) * 0.2 : 0.22
        ;(marker.material as THREE.MeshBasicMaterial).opacity = pulse
        const scale = reached ? 1 + Math.max(0, Math.sin(time * 3 + index)) * 0.55 : 0.72
        marker.scale.setScalar(scale)
      })
    })
  }

  dispose(): void {
    this.layers.forEach((layer) => {
      layer.line.geometry.dispose()
      layer.line.material.dispose()
      layer.points.geometry.dispose()
      layer.points.material.dispose()
      layer.checkpoints.forEach((marker) => {
        marker.geometry.dispose()
        ;(marker.material as THREE.Material).dispose()
      })
    })
    this.group.removeFromParent()
  }
}
