#!/usr/bin/env node

// Read mcp.json and generate `src/styles/mcp.ts` with exported tokens
// Usage: `npm run tokens:generate`

const fs = require('fs')
const path = require('path')

const ROOT = process.cwd()
const MCP = path.join(ROOT, 'mcp.json')
const OUT_DIR = path.join(ROOT, 'src', 'styles')
const OUT_FILE = path.join(OUT_DIR, 'mcp.ts')

if (!fs.existsSync(MCP)) {
  console.error('mcp.json not found in project root. Run figma:pull first.')
  process.exit(1)
}

let data
try {
  data = JSON.parse(fs.readFileSync(MCP, 'utf8'))
} catch (e) {
  console.error('Failed to parse mcp.json:', e.message || e)
  process.exit(1)
}

const figma = data.figmaStyles || {}
const colors = figma.colors || {}
const text = figma.text || {}

if (!fs.existsSync(OUT_DIR)) fs.mkdirSync(OUT_DIR, { recursive: true })

function serialize(obj) {
  // produce a JS-friendly representation with quoted keys
  return JSON.stringify(obj, null, 2)
}

const content = `/* Auto-generated from mcp.json (figmaStyles)
   Run: npm run tokens:generate
*/

export const figmaColors = ${serialize(colors)} as const

export const figmaText = ${serialize(text)} as const

export default {
  colors: figmaColors,
  text: figmaText
} as const
`

fs.writeFileSync(OUT_FILE, content, 'utf8')
console.log(`Wrote tokens to ${OUT_FILE}`)
