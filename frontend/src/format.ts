const wholePln = new Intl.NumberFormat('pl-PL', {
  style: 'currency',
  currency: 'PLN',
  maximumFractionDigits: 0,
})

const exactPln = new Intl.NumberFormat('pl-PL', {
  style: 'currency',
  currency: 'PLN',
  minimumFractionDigits: 2,
})

/** 4999 → „4999 zł”, 2055.55 → „2055,55 zł”. */
export function formatPrice(value: number): string {
  return Number.isInteger(value) ? wholePln.format(value) : exactPln.format(value)
}

/** Rabat w procentach, zaokrąglony do całości. */
export function discountPercent(standard: number, promo: number): number {
  if (standard <= 0) return 0
  return Math.round(((standard - promo) / standard) * 100)
}

/** Polska odmiana: 1 produkt, 2 produkty, 5 produktów. */
export function pluralProducts(count: number): string {
  const lastTwo = count % 100
  const last = count % 10
  if (count === 1) return 'produkt'
  if (last >= 2 && last <= 4 && (lastTwo < 12 || lastTwo > 14)) return 'produkty'
  return 'produktów'
}
