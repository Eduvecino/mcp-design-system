import React from 'react'
import './Input.css'

export type InputProps = React.InputHTMLAttributes<HTMLInputElement>

export const Input = (props: InputProps) => {
  return <input className="mcp-input" {...props} />
}

export default Input
