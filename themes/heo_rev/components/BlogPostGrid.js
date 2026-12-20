import { siteConfig } from '@/lib/config'
import CONFIG from '../config'
import BlogPostCard from './BlogPostCard'

export default function BlogPostGrid({
  posts,
  siteInfo,
  showSummary = siteConfig('HEO_POST_LIST_SUMMARY', true, CONFIG)
}) {
  const twoColumns = siteConfig('HEO_HOME_POST_TWO_COLS', true, CONFIG)

  return (
    <div className={`heo-post-grid ${twoColumns ? 'heo-two-columns' : ''}`}>
      {posts.map((post, index) => (
        <BlogPostCard
          key={post.id}
          index={index}
          post={post}
          showSummary={showSummary}
          siteInfo={siteInfo}
        />
      ))}
    </div>
  )
}
