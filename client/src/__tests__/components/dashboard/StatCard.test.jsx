import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import StatCard from '../../../components/dashboard/StatCard'

const MockIcon = ({ size }) => (
  <svg data-testid="stat-card-icon" width={size} height={size} />
)

describe('StatCard component', () => {
  it('renders the title, value, and description', () => {
    render(
      <StatCard
        title="Total Products"
        value="125"
        description="Products currently in your catalog"
        icon={MockIcon}
        color="indigo"
      />,
    )

    expect(screen.getByText('Total Products')).toBeInTheDocument()
    expect(screen.getByText('125')).toBeInTheDocument()
    expect(
      screen.getByText('Products currently in your catalog'),
    ).toBeInTheDocument()
  })

  it('renders the supplied icon', () => {
    render(
      <StatCard
        title="Total Products"
        value="125"
        description="Products currently in your catalog"
        icon={MockIcon}
        color="emerald"
      />,
    )

    expect(screen.getByTestId('stat-card-icon')).toBeInTheDocument()
  })

  it('uses the default indigo color for an unknown color', () => {
    render(
      <StatCard
        title="Total Products"
        value="125"
        description="Products currently in your catalog"
        icon={MockIcon}
        color="unknown"
      />,
    )

    const iconContainer = screen.getByTestId('stat-card-icon').parentElement

    expect(iconContainer).toHaveClass('bg-indigo-50')
    expect(iconContainer).toHaveClass('text-indigo-600')
  })

  it('renders numeric values correctly', () => {
    render(
      <StatCard
        title="Inventory Value"
        value={25000}
        description="Current total inventory value"
        icon={MockIcon}
        color="emerald"
      />,
    )

    expect(screen.getByText('25000')).toBeInTheDocument()
  })
})
