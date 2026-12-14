import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import Categories from '../../pages/Categories'
import categoryService from '../../services/categoryService'

vi.mock('../../services/categoryService', () => ({
  default: {
    getCategories: vi.fn(),
    createCategory: vi.fn(),
    updateCategory: vi.fn(),
    deleteCategory: vi.fn(),
  },
}))

const mockCategories = [
  {
    _id: 'category-1',
    name: 'Electronics',
    description: 'Electronic devices and accessories',
  },
  {
    _id: 'category-2',
    name: 'Furniture',
    description: 'Office and home furniture',
  },
]

const renderCategories = () => render(<Categories />)

describe('Categories page', () => {
  beforeEach(() => {
    vi.clearAllMocks()

    categoryService.getCategories.mockResolvedValue({
      categories: mockCategories,
    })

    categoryService.createCategory.mockResolvedValue({})
    categoryService.updateCategory.mockResolvedValue({})
    categoryService.deleteCategory.mockResolvedValue({})
  })

  it('displays the categories page and category list', async () => {
    renderCategories()

    expect(
      await screen.findByRole('heading', { name: 'Categories' }),
    ).toBeInTheDocument()

    expect(screen.getByText('Electronics')).toBeInTheDocument()
    expect(screen.getByText('Furniture')).toBeInTheDocument()
    expect(screen.getByText('Total categories')).toBeInTheDocument()
    expect(screen.getByText('2')).toBeInTheDocument()
  })

  it('displays an empty state when no categories exist', async () => {
    categoryService.getCategories.mockResolvedValue({
      categories: [],
    })

    renderCategories()

    expect(
      await screen.findByText('No categories yet'),
    ).toBeInTheDocument()

    expect(
      screen.getByText(
        'Add your first category to organize your products.',
      ),
    ).toBeInTheDocument()
  })

  it('opens the create category form', async () => {
    const user = userEvent.setup()

    renderCategories()

    await screen.findByText('Electronics')

    await user.click(
      screen.getByRole('button', { name: 'Add Category' }),
    )

    expect(
      screen.getByRole('dialog'),
    ).toBeInTheDocument()

    expect(
      screen.getByRole('heading', { name: 'Add Category' }),
    ).toBeInTheDocument()

    expect(
      screen.getByRole('button', { name: 'Create Category' }),
    ).toBeInTheDocument()
  })

  it('validates an empty category name', async () => {
    const user = userEvent.setup()

    renderCategories()

    await screen.findByText('Electronics')

    await user.click(
      screen.getByRole('button', { name: 'Add Category' }),
    )

    await user.type(
      screen.getByLabelText('Category name'),
      '   ',
    )

    await user.click(
      screen.getByRole('button', { name: 'Create Category' }),
    )

    expect(
      screen.getByText('Category name is required.'),
    ).toBeInTheDocument()

    expect(categoryService.createCategory).not.toHaveBeenCalled()
  })

  it('creates a category successfully', async () => {
    const user = userEvent.setup()

    renderCategories()

    await screen.findByText('Electronics')

    await user.click(
      screen.getByRole('button', { name: 'Add Category' }),
    )

    await user.type(
      screen.getByLabelText('Category name'),
      'Accessories',
    )

    await user.type(
      screen.getByLabelText('Description'),
      'Product accessories',
    )

    await user.click(
      screen.getByRole('button', { name: 'Create Category' }),
    )

    await waitFor(() => {
      expect(categoryService.createCategory).toHaveBeenCalledWith({
        name: 'Accessories',
        description: 'Product accessories',
      })
    })

    expect(
      await screen.findByRole('status'),
    ).toHaveTextContent('Category created successfully.')

    expect(categoryService.getCategories).toHaveBeenCalledTimes(2)
  })

  it('opens the edit form with existing category information', async () => {
    const user = userEvent.setup()

    renderCategories()

    await screen.findByText('Electronics')

    const editButtons = screen.getAllByRole('button', {
      name: 'Edit',
    })

    await user.click(editButtons[0])

    expect(
      screen.getByRole('heading', { name: 'Edit Category' }),
    ).toBeInTheDocument()

    expect(screen.getByLabelText('Category name'))
      .toHaveValue('Electronics')

    expect(screen.getByLabelText('Description'))
      .toHaveValue('Electronic devices and accessories')
  })

  it('updates a category successfully', async () => {
    const user = userEvent.setup()

    renderCategories()

    await screen.findByText('Electronics')

    await user.click(
      screen.getAllByRole('button', { name: 'Edit' })[0],
    )

    const nameInput = screen.getByLabelText('Category name')

    await user.clear(nameInput)
    await user.type(nameInput, 'Computer Accessories')

    await user.click(
      screen.getByRole('button', { name: 'Update Category' }),
    )

    await waitFor(() => {
      expect(categoryService.updateCategory).toHaveBeenCalledWith(
        'category-1',
        {
          name: 'Computer Accessories',
          description: 'Electronic devices and accessories',
        },
      )
    })

    expect(
      await screen.findByRole('status'),
    ).toHaveTextContent('Category updated successfully.')
  })

  it('deletes a category successfully after confirmation', async () => {
    const user = userEvent.setup()

    renderCategories()

    await screen.findByText('Electronics')

    await user.click(
      screen.getAllByRole('button', { name: 'Delete' })[0],
    )

    expect(
      screen.getByRole('alertdialog'),
    ).toBeInTheDocument()

    expect(
      screen.getByText('Electronics', {
        selector: 'strong',
      }),
    ).toBeInTheDocument()

    await user.click(
      screen.getByRole('button', { name: 'Delete Category' }),
    )

    await waitFor(() => {
      expect(categoryService.deleteCategory).toHaveBeenCalledWith(
        'category-1',
      )
    })

    expect(
      await screen.findByRole('status'),
    ).toHaveTextContent('Category deleted successfully.')

    expect(categoryService.getCategories).toHaveBeenCalledTimes(2)
  })

  it('displays an error when category creation fails', async () => {
    const user = userEvent.setup()

    categoryService.createCategory.mockRejectedValue(
      new Error('Server error'),
    )

    renderCategories()

    await screen.findByText('Electronics')

    await user.click(
      screen.getByRole('button', { name: 'Add Category' }),
    )

    await user.type(
      screen.getByLabelText('Category name'),
      'Accessories',
    )

    await user.click(
      screen.getByRole('button', { name: 'Create Category' }),
    )

    expect(
      await screen.findByRole('alert'),
    ).toHaveTextContent(
      'Unable to save the category. Please try again.',
    )
  })

  it('displays an error when category loading fails', async () => {
    categoryService.getCategories.mockRejectedValue(
      new Error('Network error'),
    )

    renderCategories()

    expect(
      await screen.findByRole('alert'),
    ).toHaveTextContent(
      'Unable to retrieve categories. Please try again.',
    )

    expect(
      screen.getByRole('button', { name: 'Retry' }),
    ).toBeInTheDocument()
  })
})
