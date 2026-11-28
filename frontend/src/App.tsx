import { useCallback, useEffect, useMemo, useState } from 'react'
import { fetchPromoProducts } from './api'
import { discountPercent, pluralProducts } from './format'
import { ProductTile, TileSkeleton } from './ProductTile'
import type { PromoProduct } from './types'

type LoadState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'ready'; products: PromoProduct[] }

type SortKey = 'discount' | 'price-asc' | 'price-desc' | 'name'

const ALL = 'Wszystkie'

const sorters: Record<SortKey, (a: PromoProduct, b: PromoProduct) => number> = {
  discount: (a, b) =>
    discountPercent(b.standardPrice, b.promotionPrice) -
    discountPercent(a.standardPrice, a.promotionPrice),
  'price-asc': (a, b) => a.promotionPrice - b.promotionPrice,
  'price-desc': (a, b) => b.promotionPrice - a.promotionPrice,
  name: (a, b) => (a.title ?? '').localeCompare(b.title ?? '', 'pl'),
}

export default function App() {
  const [state, setState] = useState<LoadState>({ status: 'loading' })
  const [category, setCategory] = useState(ALL)
  const [sort, setSort] = useState<SortKey>('discount')

  const load = useCallback((signal?: AbortSignal) => {
    setState({ status: 'loading' })
    fetchPromoProducts(signal)
      .then((products) => setState({ status: 'ready', products }))
      .catch((error: unknown) => {
        if (signal?.aborted) return
        setState({
          status: 'error',
          message: error instanceof Error ? error.message : 'Nieznany błąd',
        })
      })
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    load(controller.signal)
    return () => controller.abort()
  }, [load])

  const products = useMemo(() => (state.status === 'ready' ? state.products : []), [state])

  const categories = useMemo(() => {
    const counts = new Map<string, number>()
    for (const p of products) {
      const name = p.categoryName ?? 'Inne'
      counts.set(name, (counts.get(name) ?? 0) + 1)
    }
    return [...counts.entries()].sort(([a], [b]) => a.localeCompare(b, 'pl'))
  }, [products])

  const visible = useMemo(() => {
    const filtered =
      category === ALL ? products : products.filter((p) => (p.categoryName ?? 'Inne') === category)
    return [...filtered].sort(sorters[sort])
  }, [products, category, sort])

  const maxDiscount = useMemo(
    () => Math.max(0, ...products.map((p) => discountPercent(p.standardPrice, p.promotionPrice))),
    [products],
  )

  return (
    <>
      <header className="masthead">
        <div className="masthead__inner">
          <a className="wordmark" href="/">
            Mappery
          </a>
          <p className="masthead__note">Elektronika i AGD</p>
        </div>
      </header>

      <section className="hero" aria-labelledby="hero-title">
        <div className="hero__inner">
          <div className="hero__copy">
            <h1 id="hero-title" className="hero__title">
              Teraz taniej
            </h1>
            <p className="hero__lede">
              {state.status === 'ready' && products.length > 0
                ? `Obniżyliśmy ceny ${products.length} ${pluralProducts(products.length)} z ${categories.length} kategorii. Promocje obowiązują do wyczerpania zapasów.`
                : 'Wybrane telewizory, laptopy, smartfony i sprzęt AGD w niższych cenach.'}
            </p>
          </div>
          {maxDiscount > 0 && (
            <p className="tag tag--hero">
              <span className="tag__small">do</span>
              <span className="tag__big">−{maxDiscount}%</span>
            </p>
          )}
        </div>
      </section>

      <main className="catalog" aria-labelledby="catalog-title">
        <h2 id="catalog-title" className="visually-hidden">
          Produkty w promocji
        </h2>

        {state.status === 'ready' && products.length > 0 && (
          <div className="toolbar">
            <div className="chips" role="group" aria-label="Filtruj według kategorii">
              {[[ALL, products.length] as const, ...categories].map(([name, count]) => (
                <button
                  key={name}
                  type="button"
                  className="chip"
                  aria-pressed={category === name}
                  onClick={() => setCategory(name)}
                >
                  {name}
                  <span className="chip__count">{count}</span>
                </button>
              ))}
            </div>

            <label className="sort">
              <span>Sortuj</span>
              <select value={sort} onChange={(e) => setSort(e.target.value as SortKey)}>
                <option value="discount">Największy rabat</option>
                <option value="price-asc">Cena: od najniższej</option>
                <option value="price-desc">Cena: od najwyższej</option>
                <option value="name">Nazwa</option>
              </select>
            </label>
          </div>
        )}

        {state.status === 'loading' && (
          <div className="grid" aria-busy="true" aria-label="Wczytywanie produktów">
            {Array.from({ length: 8 }, (_, i) => (
              <TileSkeleton key={i} />
            ))}
          </div>
        )}

        {state.status === 'error' && (
          <div className="notice" role="alert">
            <h3>Nie udało się wczytać promocji</h3>
            <p>
              Strona nie połączyła się z API ({state.message}). Uruchom API poleceniem{' '}
              <code>dotnet run</code> w katalogu projektu i spróbuj ponownie.
            </p>
            <button type="button" className="button" onClick={() => load()}>
              Spróbuj ponownie
            </button>
          </div>
        )}

        {state.status === 'ready' && products.length === 0 && (
          <div className="notice">
            <h3>Brak produktów w promocji</h3>
            <p>Żaden produkt nie ma teraz obniżonej ceny. Zajrzyj tu ponownie później.</p>
          </div>
        )}

        {state.status === 'ready' && visible.length > 0 && (
          <div className="grid">
            {visible.map((product, i) => (
              <ProductTile key={product.id} product={product} index={i} />
            ))}
          </div>
        )}
      </main>

      <footer className="footer">
        <p>Ceny zawierają VAT. Liczba produktów w promocji jest ograniczona.</p>
      </footer>
    </>
  )
}
