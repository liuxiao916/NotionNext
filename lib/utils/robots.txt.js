const fs = require('node:fs')

function renderRobotsTxt(link) {
  const base = String(link).trim().replace(/\/+$/, '')
  const site = /^https?:\/\//i.test(base) ? base : 'https://' + base
  return [
    'User-agent: *',
    'Allow: /',
    'Disallow: /*?theme=*',
    'Disallow: /api/',
    'Disallow: /search/',
    '',
    `Sitemap: ${site}/sitemap.xml`,
    ''
  ].join('\n')
}

function generateRobotsTxt(props) {
  const { siteInfo, NOTION_CONFIG } = props || {}
  const link =
    process.env.NEXT_PUBLIC_LINK ||
    NOTION_CONFIG?.LINK ||
    siteInfo?.link ||
    'https://tangly1024.com'
  try {
    fs.mkdirSync('./public', { recursive: true })
    fs.writeFileSync('./public/robots.txt', renderRobotsTxt(link))
  } catch (error) {
    // Static deployments can have a read-only filesystem at runtime.
  }
}

module.exports = { generateRobotsTxt, renderRobotsTxt }
