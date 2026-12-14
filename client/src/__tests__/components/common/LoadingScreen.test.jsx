import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import LoadingScreen from '../../../components/common/LoadingScreen'

describe('LoadingScreen component', () => {
  it('displays the loading message', () => {
    render(<LoadingScreen />)

    expect(
      screen.getByText('Loading your workspace...'),
    ).toBeInTheDocument()
  })

  it('renders the loading indicator', () => {
    const { container } = render(<LoadingScreen />)

    const spinner = container.querySelector('.animate-spin')

    expect(spinner).toBeInTheDocument()
  })

  it('renders the full-screen loading container', () => {
    const { container } = render(<LoadingScreen />)

    expect(container.firstChild).toHaveClass('min-h-screen')
  })
})
