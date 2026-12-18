import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { AppShell } from './AppShell'
import { ThemeProvider } from '../state/ThemeProvider'

describe('application branding', () => {
  it('shows ALBERT in the shared header and footer', () => {
    const { container } = render(
      <MemoryRouter initialEntries={['/']}>
        <ThemeProvider>
          <Routes>
            <Route element={<AppShell />}>
              <Route path="/" element={<div>Главная страница</div>} />
            </Route>
          </Routes>
        </ThemeProvider>
      </MemoryRouter>,
    )

    const homeLink = screen.getByRole('link', { name: 'Главная' })
    expect(homeLink).toHaveTextContent('ALBERT')
    expect(container.querySelector('footer')).toHaveTextContent('ALBERT')
  })
})
