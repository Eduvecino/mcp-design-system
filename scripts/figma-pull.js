#!/usr/bin/env node

// Pull styles from Figma and write to mcp.json
// Usage: set FIGMA_TOKEN and FIGMA_FILE_KEY in environment or .env, then run `npm run figma:pull`

const fs = require('fs')
const path = require('path')
require('dotenv').config()

const FIGMA_TOKEN = process.env.FIGMA_TOKEN
const FIGMA_FILE_KEY = process.env.FIGMA_FILE_KEY
const OUTPUT = path.resolve(process.cwd(), 'mcp.json')

if (!FIGMA_TOKEN || !FIGMA_FILE_KEY) {
  console.error('Missing FIGMA_TOKEN or FIGMA_FILE_KEY environment variables. See .env.example')
  process.exit(1)
}

const headers = { 'X-Figma-Token': FIGMA_TOKEN }

async function fetchJson(url) {
  const res = await fetch(url, { headers })
  if (!res.ok) throw new Error(`${res.status} ${res.statusText} - ${url}`)
  return await res.json()
}

function rgbaToHex(rgba) {
  const r = Math.round(rgba.r * 255)
  const g = Math.round(rgba.g * 255)
  const b = Math.round(rgba.b * 255)
  const a = rgba.a === undefined ? 1 : rgba.a
  const toHex = (n) => n.toString(16).padStart(2, '0')
  if (a === 1) return `#${toHex(r)}${toHex(g)}${toHex(b)}`
  const alpha = Math.round(a * 255)
  return `#${toHex(r)}${toHex(g)}${toHex(b)}${toHex(alpha)}`
}

async function run() {
  console.log('Fetching styles list from Figma...')
  const stylesUrl = `https://api.figma.com/v1/files/${FIGMA_FILE_KEY}/styles`
  const stylesRes = await fetchJson(stylesUrl)

  const styles = stylesRes.meta && stylesRes.meta.styles ? stylesRes.meta.styles : stylesRes.styles || []

  if (!styles.length) {
    console.warn('No styles found in Figma file')
  }

  const tokens = { colors: {}, text: {}, raw: { styles } }

  // Collect node_ids to fetch nodes with style values
  const nodeIds = []
  styles.forEach((s) => {
    if (s.node_id) nodeIds.push(s.node_id)
  })

  if (nodeIds.length) {
    // Figma's nodes endpoint accepts comma-separated ids
    const ids = nodeIds.join(',')
    const nodesUrl = `https://api.figma.com/v1/files/${FIGMA_FILE_KEY}/nodes?ids=${encodeURIComponent(ids)}`
    console.log(`Fetching ${nodeIds.length} nodes to extract values...`)
    const nodesRes = await fetchJson(nodesUrl)

    for (const s of styles) {
      const nodeId = s.node_id
      const meta = { key: s.node_id || s.key, name: s.name, style_type: s.style_type }
      const nodeEntry = nodesRes.nodes && nodeId ? nodesRes.nodes[nodeId] : null

      if (nodeEntry && nodeEntry.document) {
        const doc = nodeEntry.document
        if (s.style_type === 'FILL' || s.style_type === 'PAINT') {
          const fills = doc.fills || doc.styles?.fills || []
          const firstSolid = (doc.fills || []).find((p) => p.type === 'SOLID')
          if (firstSolid && firstSolid.color) {
            tokens.colors[s.name] = rgbaToHex({ ...firstSolid.color, a: firstSolid.opacity ?? firstSolid.color.a ?? 1 })
          } else if (doc.fills && doc.fills.length) {
            // fallback: take first paint if can't interpret
            tokens.colors[s.name] = JSON.stringify(doc.fills[0])
          }
        } else if (s.style_type === 'TEXT') {
          const style = doc.style || doc.styles || {}
          tokens.text[s.name] = {
            fontSize: style.fontSize || (doc.style && doc.style.fontSize) || null,
            fontFamily: style.fontFamily || (doc.style && doc.style.fontFamily) || null,
            fontWeight: style.fontWeight || (doc.style && doc.style.fontWeight) || null,
            lineHeightPx: style.lineHeightPx || (doc.style && doc.style.lineHeightPx) || null
          }
        } else {
          // store raw document for unknown types
          tokens.raw[s.name] = { meta, document: doc }
        }
      } else {
        // node not available; store meta-only
        tokens.raw[s.name] = meta
      }
    }
  } else {
    // No node IDs — fall back to listing names and types
    styles.forEach((s) => {
      tokens.raw[s.name] = { key: s.key, name: s.name, style_type: s.style_type }
    })
  }

  // Merge into existing mcp.json rather than overwrite
  let out = {}
  if (fs.existsSync(OUTPUT)) {
    try {
      out = JSON.parse(fs.readFileSync(OUTPUT, 'utf8')) || {}
    } catch (e) {
      console.warn('Could not parse existing mcp.json — will overwrite')
      out = {}
    }
  }
  out.figmaStyles = tokens
  fs.writeFileSync(OUTPUT, JSON.stringify(out, null, 2), 'utf8')
  console.log(`Merged figma styles into ${OUTPUT} under key 'figmaStyles'`)
}

run().catch((err) => {
  console.error('Error pulling styles from Figma:', err.message || err)
  process.exit(1)
})
