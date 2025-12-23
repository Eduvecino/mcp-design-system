import React, { ReactNode, useEffect } from 'react'

type Theme = 'light' | 'dark'

const themes = {
  light: {
    '--mcp-bg': '#ffffff',
    '--mcp-text': '#0f172a',
    '--mcp-primary': '#0b74de',
    '--mcp-primary-contrast': '#ffffff'
  },
  dark: {
    '--mcp-bg': '#0b1220',
    '--mcp-text': '#e6eef8',
    '--mcp-primary': '#3aa0ff',
    '--mcp-primary-contrast': '#021025'
  }
} as const

export function applyTheme(theme: Theme) {
  const root = document.documentElement
  const map = themes[theme]
  Object.entries(map).forEach(([k, v]) => root.style.setProperty(k, v))
}

export const ThemeProvider = ({ children, initial = 'light' }: { children: ReactNode; initial?: Theme }) => {
  useEffect(() => {
    applyTheme(initial)
  }, [initial])

  return <>{children}</>
}

export default ThemeProvider
