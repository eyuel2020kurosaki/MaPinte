// Famille de couleur associée à chaque brewery_type de l'API Open Brewery DB.
// Partagée par CategoryBadge (couleur du badge) et BreweryCard (couleur du visuel).
export const BADGE_TONES = {
  micro: 'amber',
  nano: 'amber',
  brewpub: 'blue',
  bar: 'blue',
  taproom: 'blue',
  beergarden: 'blue',
  regional: 'indigo',
  large: 'indigo',
  closed: 'grey',
}

/**
 * Ton de couleur d'un type de brasserie ('neutral' si le type est inconnu ou absent).
 * @param {string|null|undefined} type - brewery_type renvoyé par l'API
 * @returns {string}
 */
export function badgeToneOf(type) {
  return BADGE_TONES[type] || 'neutral'
}
