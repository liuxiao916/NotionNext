// Pages Router forbids exporting SSG and SSR together. Only the live build
// adapts the existing page loaders, before Next removes server code from JS.
module.exports = function markdownPageLoader(source) {
  const props = /^export async function getStaticProps\(/m
  const paths = /^export ((?:async )?function |const )getStaticPaths\b/m
  if (!props.test(source)) {
    if (/\bexport\b[^\n]*\bgetStaticProps\b/.test(source)) {
      throw new Error('Unsupported static page export in ' + this.resourcePath)
    }
    return source
  }

  // Keep both loaders in the server-only object so imports used exclusively
  // by getStaticPaths (notably fs) are stripped from the browser bundle too.
  const loaders = paths.test(source) ? 'loadProps, loadPaths' : 'loadProps'
  return (
    source
      .replace(props, 'async function loadProps(')
      .replace(paths, '$1loadPaths') +
    `
    import { serveMarkdown } from '@/lib/markdown/store'
    export async function getServerSideProps(context) {
      return serveMarkdown({ ${loaders} }, context)
    }
  `
  )
}
