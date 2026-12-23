import { readFileSync, readdirSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { expect, test, type Page } from '@playwright/test'
import ts from 'typescript'
import { WALK, gotoState, stateTitle } from './harness'

/**
 * ─────────────────────────────────────────────────────────────────────────────
 * HONEST LABELS — Gate 127 (Decision 61, R127-5). No baseline.
 *
 * THE STANDARD: nothing is called "Smart", "AI" or "personalised" unless it
 * literally is. Monarch has no model, no backend and no API key; its insights,
 * its fraud check and the Steward are fixed rules or seeded copy.
 *
 * TWO SCANS, BECAUSE NEITHER SEES EVERYTHING.
 *   - the RENDERED scan reads every walk state: all text in the DOM plus every
 *     attribute that becomes an accessible name. It sees what a design system
 *     component adds and what data composes. One theme: words have no colour.
 *   - the SOURCE scan reads every string literal, template piece and JSX text in
 *     `src/`, plus the page title and the web manifest. It sees copy no walk
 *     state renders: errors, notices, a branch the seed never takes.
 *
 * THE ALLOW-LIST HOLDS WHOLE STRINGS, NEVER WORDS, so an allowed sentence cannot
 * hide a new claim beside it. Adding an entry is a product decision: give the
 * reason, and say who ruled. `S3` fails on an entry nothing uses any more.
 *
 * THE SCANNER IS TESTED TOO (Gate 128, R128-10). Until then a reader could stop
 * reading and every test here stayed green. `S4` and `S5` put a different claim in
 * each place the two scans read and assert the exact list that comes back. Words
 * painted by CSS `content` are not read; there are none.
 * ─────────────────────────────────────────────────────────────────────────────
 */

/** Whole words, any case, both spellings. "smartphone" and "AIA" are not claims. */
const CLAIM =
  /(?<![\p{L}\p{N}])(smart(?:er|est|ly)?|a\.i\.?|ai|intelligen(?:t|tly|ce)|personali[sz](?:e|ed|es|ing|ation))(?![\p{L}\p{N}])/iu

/** The exact strings a user may read that hold one of those words, and why. */
const ALLOWED: Record<string, string> = {
  'Ai Image':
    'True: the goal photographs are AI-generated (Teku, 18 Dec 2026; R127-2). Drawn only for imageOrigin "ai".',
  'Steward answers from your Monarch data using fixed rules. It isn’t a person or an AI, and it doesn’t give financial advice.':
    'Denies the claim (Decision 69).',
  'I can’t give personalized investment advice, but I can help you explore options based on your goals and current holdings.':
    'Denies the claim (Figma 1266:14412; Decision 75).',
}

/** Source strings that are identifiers, never shown: DS enum values, ids, glyph names. */
const IDENTIFIERS = new Set(['ai', 'smart-insights', 'smart_display'])

const clean = (text: string) => text.replace(/\s+/g, ' ').trim()
/** The claim word in a string, or null when it has none or is allowed as a whole. */
function claimIn(text: string): string | null {
  const t = clean(text)
  if (Object.hasOwn(ALLOWED, t)) return null
  return CLAIM.exec(t)?.[0] ?? null
}

// ───────────────────────────────────────────────────────── Node: the source scan

interface SourceString {
  at: string
  text: string
  isJsxText: boolean
}

/** Every string in one file's text: literals, template pieces and JSX text. */
function stringsIn(file: string, code: string): SourceString[] {
  const source = ts.createSourceFile(
    file,
    code,
    ts.ScriptTarget.Latest,
    true,
    file.endsWith('x') ? ts.ScriptKind.TSX : ts.ScriptKind.TS,
  )
  const out: SourceString[] = []
  const visit = (node: ts.Node): void => {
    if (ts.isImportDeclaration(node)) return
    if (ts.isJsxText(node) || ts.isStringLiteralLike(node) || ts.isTemplateHead(node) || ts.isTemplateMiddleOrTemplateTail(node)) {
      const text = clean(node.text)
      const line = source.getLineAndCharacterOfPosition(node.getStart()).line + 1
      if (text !== '') out.push({ at: `src/${file.replaceAll('\\', '/')}:${line}`, text, isJsxText: ts.isJsxText(node) })
    }
    ts.forEachChild(node, visit)
  }
  visit(source)
  return out
}

function stringsInSource(): SourceString[] {
  const files = readdirSync(resolve('src'), { recursive: true, encoding: 'utf8' }).filter((f) => /\.tsx?$/.test(f))
  return files.flatMap((file) => stringsIn(file, readFileSync(join(resolve('src'), file), 'utf8')))
}

/** What a browser or a home screen shows from `index.html` and the manifest. */
function shownByThePage(html: string, manifest: Record<string, unknown>): string[] {
  const shown = [...html.replace(/<!--[\s\S]*?-->/g, '').matchAll(/<title>([^<]*)<\/title>|content="([^"]*)"/g)].map((m) => m[1] ?? m[2])
  for (const key of ['name', 'short_name', 'description']) {
    if (typeof manifest[key] === 'string') shown.push(manifest[key])
  }
  return shown
}

test('S1 the rule: whole words, any case, both spellings; only a whole allowed string passes', () => {
  for (const text of ['Smart Insights', 'smart savings', 'A smarter way', 'AI risk engine', 'Ai', 'An A.I. helper', 'Artificial intelligence', 'An intelligent app', 'Financial intelligence', 'An A.I helper', 'A.I', 'Personalised for you', 'PERSONALIZED tips', 'Personalisation']) {
    expect(claimIn(text), text).not.toBeNull()
  }
  for (const text of ['Insights', 'AIA', 'Your smartphone', 'Main', 'Email', 'Available', 'Person', 'icon_aiinsights', 'Fraud Protection', 'A. Ismail', 'Intel', 'a.id']) {
    expect(claimIn(text), text).toBeNull()
  }
  for (const text of Object.keys(ALLOWED)) {
    expect(CLAIM.test(text), `${text} needs no entry`).toBe(true)
    expect(claimIn(text), text).toBeNull()
    // Nothing rides in on an allowed string.
    expect(claimIn(`${text} Smart.`)).not.toBeNull()
  }
})

test('S2 no string in src/, the page title or the manifest claims to be smart, AI or personalised', () => {
  const strings = stringsInSource()
  expect(strings.length, 'the scan read almost nothing').toBeGreaterThan(5000)
  const found = strings.filter((s) => !(IDENTIFIERS.has(s.text) && !s.isJsxText) && claimIn(s.text) !== null)
  expect(found.map((s) => `${s.at} "${s.text}"`)).toEqual([])

  const shown = shownByThePage(
    readFileSync(resolve('index.html'), 'utf8'),
    JSON.parse(readFileSync(resolve('public/manifest.webmanifest'), 'utf8')) as Record<string, unknown>,
  )
  expect(shown).toContain('Monarch MVP')
  expect(shown.filter((text) => claimIn(text) !== null)).toEqual([])
})

test('S3 every allowed string is still in src/', () => {
  const texts = new Set(stringsInSource().map((s) => s.text))
  expect(Object.keys(ALLOWED).filter((text) => !texts.has(text))).toEqual([])
})

// ───────────────────────────────────────────────────── Browser: the rendered scan

/** Every attribute a browser can turn into an accessible name or description. */
const NAMING = ['aria-label', 'aria-description', 'aria-roledescription', 'aria-valuetext', 'alt', 'title', 'placeholder']

/**
 * Everything the page says: each text node, the whole of an element when it
 * holds nothing but text, every naming attribute, every field's value and the
 * document title. Hidden text counts: a held view and a closed panel come back.
 */
async function wordsOn(page: Page): Promise<string[]> {
  return page.evaluate((naming) => {
    const out: string[] = [document.title]
    const walker = document.createTreeWalker(document.documentElement, NodeFilter.SHOW_TEXT)
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const parent = node.parentElement
      if (!parent || ['SCRIPT', 'STYLE', 'NOSCRIPT'].includes(parent.tagName)) continue
      out.push((parent.childElementCount === 0 ? parent.textContent : node.textContent) ?? '')
    }
    for (const el of document.querySelectorAll('*')) {
      for (const name of naming) out.push(el.getAttribute(name) ?? '')
      if (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement) out.push(el.value)
    }
    return [...new Set(out.map((text) => text.replace(/\s+/g, ' ').trim()).filter((text) => text !== ''))]
  }, NAMING)
}

