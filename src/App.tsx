import React, { useState } from 'react'
import ThemeProvider, { applyTheme } from './theme/ThemeProvider'
import Button from './components/Button/Button'
import Input from './components/Input/Input'

export default function App() {
  const [theme, setTheme] = useState<'light' | 'dark'>('light')

  const toggle = () => {
    const next = theme === 'light' ? 'dark' : 'light'
    setTheme(next)
    applyTheme(next)
  }

  return (
    <ThemeProvider initial={theme}>
      <div className="app-shell">
        <h1>MCP Design System — Demo</h1>
        <p>Small demo showing tokens, Button and Input components.</p>

        <div className="demo-row">
          <Button onClick={toggle}>Toggle theme</Button>
          <Button variant="ghost" onClick={() => alert('Primary action')}>Primary action</Button>
        </div>

        <div style={{ marginTop: 20 }}>
          <label style={{ display: 'block', marginBottom: 8 }}>Name</label>
          <Input placeholder="Enter your name" />
        </div>
      </div>
    </ThemeProvider>
  )
}
