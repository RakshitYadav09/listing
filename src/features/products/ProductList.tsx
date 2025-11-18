import { useEffect, useState, useCallback } from 'react'
import { Link } from 'react-router-dom'
import type { Product, ListResponse } from '../../types'

interface ProductListState {
  products: Product[]
  loading: boolean
  error: string | null
  page: number
  limit: number
  total: number
  query: string
  category: string
  sortBy: 'name' | 'price'
  sortOrder: 'asc' | 'desc'
  minPrice: number
  maxPrice: number
}

const CATEGORIES = [
  { name: 'All Categories', value: '' },
  { name: 'Electronics', value: 'Electronics' },
  { name: 'Home & Garden', value: 'Home' },
  { name: 'Clothing', value: 'Clothing' },
  { name: 'Books', value: 'Books' }
]

export function ProductList() {
  const [state, setState] = useState<ProductListState>({
    products: [],
    loading: false,
    error: null,
    page: 1,
    limit: 8,
    total: 0,
    query: '',
    category: '',
    sortBy: 'name',
    sortOrder: 'asc',
    minPrice: 0,
    maxPrice: 1000
  })

  const fetchProducts = useCallback(async () => {
    setState(prev => ({ ...prev, loading: true, error: null }))
    
    try {
      const params = new URLSearchParams({
        page: state.page.toString(),
        limit: state.limit.toString(),
        query: state.query,
        category: state.category
      })

      const response = await fetch(`/products?${params}`)
      if (!response.ok) {
        throw new Error('Failed to fetch products')
      }

      const data: ListResponse<Product> = await response.json()
      
      // Sort products client-side
      const sortedProducts = [...data.items].sort((a, b) => {
        const aVal = state.sortBy === 'name' ? a.name : a.price
        const bVal = state.sortBy === 'name' ? b.name : b.price
        
        if (typeof aVal === 'string' && typeof bVal === 'string') {
          return state.sortOrder === 'asc' 
            ? aVal.localeCompare(bVal)
            : bVal.localeCompare(aVal)
        }
        
        return state.sortOrder === 'asc' 
          ? (aVal as number) - (bVal as number)
          : (bVal as number) - (aVal as number)
      })

      setState(prev => ({
        ...prev,
        products: sortedProducts,
        total: data.total,
        loading: false
      }))
    } catch (error) {
      setState(prev => ({
        ...prev,
        loading: false,
        error: error instanceof Error ? error.message : 'An error occurred'
      }))
    }
  }, [state.page, state.limit, state.query, state.category, state.sortBy, state.sortOrder])

  useEffect(() => {
    fetchProducts()
  }, [fetchProducts])

  const handleSearch = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const formData = new FormData(e.currentTarget)
    const searchQuery = formData.get('search') as string
    setState(prev => ({ ...prev, query: searchQuery, page: 1 }))
  }

  const handleCategoryFilter = (category: string) => {
    setState(prev => ({ ...prev, category, page: 1 }))
  }

  const handleSort = (sortBy: 'name' | 'price') => {
    setState(prev => ({
      ...prev,
      sortBy,
      sortOrder: prev.sortBy === sortBy && prev.sortOrder === 'asc' ? 'desc' : 'asc'
    }))
  }

  const handlePageChange = (newPage: number) => {
    setState(prev => ({ ...prev, page: newPage }))
  }

  const totalPages = Math.ceil(state.total / state.limit)
  const startItem = (state.page - 1) * state.limit + 1
  const endItem = Math.min(state.page * state.limit, state.total)

  return (
    <div className="marketplace-container">
      {/* Left Sidebar - Categories & Filters */}
      <aside className="sidebar">
        <h2 className="sidebar-title">Category</h2>
        <div className="category-list">
          {CATEGORIES.map((cat) => (
            <label key={cat.value} className="category-item">
              <input
                type="radio"
                name="category"
                value={cat.value}
                checked={state.category === cat.value}
                onChange={(e) => handleCategoryFilter(e.target.value)}
              />
              <span>{cat.name}</span>
            </label>
          ))}
        </div>

        <h2 className="sidebar-title">Price</h2>
        <div className="price-filter">
          <div className="price-inputs">
            <input
              type="number"
              placeholder="Min"
              value={state.minPrice}
              onChange={(e) => setState(prev => ({ ...prev, minPrice: Number(e.target.value) || 0 }))}
              className="price-input"
            />
            <span className="price-separator">to</span>
            <input
              type="number"
              placeholder="Max"
              value={state.maxPrice}
              onChange={(e) => setState(prev => ({ ...prev, maxPrice: Number(e.target.value) || 1000 }))}
              className="price-input"
            />
          </div>
        </div>
      </aside>

      {/* Main Content - Products */}
      <main className="main-content">
        {/* Search Bar */}
        <div className="search-section">
          <form onSubmit={handleSearch} className="search-form" role="search" aria-label="Search products">
            <label htmlFor="search-input" className="visually-hidden">Search products by name</label>
            <input
              id="search-input"
              type="search"
              name="search"
              placeholder="Search products..."
              defaultValue={state.query}
              className="search-input"
              aria-describedby="search-help"
            />
            <button type="submit" className="search-button">Search</button>
          </form>
          <span id="search-help" className="visually-hidden">Enter product name to search</span>
        </div>

        {/* Toolbar */}
        <div className="toolbar">
          <div className="results-count" aria-live="polite">
            {!state.loading && state.products.length > 0 && (
              <span>Showing {startItem}-{endItem} of {state.total} products</span>
            )}
          </div>
          <div className="sort-controls">
            <label htmlFor="sort-select" className="sort-label">Sort by:</label>
            <select
              id="sort-select"
              value={`${state.sortBy}-${state.sortOrder}`}
              onChange={(e) => {
                const [by, order] = e.target.value.split('-') as ['name' | 'price', 'asc' | 'desc']
                setState(prev => ({ ...prev, sortBy: by, sortOrder: order }))
              }}
              className="sort-select"
            >
              <option value="name-asc">Name (A-Z)</option>
              <option value="name-desc">Name (Z-A)</option>
              <option value="price-asc">Price (Low to High)</option>
              <option value="price-desc">Price (High to Low)</option>
            </select>
          </div>
        </div>

        {/* Loading State */}
        {state.loading && (
          <div className="loading-state" aria-live="polite">
            <p>Loading products...</p>
          </div>
        )}

        {/* Error State */}
        {state.error && (
          <div className="error-state" role="alert">
            <p>Error: {state.error}</p>
            <button onClick={fetchProducts} className="retry-button">
              Try Again
            </button>
          </div>
        )}

        {/* Empty State */}
        {!state.loading && !state.error && state.products.length === 0 && (
          <div className="empty-state" data-testid="empty-state">
            <p>No products found.</p>
            {(state.query || state.category) && (
              <button 
                onClick={() => setState(prev => ({ ...prev, query: '', category: '', page: 1 }))}
                className="clear-filters-button"
              >
                Clear filters
              </button>
            )}
          </div>
        )}

        {/* Products Grid */}
        {!state.loading && !state.error && state.products.length > 0 && (
          <>
            <div className="products-grid" data-testid="products-list">
              {state.products.map(product => (
                <article key={product.id} className="product-card">
                  <Link to={`/products/${product.id}`} className="product-link">
                    <div className="product-image-placeholder">
                      {product.category}
                    </div>
                    <div className="product-info">
                      <h3 className="product-name">{product.name}</h3>
                      <p className="product-category">{product.category}</p>
                      <p className="product-price">${(product.price / 100).toFixed(2)}</p>
                      <p className={`product-stock ${product.inStock ? 'in-stock' : 'out-of-stock'}`}>
                        {product.inStock ? 'In Stock' : 'Out of Stock'}
                      </p>
                    </div>
                  </Link>
                </article>
              ))}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <nav aria-label="Pagination" className="pagination">
                <button
                  onClick={() => handlePageChange(state.page - 1)}
                  disabled={state.page === 1}
                  className="pagination-button"
                  aria-label="Go to previous page"
                >
                  Previous
                </button>

                <div className="page-numbers">
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map(pageNum => (
                    <button
                      key={pageNum}
                      onClick={() => handlePageChange(pageNum)}
                      className={`page-button ${pageNum === state.page ? 'current' : ''}`}
                      aria-current={pageNum === state.page ? 'page' : undefined}
                      aria-label={`Go to page ${pageNum}`}
                    >
                      {pageNum}
                    </button>
                  ))}
                </div>

                <button
                  onClick={() => handlePageChange(state.page + 1)}
                  disabled={state.page === totalPages}
                  className="pagination-button"
                  aria-label="Go to next page"
                >
                  Next
                </button>
              </nav>
            )}
          </>
        )}
      </main>
    </div>
  )
}
