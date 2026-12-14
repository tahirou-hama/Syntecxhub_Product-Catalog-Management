import { render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { MemoryRouter, Route, Routes } from 'react-router-dom'

import ProtectedRoute from '../../../components/common/ProtectedRoute'
import useAuth from '../../../hooks/useAuth'

vi.mock('../../../hooks/useAuth', () => ({
  default: vi.fn(),
}))

const renderProtectedRoute = (allowedRoles) => {
  return render(
    <MemoryRouter initialEntries={['/']}>
      <Routes>
        <Route element={<ProtectedRoute allowedRoles={allowedRoles} />}>
          <Route path="/" element={<h1>Protected dashboard</h1>} />
        </Route>

        <Route path="/login" element={<h1>Login page</h1>} />
        <Route path="/unauthorized" element={<h1>Unauthorized page</h1>} />
      </Routes>
    </MemoryRouter>,
  )
}

describe('ProtectedRoute component', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('displays the loading screen while authentication is loading', () => {
    vi.mocked(useAuth).mockReturnValue({
      user: null,
      loading: true,
      isAuthenticated: false,
    })

    renderProtectedRoute(['admin'])

    expect(
      screen.getByText('Loading your workspace...'),
    ).toBeInTheDocument()

    expect(screen.queryByText('Protected dashboard')).not.toBeInTheDocument()
  })

  it('redirects unauthenticated users to the login page', () => {
    vi.mocked(useAuth).mockReturnValue({
      user: null,
      loading: false,
      isAuthenticated: false,
    })

    renderProtectedRoute(['admin'])

    expect(screen.getByText('Login page')).toBeInTheDocument()
  })

  it('allows administrators to access admin-protected routes', () => {
    vi.mocked(useAuth).mockReturnValue({
      user: { role: 'admin' },
      loading: false,
      isAuthenticated: true,
    })

    renderProtectedRoute(['admin'])

    expect(screen.getByText('Protected dashboard')).toBeInTheDocument()
  })

  it('redirects regular users away from admin-protected routes', () => {
    vi.mocked(useAuth).mockReturnValue({
      user: { role: 'user' },
      loading: false,
      isAuthenticated: true,
    })

    renderProtectedRoute(['admin'])

    expect(screen.getByText('Unauthorized page')).toBeInTheDocument()
  })

  it('allows authenticated users when no roles are specified', () => {
    vi.mocked(useAuth).mockReturnValue({
      user: { role: 'user' },
      loading: false,
      isAuthenticated: true,
    })

    renderProtectedRoute(undefined)

    expect(screen.getByText('Protected dashboard')).toBeInTheDocument()
  })
})
