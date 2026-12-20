/** @jest-environment node */
const { renderRobotsTxt } = require('../../lib/utils/robots.txt')

it.each([
  ['example.org', 'https://example.org/sitemap.xml'],
  ['https://example.org/', 'https://example.org/sitemap.xml'],
  ['http://localhost:3301/blog/', 'http://localhost:3301/blog/sitemap.xml']
])('generates crawl rules for %s', (site, sitemap) => {
  expect(renderRobotsTxt(site)).toBe(
    [
      'User-agent: *',
      'Allow: /',
      'Disallow: /*?theme=*',
      'Disallow: /api/',
      'Disallow: /search/',
      '',
      'Sitemap: ' + sitemap,
      ''
    ].join('\n')
  )
})
