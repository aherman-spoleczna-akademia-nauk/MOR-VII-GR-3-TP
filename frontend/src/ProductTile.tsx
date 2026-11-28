import { useState } from 'react'
import type { PromoProduct } from './types'
import { discountPercent, formatPrice } from './format'

interface Props {
  product: PromoProduct
  index: number
}

export function ProductTile({ product, index }: Props) {
  const [imageFailed, setImageFailed] = useState(false)
  const discount = discountPercent(product.standardPrice, product.promotionPrice)
  const saving = product.standardPrice - product.promotionPrice
  const title = product.title ?? 'Produkt bez nazwy'
  const showImage = product.photoUrl && !imageFailed

  return (
    <article className="tile" style={{ '--i': index } as React.CSSProperties}>
      <div className="tile__media">
        {showImage ? (
          <img
            src={product.photoUrl!}
            alt={title}
            loading="lazy"
            onError={() => setImageFailed(true)}
          />
        ) : (
          <span className="tile__fallback" aria-hidden="true">
            {product.brandName ?? '—'}
          </span>
        )}
        {discount > 0 && (
          <span className="tag tag--tile" aria-label={`Rabat ${discount} procent`}>
            −{discount}%
          </span>
        )}
      </div>

      <div className="tile__body">
        <p className="tile__meta">
          <span className="tile__brand">{product.brandName}</span>
          <span className="tile__category">{product.categoryName}</span>
        </p>
        <h3 className="tile__title">{title}</h3>

        <div className="tile__prices">
          <p className="price-now">
            <span className="visually-hidden">Cena promocyjna: </span>
            {formatPrice(product.promotionPrice)}
          </p>
          <p className="price-was">
            <span className="visually-hidden">Cena regularna: </span>
            <s>{formatPrice(product.standardPrice)}</s>
          </p>
        </div>
        {saving > 0 && <p className="tile__saving">Oszczędzasz {formatPrice(saving)}</p>}
      </div>
    </article>
  )
}

export function TileSkeleton() {
  return (
    <div className="tile tile--skeleton" aria-hidden="true">
      <div className="tile__media" />
      <div className="tile__body">
        <span className="skeleton-line skeleton-line--short" />
        <span className="skeleton-line" />
        <span className="skeleton-line skeleton-line--price" />
      </div>
    </div>
  )
}
