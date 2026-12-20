import BLOG from '@/blog.config'

export const THEME_CONFIG = {
  // 'cover' 固定使用站点风景照，'robot' 使用机械狗插图。
  artwork: 'cover',
  // 首页可以通过 ?avatar=1 和 ?avatar=0 对比两种布局。
  showAvatar: true,
  introduction: '一名正在读博的机器人研究者。',
  biography: '读一些论文，做一些研究，写一些文字。\n思想在此同步更新。',
  footerMotto: '知识的循环始于分享。',
  github: 'https://github.com/liuxiao916',
  zhihu: 'https://www.zhihu.com/people/wen-dao-zhu-yao-33',
  email: process.env.NEXT_PUBLIC_CONTACT_EMAIL || 'liu.xiao@my.cityu.edu.hk'
}

export function journalMenu({ customMenu, customNav }) {
  const menu = customMenu?.length ? customMenu : customNav || []
  const aboutItem = menu.find(
    item => item.href === '/about' || item.title === '关于'
  )
  return {
    menu: menu.filter(item => item !== aboutItem),
    about: BLOG.ABOUT_URL || aboutItem?.href
  }
}

export function authorSummary(post) {
  return !post.password &&
    !post.summaryGenerated &&
    typeof post.summary === 'string'
    ? post.summary.trim()
    : ''
}
