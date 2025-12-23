import React from 'react'
import './Button.css'

export type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'ghost'
}

export const Button = ({ variant = 'primary', children, ...rest }: ButtonProps) => {
  return (
    <button className={`mcp-btn mcp-btn--${variant}`} {...rest}>
      {children}
    </button>
  )
}

export default Button
