const MarkdownIt = require('markdown-it')
const footnote = require('markdown-it-footnote')
const texmath = require('markdown-it-texmath')
const katex = require('katex')

// Only Markdown-generated HTML reaches the article component. Keep raw HTML off.
const md = new MarkdownIt({ html: false, linkify: true, breaks: true })
  .use(footnote)
  .use(texmath, {
    engine: katex,
    katexOptions: { trust: false, strict: 'ignore', output: 'html' }
  })

// KaTeX's HTML output does not retain the source for copying.
for (const rule of [
  'math_inline',
  'math_inline_double',
  'math_block',
  'math_block_eqno'
]) {
  const render = md.renderer.rules[rule]
  md.renderer.rules[rule] = (tokens, i, ...args) => {
    const source = md.utils.escapeHtml(tokens[i].content.trim())
    return render(tokens, i, ...args).replace(
      /<eqn?>/,
      tag => tag.slice(0, -1) + ' data-latex="' + source + '">'
    )
  }
}

// Notion exports can put full-width punctuation inside a bold span, e.g.
// 动作**，输出控制指令。**这样. Let markdown-it pair these delimiters normally.
md.inline.ruler2.before('balance_pairs', 'cjk-strong', state => {
  for (let i = 0; i < state.delimiters.length; i++) {
    const start = state.delimiters[i]
    if (start.marker !== 42) continue
    // Adjacent bold spans in Notion exports: **name****`identifier`**.
    // Split the four-star run only at a text/code boundary.
    if (start.length === 4) {
      const left = state.tokens[start.token - 1]?.type
      const right = state.tokens[start.token + 4]?.type
      if (
        (left === 'code_inline' && right === 'text') ||
        (right === 'code_inline' && left === 'text')
      ) {
        for (let j = 0; j < 4; j++) {
          const delimiter = state.delimiters[i + j]
          delimiter.length = 2
          delimiter.open = j >= 2
          delimiter.close = j < 2
        }
      }
      i += 3
      continue
    }
    if (start.length !== 2) continue
    const end = state.delimiters[++i]
    const before = state.tokens[start.token - 1]
    const after = state.tokens[end.token + 1]
    if (before?.type !== 'text' || after?.type !== 'text') continue
    if (
      /\p{Script=Han}$/u.test(before.content) &&
      /^[，。：；、“‘（《【]/.test(after.content)
    )
      start.open = end.open = true
    if (
      /[，。：；、”’）》】！？]$/.test(before.content) &&
      /^[\p{Script=Han}A-Za-z]/u.test(after.content)
    )
      start.close = end.close = true
  }
})

// Permit only these literal formatting tokens used by the Markdown export.
md.inline.ruler.before('escape', 'export-format', (state, silent) => {
  if (state.src[state.pos] !== '<') return false
  const match = /^<(?:\/?mark|br\/?)>/.exec(state.src.slice(state.pos))
  if (!match) return false
  if (!silent) state.push('html_inline', '', 0).content = match[0]
  state.pos += match[0].length
  return true
})

// Run inside the inline parser so examples in fenced/inline code stay literal.
md.inline.ruler.before('link', 'obsidian', (state, silent) => {
  if (!['!', '['].includes(state.src[state.pos])) return false
  const match = /^(!?)\[\[([^\]\n|]+)(?:\|([^\]\n]*))?\]\]/.exec(
    state.src.slice(state.pos)
  )
  if (!match) return false
  const [, embed, target, alias] = match
  if (!silent) {
    const href = state.env.resolve(target.trim(), true)
    const label = alias || target
    if (embed && href && /\.(png|jpe?g|gif|webp|avif)$/i.test(href)) {
      const img = state.push('image', 'img', 0)
      img.attrSet('src', href)
      img.attrSet('alt', '')
      const alt = new state.Token('text', '', 0)
      const sized = /^\d{1,4}(x\d{1,4})?$/.test(alias)
      alt.content = sized ? target : label
      img.children = [alt]
      if (sized) {
        img.attrSet('width', alias.split('x')[0])
      }
    } else {
      if (href) state.push('link_open', 'a', 1).attrSet('href', href)
      state.push('text', '', 0).content = label
      if (href) state.push('link_close', 'a', -1)
    }
  }
  state.pos += match[0].length
  return true
})