test('S4 the rendered scan reads every place a claim can be', async ({ page }) => {
  // Written out, never built from NAMING: a name dropped there must fail here.
  const claims = [
    'Smart title',
    'Smart text',
    'Smart text beside an element',
    'Smart aria-label',
    'Smart aria-description',
    'Smart aria-roledescription',
    'Smart aria-valuetext',
    'Smart alt',
    'Smart title attribute',
    'Smart placeholder',
    'Smart input value',
    'Smart textarea value',
  ]
  await page.setContent(`
    <title>Smart title</title>
    <p>Smart text</p>
    <p>Smart text beside an element <b>Plain</b></p>
    <i aria-label="Smart aria-label"></i>
    <i aria-description="Smart aria-description"></i>
    <i aria-roledescription="Smart aria-roledescription"></i>
    <i aria-valuetext="Smart aria-valuetext"></i>
    <img alt="Smart alt">
    <i title="Smart title attribute"></i>
    <input placeholder="Smart placeholder">
    <input id="typed"><textarea id="long"></textarea>
    <script>'Smart script'</script><style>/* Smart style */</style>`)
  // Typed, so only the live value holds it: the markup has no `value`.
  await page.locator('#typed').fill('Smart input value')
  await page.locator('#long').fill('Smart textarea value')

  const found = (await wordsOn(page)).filter((text) => claimIn(text) !== null)
  expect(found.sort()).toEqual(claims.sort())
})

