uniform float uTime;
uniform float uScroll;
uniform float uVelocity;
uniform vec2 uResolution;
varying vec2 vUv;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
             mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0)), f.x), f.y);
}
void main() {
  vec2 uv = vUv;
  float aspect = uResolution.x / max(uResolution.y, 1.0);
  vec2 p = (uv - 0.5) * vec2(aspect, 1.0);
  float speed = uTime * 0.055 + uScroll * 2.2;
  float distortion = uVelocity * 0.0018;
  float rays = 0.0;
  for (int i = 0; i < 4; i++) {
    float fi = float(i);
    vec2 q = p * (1.7 + fi * 0.72);
    q.x += sin(q.y * 2.3 + speed + fi) * (0.16 + distortion);
    q.y += speed * (0.25 + fi * 0.08);
    float n = noise(q * vec2(2.1, 0.75));
    float bands = sin(q.x * 7.0 + n * 4.0 + speed * 1.4);
    rays += pow(max(0.0, bands), 10.0) * (0.12 / (1.0 + fi * 0.5));
  }
  float halo = exp(-length(p * vec2(0.72, 0.9)) * 2.0);
  vec3 deep = vec3(0.006, 0.035, 0.052);
  vec3 teal = vec3(0.025, 0.31, 0.34);
  vec3 light = vec3(0.32, 0.78, 0.72);
  vec3 color = mix(deep, teal, halo * (0.28 + 0.22 * sin(uTime * 0.13)));
  color += light * rays * (0.28 + halo * 0.45);
  color += vec3(0.015, 0.075, 0.10) * uScroll;
  gl_FragColor = vec4(color, 1.0);
}