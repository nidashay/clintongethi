import * as THREE from 'three'

export interface Milestone {
  id: string
  title: string
  depth: number
  coordinate: string
  description: string
  accent: string
  fog: { color: THREE.ColorRepresentation; near: number; far: number }
  camera: { y: number; z: number; x: number }
}

export const milestones: Milestone[] = [
  { id: 'surface', title: 'THE SURFACE', depth: 0, coordinate: '00°00′ N / 000°00′ E', description: 'Every idea begins somewhere.', accent: '#a5f3e5', fog: { color: '#061b24', near: 8, far: 58 }, camera: { x: 0, y: 0, z: 8 } },
  { id: 'twilight', title: 'THE TWILIGHT ZONE', depth: 200, coordinate: '200 M BELOW', description: 'Curiosity pulls me beyond the familiar.', accent: '#70d6ce', fog: { color: '#082b3a', near: 8, far: 55 }, camera: { x: 0.4, y: -28, z: 7 } },
  { id: 'midnight', title: 'THE MIDNIGHT ZONE', depth: 1000, coordinate: '1,000 M BELOW', description: 'Building systems, breaking assumptions, learning in public.', accent: '#7b9cff', fog: { color: '#101d3b', near: 7, far: 48 }, camera: { x: -0.4, y: -62, z: 6 } },
  { id: 'abyss', title: 'THE ABYSS', depth: 4000, coordinate: '4,000 M BELOW', description: 'The interesting problems live where the light gets scarce.', accent: '#c5a5ff', fog: { color: '#160f32', near: 6, far: 42 }, camera: { x: 0.2, y: -96, z: 5 } },
  { id: 'hadal', title: 'THE HADAL ZONE', depth: 8000, coordinate: '8,000 M BELOW', description: 'Still exploring. Still making things worth discovering.', accent: '#ffb58a', fog: { color: '#1b1027', near: 5, far: 38 }, camera: { x: 0, y: -132, z: 4 } },
]