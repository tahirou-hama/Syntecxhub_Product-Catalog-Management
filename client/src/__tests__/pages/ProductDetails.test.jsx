import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import ProductDetails from '../../pages/ProductDetails'
import productService from '../../services/productService'

const mockNavigate = vi.fn()

vi.mock('react-router-dom', async (importOriginal) => {
  const actual = await importOriginal()

  return {
    ...actual,
    useNavigate: () => mockNavigate,
    useParams: () => ({ id: 'product-1' }),
  }
})

vi.mock('../../services/productService', () => ({
  default: {
    getProductById: vi.fn(),
    updateProduct: vi.fn(),
    deleteProduct: vi.fn(),
  },
}))

vi.mock('../../components/products/ProductImage', () => ({
  default: ({ alt }) => <img src="/test-image.jpg" alt={alt} />,
}))

vi.mock('../../components/products/ProductFormModal', () => ({
  default: ({ product, onClose, onSubmit }) => (
    <div role="dialog" aria-label="Edit product">
      <p>{product.name}</p>
      <button onClick={onClose}>Cancel Edit</button>
      <button
        onClick={() =>
          onSubmit({
            name: 'Updated Laptop',
            category: 'Electronics',
            price: 1200,
            stock: 15,
            description: 'Updated description',
          })
        }
      >
        Save Changes
      </button>
    </div>
  ),
}))

vi.mock('../../components/products/DeleteProductModal', () => ({
  default: ({ product, onClose, onConfirm }) => (
    <div role="alertdialog" aria-label="Delete product">
      <p>{product.name}</p>
      <button onClick={onClose}>Cancel Delete</button>
      <button onClick={onConfirm}>Confirm Delete</button>
    </div>
  ),
}))

const mockProduct = {
  _id: 'product-1',
  name: 'Laptop Pro',
  description: 'A professional laptop for everyday work.',
  category: 'Electronics',
  price: 999.99,
  stock: 25,
  image: 'https://example.com/laptop.jpg',
  createdAt: '2026-01-10T10:00:00.000Z',
  updatedAt: '2026-02-15T10:00:00.000Z',
}

const renderProductDetails = () =>
  render(
    <MemoryRouter initialEntries={['/products/product-1']}>
      <Routes>
        <Route
          path="/products/:id"
          element={<ProductDetails />}
        />
      </Routes>
    </MemoryRouter>,
  )