const fence = md.renderer.rules.fence
md.renderer.rules.fence = (tokens, i, ...args) => {
  const lang = tokens[i].info.trim().split(/\s/)[0]
  const language = /^[\w-]+$/.test(lang) ? lang : 'text'
  return fence(tokens, i, ...args).replace(
    '<pre>',
    '<pre class="notion-code language-' + language + '">'
  )
}

function anchor(text) {
  // heo_rev strips hyphens from TOC IDs.
  return (
    'h_' +
    text
      .trim()
      .toLowerCase()
      .replace(/[^\p{L}\p{N}]+/gu, '_')
  )
}

function renderMarkdown(source, resolve) {
  const env = { resolve }
  const tokens = md.parse(source, env)
  const toc = []
  const lines = []
  const ids = new Set()
  for (const [i, token] of tokens.entries()) {
    if (['code_block', 'fence', 'math_block'].includes(token.type)) {
      lines.push(token.content)
    }
    if (token.type !== 'inline') continue
    const previous = tokens[i - 1]
    const quote = tokens[i - 2]
    if (quote?.type === 'blockquote_open') {
      const callout = /^\[!([\w-]+)\][+-]?/.exec(token.content)
      if (callout && token.children[0]?.type === 'text') {
        quote.attrSet('class', 'markdown-callout')
        quote.attrSet('data-callout', callout[1].toLowerCase())
        const first = token.children[0]
        first.content =
          first.content.replace(callout[0], '').trim() || callout[1]
      } else if (token.content.startsWith('💡')) {
        quote.attrSet('data-callout', 'idea')
      }
    }
    if (
      previous.type === 'paragraph_open' &&
      token.children.length === 1 &&
      token.children[0].type === 'image'
    ) {
      const image = token.children[0]
      const caption = (
        image.attrGet('title') || image.children.map(t => t.content).join('')
      ).trim()
      if (
        caption &&
        !/\.(?:png|jpe?g|gif|webp|avif|svg)$/i.test(caption) &&
        !/^(?:https?:|data:|\/)/i.test(caption)
      ) {
        previous.attrSet('data-caption', caption)
      }
    }
    for (const child of token.children) {
      const attr = child.type === 'image' ? 'src' : 'href'
      const ref = child.attrGet(attr)
      if (!ref) continue
      if (child.type === 'image') child.attrSet('loading', 'lazy')
      if (/^(?:https?:|mailto:|\/|#)/i.test(ref)) continue
      const target = resolve(ref, false)
      if (target) child.attrSet(attr, target)
      else if (child.type === 'image') throw new Error('Missing image: ' + ref)
      else child.attrSet(attr, '#')
    }
    const text = token.children
      .map(t => {
        if (t.type === 'html_inline') return ''
        if (t.type === 'softbreak' || t.type === 'hardbreak') return ' '
        return t.content
      })
      .join('')
      .trim()
    lines.push(text)
    if (previous.type === 'heading_open') {
      const base = anchor(text)
      let id = base
      let n = 1
      while (ids.has(id)) id = base + '_' + ++n
      ids.add(id)
      previous.attrSet('id', id)
      previous.attrSet('data-id', id)
      previous.attrSet('class', 'notion-h')
      toc.push({ id, text, indentLevel: Number(previous.tag[1]) - 1 })
    }
  }
  return {
    html: md.renderer.render(tokens, md.options, env),
    text: lines.filter(Boolean).join('\n'),
    toc
  }
}

module.exports = { renderMarkdown, anchor }
