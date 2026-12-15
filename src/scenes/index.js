import AjantaCave from './AjantaCave.jsx'
import { TEXTURES as ajantaTextures } from './ajantaLayout.js'
import StarryNight from './StarryNight.jsx'
import { TEXTURES as starryTextures } from './starryNightLayout.js'

// The walkable worlds that are built, keyed by the id of the artwork each one
// is made from. An artwork marked `walkable` with no entry here keeps its
// "coming soon" door in the hub.
export const SCENES = {
  'starry-night': StarryNight,
  padmapani: AjantaCave,
}

// Every texture the worlds load, so the hub can fetch them ahead of time.
export const WORLD_TEXTURES = [...starryTextures, ...ajantaTextures]