describe('ProductDetails page', () => {
  beforeEach(() => {
    vi.clearAllMocks()

    productService.getProductById.mockResolvedValue({
      product: mockProduct,
    })

    productService.updateProduct.mockResolvedValue({})
    productService.deleteProduct.mockResolvedValue({})
  })

  it('displays product information after loading', async () => {
    renderProductDetails()

    expect(
      await screen.findByRole('heading', { name: 'Laptop Pro' }),
    ).toBeInTheDocument()

    expect(screen.getAllByText('Electronics')).toHaveLength(3)
    expect(screen.getByText('$999.99')).toBeInTheDocument()
    expect(screen.getByText('25 units')).toBeInTheDocument()
    expect(
      screen.getByText('A professional laptop for everyday work.'),
    ).toBeInTheDocument()
  })

  it('displays the in-stock status', async () => {
    renderProductDetails()

    expect(
      await screen.findByText('In stock'),
    ).toBeInTheDocument()
  })

  it('displays the low-stock status', async () => {
    productService.getProductById.mockResolvedValue({
      product: { ...mockProduct, stock: 5 },
    })

    renderProductDetails()

    expect(
      await screen.findByText('Low stock'),
    ).toBeInTheDocument()
  })

  it('displays the out-of-stock status', async () => {
    productService.getProductById.mockResolvedValue({
      product: { ...mockProduct, stock: 0 },
    })

    renderProductDetails()

    expect(
      await screen.findByText('Out of stock'),
    ).toBeInTheDocument()
  })

  it('displays product timestamps', async () => {
    renderProductDetails()

    await screen.findByRole('heading', { name: 'Laptop Pro' })

    expect(screen.getByText('Date added')).toBeInTheDocument()
    expect(screen.getByText('Last updated')).toBeInTheDocument()
    expect(screen.getByText('January 10, 2026')).toBeInTheDocument()
    expect(screen.getByText('February 15, 2026')).toBeInTheDocument()
  })

  it('displays an error when the product cannot be loaded', async () => {
    productService.getProductById.mockRejectedValue(
      new Error('Network error'),
    )

    renderProductDetails()

    expect(
      await screen.findByRole('alert'),
    ).toHaveTextContent(
      'Unable to retrieve this product. Please try again.',
    )
  })

  it('displays the API error message when available', async () => {
    productService.getProductById.mockRejectedValue({
      response: {
        data: {
          message: 'Product not found.',
        },
      },
    })

    renderProductDetails()

    expect(
      await screen.findByRole('alert'),
    ).toHaveTextContent('Product not found.')
  })

  it('retries loading the product', async () => {
    const user = userEvent.setup()

    productService.getProductById
      .mockRejectedValueOnce(new Error('Network error'))
      .mockResolvedValueOnce({ product: mockProduct })

    renderProductDetails()

    await screen.findByRole('alert')

    await user.click(
      screen.getByRole('button', { name: 'Try Again' }),
    )

    expect(
      await screen.findByRole('heading', { name: 'Laptop Pro' }),
    ).toBeInTheDocument()

    expect(productService.getProductById).toHaveBeenCalledTimes(2)
  })

  it('navigates back to the products page', async () => {
    const user = userEvent.setup()

    renderProductDetails()

    await screen.findByRole('heading', { name: 'Laptop Pro' })

    await user.click(
      screen.getByRole('button', { name: /back to products/i }),
    )

    expect(mockNavigate).toHaveBeenCalledWith('/products')
  })

  it('opens the edit product modal', async () => {
    const user = userEvent.setup()

    renderProductDetails()

    await screen.findByRole('heading', { name: 'Laptop Pro' })

    await user.click(
      screen.getByRole('button', { name: 'Edit Product' }),
    )

    expect(
      screen.getByRole('dialog', { name: 'Edit product' }),
    ).toBeInTheDocument()
  })

  it('updates the product successfully', async () => {
    const user = userEvent.setup()

    productService.getProductById
      .mockResolvedValueOnce({ product: mockProduct })
      .mockResolvedValueOnce({
        product: {
          ...mockProduct,
          name: 'Updated Laptop',
          price: 1200,
          stock: 15,
        },
      })

    renderProductDetails()

    await screen.findByRole('heading', { name: 'Laptop Pro' })

    await user.click(
      screen.getByRole('button', { name: 'Edit Product' }),
    )

    await user.click(
      screen.getByRole('button', { name: 'Save Changes' }),
    )

    await waitFor(() => {
      expect(productService.updateProduct).toHaveBeenCalledWith(
        'product-1',
        expect.objectContaining({
          name: 'Updated Laptop',
          price: 1200,
          stock: 15,
        }),
      )
    })

    expect(
      await screen.findByRole('heading', { name: 'Updated Laptop' }),
    ).toBeInTheDocument()
  })

  it('opens and closes the delete confirmation dialog', async () => {
    const user = userEvent.setup()

    renderProductDetails()

    await screen.findByRole('heading', { name: 'Laptop Pro' })

    await user.click(
      screen.getByRole('button', { name: 'Delete' }),
    )

    expect(
      screen.getByRole('alertdialog', { name: 'Delete product' }),
    ).toBeInTheDocument()

    await user.click(
      screen.getByRole('button', { name: 'Cancel Delete' }),
    )

    expect(
      screen.queryByRole('alertdialog'),
    ).not.toBeInTheDocument()
  })

  it('deletes the product and navigates to the products page', async () => {
    const user = userEvent.setup()

    renderProductDetails()

    await screen.findByRole('heading', { name: 'Laptop Pro' })

    await user.click(
      screen.getByRole('button', { name: 'Delete' }),
    )

    await user.click(
      screen.getByRole('button', { name: 'Confirm Delete' }),
    )

    await waitFor(() => {
      expect(productService.deleteProduct).toHaveBeenCalledWith(
        'product-1',
      )
    })

    expect(mockNavigate).toHaveBeenCalledWith('/products', {
      replace: true,
    })
  })
})
