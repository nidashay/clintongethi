import * as THREE from 'three'

const vertexShader = `
uniform float uTime;
uniform float uVelocity;
uniform float uScroll;
attribute float aSize;
varying float vAlpha;
void main() {
  vec3 p = position;
  p.y = mod(p.y + uTime * (0.12 + aSize * 0.04) + 180.0, 180.0) - 90.0;
  p.x += sin(uTime * 0.12 + position.y * 0.08) * 0.22 + uVelocity * 0.0008;
  p.z += sin(uTime * 0.2 + position.x) * 0.12;
  vec4 mvPosition = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mvPosition;
  gl_PointSize = aSize * (115.0 / -mvPosition.z) * (1.0 + min(abs(uVelocity) * 0.006, 1.4));
  vAlpha = 0.28 + 0.42 * sin(uTime * 0.25 + position.x * 0.3);
}`
const fragmentShader = `
varying float vAlpha;
void main() {
  vec2 p = gl_PointCoord - 0.5;
  float d = length(p);
  float alpha = smoothstep(0.5, 0.05, d) * vAlpha;
  gl_FragColor = vec4(0.56, 0.88, 0.86, alpha);
}`

export class MarineSnow {
  readonly points: THREE.Points<THREE.BufferGeometry, THREE.ShaderMaterial>

  constructor(scene: THREE.Scene, count = 2600) {
    const geometry = new THREE.BufferGeometry()
    const positions = new Float32Array(count * 3)
    const sizes = new Float32Array(count)
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 42
      positions[i * 3 + 1] = (Math.random() - 0.5) * 180
      positions[i * 3 + 2] = (Math.random() - 0.5) * 30
      sizes[i] = 0.45 + Math.random() * 1.65
    }
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    geometry.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1))
    const material = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: { uTime: { value: 0 }, uVelocity: { value: 0 }, uScroll: { value: 0 } },
      vertexShader,
      fragmentShader,
    })
    this.points = new THREE.Points(geometry, material)
    scene.add(this.points)
  }

  update(time: number, scroll: number, velocity: number): void {
    this.points.material.uniforms.uTime.value = time
    this.points.material.uniforms.uScroll.value = scroll
    this.points.material.uniforms.uVelocity.value = velocity
  }

  dispose(): void {
    this.points.geometry.dispose()
    this.points.material.dispose()
  }
}