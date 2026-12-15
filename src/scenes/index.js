import AjantaCave from './AjantaCave.jsx'
import StarryNight from './StarryNight.jsx'

// The walkable worlds that are built, keyed by the id of the artwork each one
// is made from. An artwork marked `walkable` with no entry here keeps its
// "coming soon" door in the hub.
export const SCENES = {
  'starry-night': StarryNight,
  padmapani: AjantaCave,
}
