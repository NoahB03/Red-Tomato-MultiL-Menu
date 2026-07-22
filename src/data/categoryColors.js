// A curated palette — assigned to sections in the order they first appear,
// so colors stay stable as long as sections aren't reordered/renamed.
const PALETTE = [
  { name: 'mustard', hex: '#D4A017' },
  { name: 'light orange', hex: '#F0995C' },
  { name: 'sage', hex: '#8A9A5B' },
  { name: 'dusty blue', hex: '#5D8AA8' },
  { name: 'plum', hex: '#8E6C88' },
  { name: 'terracotta', hex: '#C3653A' },
  { name: 'teal', hex: '#4C8577' },
  { name: 'rose', hex: '#C07A82' },
  { name: 'olive', hex: '#7A7A3F' },
  { name: 'slate', hex: '#6B7A8F' },
]

export function sectionColor(section, allSections) {
  if (!section) return '#B8B2A0' // neutral for "no section"
  const idx = allSections.indexOf(section)
  if (idx === -1) return '#B8B2A0'
  return PALETTE[idx % PALETTE.length].hex
}
