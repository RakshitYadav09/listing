import { render, screen, waitFor } from '@testing-library/react'
import { BrowserRouter, MemoryRouter } from 'react-router-dom'
import { ProductDetails } from '../features/products/ProductDetails'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import '@testing-library/jest-dom'

// Mock the fetch function
const mockFetch = vi.fn()
global.fetch = mockFetch as any

const mockProduct = {
  id: 'p-1',
  name: 'Test Product',
  price: 2599,
  category: 'Electronics',
  inStock: true,
  description: 'A detailed description of the test product'
}

const renderWithRouter = (component: React.ReactElement, route = '/products/p-1') => {
  return render(
    <MemoryRouter initialEntries={[route]}>
      {component}
    </MemoryRouter>
  )
}

describe('ProductDetails', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('renders loading state initially', () => {
    mockFetch.mockImplementationOnce(() => 
      Promise.resolve({
        ok: true,
        json: () => Promise.resolve(mockProduct)
      })
    )

    renderWithRouter(<ProductDetails />)
    
    expect(screen.getByText('Loading product details...')).toBeInTheDocument()
  })

  it('renders product details after successful fetch', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve(mockProduct)
    })

    renderWithRouter(<ProductDetails />)

    await waitFor(() => {
      expect(screen.getByText('Test Product')).toBeInTheDocument()
    })

    expect(screen.getByText('$25.99')).toBeInTheDocument()
    expect(screen.getByText('✓ In Stock')).toBeInTheDocument()
    expect(screen.getByText('Electronics')).toBeInTheDocument()
    expect(screen.getByText('A detailed description of the test product')).toBeInTheDocument()
  })

  it('renders 404 error for non-existent product', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: false,
      status: 404
    })

    renderWithRouter(<ProductDetails />)

    await waitFor(() => {
      expect(screen.getByText('Product not found')).toBeInTheDocument()
    })
  })

  it('renders generic error for fetch failure', async () => {
    mockFetch.mockRejectedValueOnce(new Error('Network error'))

    renderWithRouter(<ProductDetails />)

    await waitFor(() => {
      expect(screen.getByText(/Network error/)).toBeInTheDocument()
    })

    expect(screen.getByText('Try Again')).toBeInTheDocument()
  })

  it('displays out of stock products correctly', async () => {
    const outOfStockProduct = {
      ...mockProduct,
      inStock: false
    }

    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve(outOfStockProduct)
    })

    renderWithRouter(<ProductDetails />)

    await waitFor(() => {
      expect(screen.getByText('✗ Out of Stock')).toBeInTheDocument()
    })

    // Add to cart button should not be present for out of stock items
    expect(screen.queryByText('Add to Cart')).not.toBeInTheDocument()
  })

  it('shows add to cart button for in-stock products', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve(mockProduct)
    })

    renderWithRouter(<ProductDetails />)

    await waitFor(() => {
      expect(screen.getByText('Add to Cart')).toBeInTheDocument()
    })
  })

  it('has accessible product information structure', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve(mockProduct)
    })

    renderWithRouter(<ProductDetails />)

    await waitFor(() => {
      // Check for proper heading structure
      const productHeading = screen.getByRole('heading', { level: 1 })
      expect(productHeading).toHaveTextContent('Test Product')
      
      // Check for description section
      const descriptionHeading = screen.getByRole('heading', { level: 2 })
      expect(descriptionHeading).toHaveTextContent('Description')
    })
  })

  it('displays product information in definition list', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve(mockProduct)
    })

    renderWithRouter(<ProductDetails />)

    await waitFor(() => {
      expect(screen.getByText('Product ID:')).toBeInTheDocument()
      expect(screen.getByText('p-1')).toBeInTheDocument()
      expect(screen.getByText('Category:')).toBeInTheDocument()
      expect(screen.getByText('Availability:')).toBeInTheDocument()
    })
  })

  it('has back navigation link', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve(mockProduct)
    })

    renderWithRouter(<ProductDetails />)

    await waitFor(() => {
      const backLink = screen.getByText('← Back to Products')
      expect(backLink).toBeInTheDocument()
      expect(backLink).toHaveAttribute('href', '/')
    })
  })
})