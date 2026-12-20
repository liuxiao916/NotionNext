// Obsidian writes the size in the wiki alias or at the end of Markdown alt
// text. Ignore a fixed height so narrow screens preserve the original ratio.
function sizeImage(image, wikiTarget) {
  const last = image.children.at(-1)
  if (last?.type !== 'text') return
  const size = /(?:^|\|)([1-9]\d{0,3})(?:x[1-9]\d{0,3})?$/.exec(last.content)
  if (!size) return
  // Live Preview writes ![420](https://...) for an untitled external image.
  // A local Markdown image can still have a purely numeric description.
  const bareWidth = !wikiTarget && !size[0].startsWith('|')
  if (
    bareWidth &&
    (image.children.length !== 1 || !/^https?:\/\//i.test(image.attrGet('src')))
  )
    return
  image.attrSet('width', size[1])
  last.content = last.content.slice(0, size.index) || wikiTarget || ''
  if (!wikiTarget) image.content = image.content.slice(0, -size[0].length)
}

function caption(image) {
  const label = (
    image.attrGet('title') || image.children.map(t => t.content).join('')
  ).trim()
  return /\.(?:png|jpe?g|gif|webp|avif|svg)$/i.test(label) ||
    /^(?:https?:|data:|\/)/i.test(label)
    ? ''
    : label
}

// Only upgrade image-only callouts. A paragraph, link, code example or other
// unexpected content must remain intact in the ordinary callout renderer.
function figureAt(tokens, start, md, env) {
  const quote = tokens[start]
  const layout = quote.attrGet('data-callout')
  if (!['gallery-2', 'gallery-3', 'wide'].includes(layout)) return
  const images = []
  let end = start + 1
  for (; end < tokens.length; end++) {
    const block = tokens[end]
    if (block.type === 'blockquote_close') break
    if (['paragraph_open', 'paragraph_close'].includes(block.type)) continue
    if (block.type !== 'inline') return
    const children = block.children
    const first = end === start + 2
    if (first && children[1] && !children[1].type.endsWith('break')) return
    for (const child of first ? children.slice(1) : children) {
      if (child.type === 'image') images.push(child)
      else if (child.type === 'text' && !child.content.trim()) continue
      else if (!['softbreak', 'hardbreak'].includes(child.type)) return
    }
  }
  const wide = layout === 'wide'
  if (wide ? images.length !== 1 : images.length < 2) return
  const label = text =>
    text ? '<figcaption>' + md.utils.escapeHtml(text) + '</figcaption>' : ''
  const content = images.map(image => {
    const img = md.renderer.renderInline([image], md.options, env)
    return wide ? img : '<figure>' + img + label(caption(image)) + '</figure>'
  })
  const title = quote.meta.title || (wide && caption(images[0]))
  const figure = new quote.constructor('html_block', '', 0)
  figure.content = `<figure data-layout="${layout}"><div>${content.join('')}</div>${label(title)}</figure>\n`
  return { figure, end }
}

function formatFigures(tokens, md, env) {
  const result = []
  for (let i = 0; i < tokens.length; i++) {
    const token = tokens[i]
    const group =
      token.type === 'blockquote_open' && figureAt(tokens, i, md, env)
    if (group) {
      result.push(group.figure)
      i = group.end
    } else result.push(token)
  }
  return result
}

module.exports = { sizeImage, caption, formatFigures }
