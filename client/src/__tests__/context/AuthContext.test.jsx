import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import AuthProvider from '../../context/AuthContext'
import useAuth from '../../hooks/useAuth'
import authService from '../../services/authService'

vi.mock('../../services/authService', () => ({
  default: {
    getMe: vi.fn(),
    login: vi.fn(),
    register: vi.fn(),
    logout: vi.fn(),
  },
}))

const AuthConsumer = () => {
  const {
    user,
    loading,
    isAuthenticated,
    login,
    register,
    logout,
  } = useAuth()

  return (
    <div>
      <p data-testid="loading">{String(loading)}</p>
      <p data-testid="authenticated">{String(isAuthenticated)}</p>
      <p data-testid="user">{user?.email || 'No user'}</p>

      <button
        onClick={() => login({
          email: 'admin@example.com',
          password: 'Password123!',
        })}
      >
        Login
      </button>

      <button
        onClick={() => register({
          name: 'Test User',
          email: 'user@example.com',
          password: 'Password123!',
        })}
      >
        Register
      </button>

      <button onClick={logout}>Logout</button>
    </div>
  )
}

const renderAuthProvider = () => {
  return render(
    <AuthProvider>
      <AuthConsumer />
    </AuthProvider>,
  )
}

describe('AuthContext', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('restores an existing user session', async () => {
    authService.getMe.mockResolvedValue({
      user: {
        email: 'admin@example.com',
        role: 'admin',
      },
    })

    renderAuthProvider()

    await waitFor(() => {
      expect(screen.getByTestId('user')).toHaveTextContent(
        'admin@example.com',
      )
    })

    expect(screen.getByTestId('loading')).toHaveTextContent('false')
    expect(screen.getByTestId('authenticated')).toHaveTextContent('true')
  })

  it('sets the user to null when session restoration fails', async () => {
    authService.getMe.mockRejectedValue(new Error('Unauthorized'))

    renderAuthProvider()

    await waitFor(() => {
      expect(screen.getByTestId('loading')).toHaveTextContent('false')
    })

    expect(screen.getByTestId('user')).toHaveTextContent('No user')
    expect(screen.getByTestId('authenticated')).toHaveTextContent('false')
  })

  it('logs in a user successfully', async () => {
    const user = userEvent.setup()

    authService.getMe.mockRejectedValue(new Error('No session'))
    authService.login.mockResolvedValue({
      user: {
        email: 'admin@example.com',
        role: 'admin',
      },
    })

    renderAuthProvider()

    await waitFor(() => {
      expect(screen.getByTestId('loading')).toHaveTextContent('false')
    })

    await user.click(screen.getByRole('button', { name: 'Login' }))

    await waitFor(() => {
      expect(screen.getByTestId('user')).toHaveTextContent(
        'admin@example.com',
      )
    })

    expect(authService.login).toHaveBeenCalledWith({
      email: 'admin@example.com',
      password: 'Password123!',
    })
  })

  it('registers a user successfully', async () => {
    const user = userEvent.setup()

    authService.getMe.mockRejectedValue(new Error('No session'))
    authService.register.mockResolvedValue({
      user: {
        email: 'user@example.com',
        role: 'user',
      },
    })

    renderAuthProvider()

    await waitFor(() => {
      expect(screen.getByTestId('loading')).toHaveTextContent('false')
    })

    await user.click(screen.getByRole('button', { name: 'Register' }))

    await waitFor(() => {
      expect(screen.getByTestId('user')).toHaveTextContent(
        'user@example.com',
      )
    })

    expect(authService.register).toHaveBeenCalledWith({
      name: 'Test User',
      email: 'user@example.com',
      password: 'Password123!',
    })
  })

  it('logs out a user successfully', async () => {
    const user = userEvent.setup()

    authService.getMe.mockResolvedValue({
      user: {
        email: 'admin@example.com',
        role: 'admin',
      },
    })

    authService.logout.mockResolvedValue({ message: 'Logged out' })

    renderAuthProvider()

    await waitFor(() => {
      expect(screen.getByTestId('user')).toHaveTextContent(
        'admin@example.com',
      )
    })

    await user.click(screen.getByRole('button', { name: 'Logout' }))

    await waitFor(() => {
      expect(screen.getByTestId('user')).toHaveTextContent('No user')
    })

    expect(screen.getByTestId('authenticated')).toHaveTextContent('false')
    expect(authService.logout).toHaveBeenCalledOnce()
  })
})
