import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { BrowserRouter } from 'react-router-dom'
import { ProductList } from '../features/products/ProductList'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import '@testing-library/jest-dom'

// Mock the fetch function
const mockFetch = vi.fn()
global.fetch = mockFetch as any

const mockProducts = {
  items: [
    {
      id: 'p-1',
      name: 'Test Product 1',
      price: 1000,
      category: 'Electronics',
      inStock: true,
      description: 'A test product'
    },
    {
      id: 'p-2',
      name: 'Test Product 2',
      price: 2000,
      category: 'Home',
      inStock: false,
      description: 'Another test product'
    }
  ],
  page: 1,
  limit: 8,
  total: 2
}

const renderWithRouter = (component: React.ReactElement) => {
  return render(
    <BrowserRouter>
      {component}
    </BrowserRouter>
  )
}

describe('ProductList', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('renders loading state initially', () => {
    mockFetch.mockImplementationOnce(() => 
      Promise.resolve({
        ok: true,
        json: () => Promise.resolve(mockProducts)
      })
    )

    renderWithRouter(<ProductList />)
    
    expect(screen.getByText('Loading products...')).toBeInTheDocument()
  })

  it('renders products after successful fetch', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve(mockProducts)
    })

    renderWithRouter(<ProductList />)

    await waitFor(() => {
      expect(screen.getByText('Test Product 1')).toBeInTheDocument()
      expect(screen.getByText('Test Product 2')).toBeInTheDocument()
    })

    expect(screen.getByText('$10.00')).toBeInTheDocument()
    expect(screen.getByText('$20.00')).toBeInTheDocument()
  })

  it('renders error state when fetch fails', async () => {
    mockFetch.mockRejectedValueOnce(new Error('Failed to fetch'))

    renderWithRouter(<ProductList />)

    await waitFor(() => {
      expect(screen.getByText(/Error: Failed to fetch/)).toBeInTheDocument()
    })

    expect(screen.getByText('Try Again')).toBeInTheDocument()
  })

  it('renders empty state when no products found', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve({
        items: [],
        page: 1,
        limit: 8,
        total: 0
      })
    })

    renderWithRouter(<ProductList />)

    await waitFor(() => {
      expect(screen.getByText('No products found.')).toBeInTheDocument()
    })
  })

  it('handles search functionality', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve(mockProducts)
    })

    renderWithRouter(<ProductList />)

    await waitFor(() => {
      expect(screen.getByText('Test Product 1')).toBeInTheDocument()
    })

    const searchInput = screen.getByPlaceholderText('Search products...')
    const searchButton = screen.getByText('Search')

    fireEvent.change(searchInput, { target: { value: 'electronics' } })
    fireEvent.click(searchButton)

    // Check that fetch was called with search parameters
    expect(mockFetch).toHaveBeenCalledWith(expect.stringContaining('query=electronics'))
  })

  it('handles category filtering', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve(mockProducts)
    })

    renderWithRouter(<ProductList />)

    await waitFor(() => {
      expect(screen.getByText('Test Product 1')).toBeInTheDocument()
    })

    const electronicsFilter = screen.getByDisplayValue('Electronics')
    fireEvent.click(electronicsFilter)

    // Check that fetch was called with category parameters
    expect(mockFetch).toHaveBeenCalledWith(expect.stringContaining('category=Electronics'))
  })

  it('handles sorting', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve(mockProducts)
    })

    renderWithRouter(<ProductList />)

    await waitFor(() => {
      expect(screen.getByText('Test Product 1')).toBeInTheDocument()
    })

    const priceSort = screen.getByText(/Price/)
    fireEvent.click(priceSort)

    // Verify that products are re-rendered (sorting happens client-side)
    await waitFor(() => {
      expect(screen.getByText('Test Product 1')).toBeInTheDocument()
    })
  })

  it('displays stock status correctly', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve(mockProducts)
    })

    renderWithRouter(<ProductList />)

    await waitFor(() => {
      expect(screen.getByText('In Stock')).toBeInTheDocument()
      expect(screen.getByText('Out of Stock')).toBeInTheDocument()
    })
  })

  it('has accessible search form', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve(mockProducts)
    })

    renderWithRouter(<ProductList />)

    const searchInput = screen.getByLabelText('Search products by name')
    expect(searchInput).toBeInTheDocument()
    expect(searchInput).toHaveAttribute('type', 'search')

    const searchHelp = screen.getByText('Enter product name to search')
    expect(searchHelp).toBeInTheDocument()
  })

  it('has accessible filter controls', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve(mockProducts)
    })

    renderWithRouter(<ProductList />)

    const categoryFieldset = screen.getByText('Filter by category')
    expect(categoryFieldset).toBeInTheDocument()

    const allCategoriesOption = screen.getByLabelText('All Categories')
    expect(allCategoriesOption).toBeInTheDocument()
    expect(allCategoriesOption).toHaveAttribute('type', 'radio')
  })
})