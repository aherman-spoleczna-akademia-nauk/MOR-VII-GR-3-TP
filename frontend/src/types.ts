/** Odpowiada ProductPromoDto z API (JSON w camelCase). */
export interface PromoProduct {
  id: string
  title: string | null
  standardPrice: number
  promotionPrice: number
  categoryName: string | null
  brandName: string | null
  photoUrl: string | null
}
