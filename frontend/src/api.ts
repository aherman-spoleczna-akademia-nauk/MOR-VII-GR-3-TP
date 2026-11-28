import type { PromoProduct } from './types'

/** Pobiera produkty w promocji. API zwraca 204 No Content, gdy nie ma żadnej promocji. */
export async function fetchPromoProducts(signal?: AbortSignal): Promise<PromoProduct[]> {
  const response = await fetch('/api/product/promo', { signal })

  if (response.status === 204) return []
  if (!response.ok) {
    throw new Error(`API odpowiedziało kodem ${response.status}`)
  }

  return (await response.json()) as PromoProduct[]
}
