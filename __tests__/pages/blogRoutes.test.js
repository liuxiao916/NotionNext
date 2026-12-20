/** @jest-environment node */

import fs from 'node:fs'
import path from 'node:path'
import { siteConfig } from '@/lib/config'

describe('个人博客部署', () => {
  it('不发布上游商业页面和 API', () => {
    // 未来同步上游时，检查是否重新引入了路由入口。
    const entries = ['pages/orders', 'pages/playbook', 'public/copilot-posts.json']
    for (const root of ['pages/api', 'functions/api']) {
      for (const service of ['billing', 'copilot', 'launchpad', 'seo']) {
        entries.push(`${root}/${service}`)
      }
    }
    const root = path.resolve(__dirname, '../..')
    expect(entries.filter(entry => {
      const file = path.join(root, entry)
      return fs.existsSync(file) &&
        (!fs.statSync(file).isDirectory() || fs.readdirSync(file).length > 0)
    })).toEqual([])
  })

  it('即使 Notion 中打开 Copilot 也不启用已停用的接口', () => {
    expect(siteConfig('COPILOT_ENABLE', true, { COPILOT_ENABLE: true })).toBe(false)
  })
})