test('S5 the source scan reads every kind of string, and the page and manifest texts', () => {
  const code = [
    "import x from './smart-import'",
    '// Smart comment',
    "const a = 'Smart literal'",
    'const b = `Smart whole template`',
    'const c = `Smart head ${a} Smart middle ${b} Smart tail`',
    'export const d = <p title="Smart attribute">Smart JSX text</p>',
  ].join('\n')
  expect(stringsIn('fixture.tsx', code).filter((s) => claimIn(s.text) !== null)).toEqual([
    { at: 'src/fixture.tsx:3', text: 'Smart literal', isJsxText: false },
    { at: 'src/fixture.tsx:4', text: 'Smart whole template', isJsxText: false },
    { at: 'src/fixture.tsx:5', text: 'Smart head', isJsxText: false },
    { at: 'src/fixture.tsx:5', text: 'Smart middle', isJsxText: false },
    { at: 'src/fixture.tsx:5', text: 'Smart tail', isJsxText: false },
    { at: 'src/fixture.tsx:6', text: 'Smart attribute', isJsxText: false },
    { at: 'src/fixture.tsx:6', text: 'Smart JSX text', isJsxText: true },
  ])
  expect(
    shownByThePage('<!-- Smart comment --><title>Smart page</title><meta name="description" content="Smart meta">', {
      name: 'Smart name',
      short_name: 'Smart short name',
      description: 'Smart description',
      start_url: '/smart',
    }),
  ).toEqual(['Smart page', 'Smart meta', 'Smart name', 'Smart short name', 'Smart description'])
})

test.describe('every walk state', () => {
  for (const state of WALK) {
    test(`W ${stateTitle(state)} makes no claim`, async ({ page }) => {
      await gotoState(page, state, 'light')
      const words = await wordsOn(page)
      expect(words.length, 'the page said almost nothing').toBeGreaterThan(3)
      const claims = words.filter((text) => claimIn(text) !== null)
      expect(claims, `${stateTitle(state)} says: ${claims.join(' | ')}`).toEqual([])
    })
  }
})
