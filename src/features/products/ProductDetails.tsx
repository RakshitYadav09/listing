import { useParams, Link } from 'react-router-dom'
import { useState, useEffect } from 'react'
import type { Product } from '../../types'

interface ProductDetailsState {
  product: Product | null
  loading: boolean
  error: string | null
}

export function ProductDetails() {
  const { id } = useParams<{ id: string }>()
  const [state, setState] = useState<ProductDetailsState>({
    product: null,
    loading: false,
    error: null
  })

  useEffect(() => {
    if (!id) {
      setState(prev => ({ ...prev, error: 'Product ID is required' }))
      return
    }

    const fetchProduct = async () => {
      setState(prev => ({ ...prev, loading: true, error: null }))
      
      try {
        const response = await fetch(`/products/${id}`)
        if (!response.ok) {
          if (response.status === 404) {
            throw new Error('Product not found')
          }
          throw new Error('Failed to fetch product details')
        }

        const product: Product = await response.json()
        setState(prev => ({ ...prev, product, loading: false }))
      } catch (error) {
        setState(prev => ({
          ...prev,
          loading: false,
          error: error instanceof Error ? error.message : 'An error occurred'
        }))
      }
    }

    fetchProduct()
  }, [id])

  // Loading State
  if (state.loading) {
    return (
      <div className="details-container">
        <div className="details-header">
          <Link to="/" className="back-button">← Back to Products</Link>
        </div>
        <div className="loading-state" aria-live="polite">
          <p>Loading product details...</p>
        </div>
      </div>
    )
  }

  // Error State
  if (state.error) {
    return (
      <div className="details-container">
        <div className="details-header">
          <Link to="/" className="back-button">← Back to Products</Link>
        </div>
        <div className="error-state" role="alert">
          <h1>Error</h1>
          <p>{state.error}</p>
          <button 
            onClick={() => window.location.reload()} 
            className="retry-button"
          >
            Try Again
          </button>
        </div>
      </div>
    )
  }

  // Product not found
  if (!state.product) {
    return (
      <div className="details-container">
        <div className="details-header">
          <Link to="/" className="back-button">← Back to Products</Link>
        </div>
        <div className="error-state" role="alert">
          <h1>Product Not Found</h1>
          <p>The product you're looking for doesn't exist.</p>
        </div>
      </div>
    )
  }

  const { product } = state

  return (
    <div className="details-container">
      <div className="details-header">
        <Link to="/" className="back-button">← Back to Products</Link>
      </div>

      <div className="details-content">
        <div className="details-image">
          <div className="image-placeholder">
            {product.category}
          </div>
        </div>

        <div className="details-info">
          <h1 className="details-title">{product.name}</h1>
          
          <div className="details-meta">
            <span className="details-category">{product.category}</span>
            <span className={`details-stock ${product.inStock ? 'in-stock' : 'out-of-stock'}`}>
              {product.inStock ? 'In Stock' : 'Out of Stock'}
            </span>
          </div>

          <div className="details-price">
            ${(product.price / 100).toFixed(2)}
          </div>

          {product.description && (
            <div className="details-description">
              <h2>About this item</h2>
              <p>{product.description}</p>
            </div>
          )}

          <div className="details-specs">
            <h2>Product Details</h2>
            <dl>
              <dt>Product ID</dt>
              <dd>{product.id}</dd>
              
              <dt>Category</dt>
              <dd>{product.category}</dd>
              
              <dt>Availability</dt>
              <dd>{product.inStock ? 'In Stock' : 'Out of Stock'}</dd>
            </dl>
          </div>

          <div className="details-actions">
            <button 
              className="add-to-cart-btn"
              disabled={!product.inStock}
              onClick={() => alert('Add to cart functionality would be implemented here')}
            >
              {product.inStock ? 'Add to Cart' : 'Out of Stock'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
