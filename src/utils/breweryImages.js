// Photo d'illustration associée à chaque brewery_type de l'API Open Brewery DB (US-4.1).
// L'API ne fournit pas de photo : sources et licences dans src/assets/images/CREDITS.md.
import microImage from '@/assets/images/micro.webp'
import brewpubImage from '@/assets/images/brewpub.webp'
import regionalImage from '@/assets/images/regional.webp'
import defaultImage from '@/assets/images/default.webp'

// Mêmes familles que les couleurs de badge (voir breweryTypes.js)
const BREWERY_IMAGES = {
  micro: microImage,
  nano: microImage,
  brewpub: brewpubImage,
  bar: brewpubImage,
  taproom: brewpubImage,
  beergarden: brewpubImage,
  regional: regionalImage,
  large: regionalImage,
}

/**
 * Photo d'un type de brasserie (image générique si le type est inconnu, absent ou sans photo).
 * @param {string|null|undefined} type - brewery_type renvoyé par l'API
 * @returns {string} adresse de l'image
 */
export function breweryImageOf(type) {
  return BREWERY_IMAGES[type] || defaultImage
}
