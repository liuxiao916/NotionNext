import fs from 'node:fs'
import path from 'node:path'
import { currentSnapshot } from '@/lib/markdown/snapshot'

const types = {
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
  avif: 'image/avif',
  gif: 'image/gif',
  pdf: 'application/pdf'
}

// Next enumerates public files at startup. Only serve generated assets from
// the active release, never a request-provided path in the vault.
export default function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store')
  const name = req.query.asset
  const match =
    typeof name === 'string' && /^[0-9a-f]{32}\.([a-z]+)$/.exec(name)
  if (
    process.env.MARKDOWN_LIVE !== 'true' ||
    !match ||
    !Object.hasOwn(types, match[1])
  ) {
    return res.status(404).end()
  }
  const file = path.join(currentSnapshot(), 'public', 'md-assets', name)
  if (!fs.existsSync(file)) return res.status(404).end()
  res.setHeader('Content-Type', types[match[1]])
  res.setHeader('X-Content-Type-Options', 'nosniff')
  fs.createReadStream(file)
    .on('error', () => res.destroy())
    .pipe(res)
}
