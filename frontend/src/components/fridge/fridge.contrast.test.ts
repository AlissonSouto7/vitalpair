/// <reference types="node" />
// Reads files from disk. Node's types stay out of tsconfig.app.json so app code cannot use them.
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

import { describe, expect, it } from 'vitest'

/**
 * The fridge has to stay readable in both lights.
 *
 * Reads the real fridge.css, as index.contrast.test.ts does for the old palette, so a colour
 * edited there is the colour measured. Every pair below is text that somebody reads on the
 * surface it actually sits on; a pairing that never happens is not measured.
 */

const CSS = readFileSync(join(__dirname, 'fridge.css'), 'utf8')

function luminance(hex: string): number {
  const h = hex.replace('#', '')
  const channel = (pair: string) => {
    const c = parseInt(pair, 16) / 255
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)
  }
  return (
    0.2126 * channel(h.slice(0, 2)) +
    0.7152 * channel(h.slice(2, 4)) +
    0.0722 * channel(h.slice(4, 6))
  )
}

function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

function tokens(selector: 'light' | 'dark'): Record<string, string> {
  const pattern =
    selector === 'light' ? /\n\.fr-surface\s*\{([^}]*)\}/ : /\n\.dark \.fr-surface\s*\{([^}]*)\}/
  const block = pattern.exec(CSS)
  expect(block, `no ${selector} block in fridge.css`).not.toBeNull()
  return Object.fromEntries(
    [...block![1].matchAll(/--fr-([a-z-]+)\s*:\s*(#[0-9a-fA-F]{6})/g)].map((m) => [
      m[1],
      m[2].toLowerCase(),
    ]),
  )
}

const LIGHT = tokens('light')
// The dark block overrides only what changes at night and inherits the rest, exactly as the
// cascade does in the browser, so the two layers are merged before measuring.
const DARK = { ...LIGHT, ...tokens('dark') }

/** Pairs of text on its own background, with the bar each one has to clear. */
const PAIRS: [text: string, on: string, min: number][] = [
  // What is written straight on the door: the names beside the magnets.
  ['wall', 'door', 4.5],
  // Everything on paper. Paper stays light even at night, because it is where people read.
  ['ink', 'paper', 4.5],
  ['ink', 'partner', 4.5],
  ['ink', 'mine', 4.5],
  ['pen', 'paper', 4.5],
  // The label on the pen-coloured button and on the red tape.
  ['paper', 'pen', 4.5],
  // White print on the black label tape.
  ['paper', 'tape', 4.5],
  ['paper', 'tape-cheer', 4.5],
]

describe('fridge colours', () => {
  it.each([
    ['light', LIGHT],
    ['dark', DARK],
  ] as const)('%s: every text clears its bar on the surface it sits on', (_name, t) => {
    for (const [text, on, min] of PAIRS) {
      expect(t[text], `--fr-${text} is missing`).toBeDefined()
      expect(t[on], `--fr-${on} is missing`).toBeDefined()
      expect(contrast(t[text], t[on]), `${text} on ${on}`).toBeGreaterThanOrEqual(min)
    }
  })

  it('measures what it claims to measure', () => {
    // Controle positivo e negativo: a conta reconhece um par conhecido como bom e outro
    // como ruim. Sem isso, um teste que nunca reprova pareceria um teste que passa.
    expect(contrast('#000000', '#ffffff')).toBeCloseTo(21, 0)
    expect(contrast('#999999', '#ffffff')).toBeLessThan(4.5)
  })
})
