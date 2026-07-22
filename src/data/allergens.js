export const ALLERGENS = [
  { code: 'vegetarian', badge: 'V', color: 'bg-[#2E7D32] text-white' },
  { code: 'vegan', badge: 'VG', color: 'bg-[#9CCC65] text-ink' },
  { code: 'shellfish', badge: 'SF', color: 'bg-[#E64A19] text-white' },
  { code: 'nuts', badge: 'N', color: 'bg-[#FFB74D] text-ink' },
  { code: 'dairy', badge: 'D', color: 'bg-[#3B6FA0] text-white' },
  { code: 'gluten', badge: 'GF', color: 'bg-[#F5DD6E] text-ink' },
]

export const ALLERGEN_LABELS = {
  vegetarian: { en: 'Vegetarian', ms: 'Vegetarian', zh: '素食', de: 'Vegetarisch', ko: '채식', ja: 'ベジタリアン', hi: 'शाकाहारी', ar: 'نباتي' },
  vegan: { en: 'Vegan', ms: 'Vegan', zh: '纯素食', de: 'Vegan', ko: '비건', ja: 'ヴィーガン', hi: 'विगन', ar: 'نباتي صرف' },
  shellfish: { en: 'Contains seafood', ms: 'Mengandungi makanan laut', zh: '含海鲜', de: 'Enthält Meeresfrüchte', ko: '해산물 포함', ja: '魚介類を含む', hi: 'समुद्री भोजन युक्त', ar: 'يحتوي على المأكولات البحرية' },
  nuts: { en: 'Contains nuts', ms: 'Mengandungi kacang', zh: '含坚果', de: 'Enthält Nüsse', ko: '견과류 포함', ja: 'ナッツ類を含む', hi: 'मेवे युक्त', ar: 'يحتوي على المكسرات' },
  dairy: { en: 'Contains dairy', ms: 'Mengandungi tenusu', zh: '含乳制品', de: 'Enthält Milchprodukte', ko: '유제품 포함', ja: '乳製品を含む', hi: 'डेयरी युक्त', ar: 'يحتوي على منتجات الألبان' },
  gluten: { en: 'Gluten-free', ms: 'Bebas gluten', zh: '无麸质', de: 'Glutenfrei', ko: '글루텐 프리', ja: 'グルテンフリー', hi: 'ग्लूटेन-मुक्त', ar: 'خالٍ من الغلوتين' },
}

export function allergenLabel(code, lang) {
  return ALLERGEN_LABELS[code]?.[lang] || ALLERGEN_LABELS[code]?.en || code
}
