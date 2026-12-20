import LazyImage from '@/components/LazyImage'
import SmartLink from '@/components/SmartLink'
import { siteConfig } from '@/lib/config'
import CONFIG from '../config'
import NotionIcon from './NotionIcon'
import TagItemMini from './TagItemMini'

const BlogPostCard = ({ index, post, showSummary, siteInfo }) => {
  const showPreview =
    siteConfig('HEO_POST_LIST_PREVIEW', false, CONFIG) && post.blockMap
  const cover =
    post.pageCoverThumbnail ||
    (siteConfig('HEO_POST_LIST_COVER_DEFAULT', true, CONFIG) &&
      siteInfo?.pageCover)
  const showCover =
    cover && siteConfig('HEO_POST_LIST_COVER', true, CONFIG) && !showPreview
  const zoom = siteConfig('HEO_POST_LIST_COVER_HOVER_ENLARGE', true, CONFIG)

  return (
    <article className='heo-panel heo-post min-w-0 overflow-hidden'>
      {showCover && (
        <SmartLink
          href={post.href}
          className={`heo-post-cover ${zoom ? 'heo-zoom' : ''}`}
        >
          <LazyImage
            priority={index === 0}
            src={cover}
            alt={post.title}
            className='absolute inset-0 h-full w-full object-cover'
          />
        </SmartLink>
      )}

      <div className='min-w-0 flex-1 p-5 md:p-6'>
        <div className='heo-meta flex flex-wrap items-center gap-2 text-sm'>
          {post.category && (
            <SmartLink
              href={`/category/${encodeURIComponent(post.category)}`}
              className='heo-category menu-link'
            >
              {post.category}
            </SmartLink>
          )}
          {post.tagItems?.map(tag => (
            <TagItemMini key={tag.name} tag={tag} />
          ))}
          {post.publishDay && (
            <time className='ml-auto text-xs tabular-nums'>
              {post.publishDay}
            </time>
          )}
        </div>

        <h2 className='mt-3 text-lg font-bold leading-snug md:text-xl'>
          <SmartLink
            href={post.href}
            className='heo-post-title line-clamp-2 replace'
          >
            {siteConfig('POST_TITLE_ICON') && (
              <NotionIcon
                icon={post.pageIcon}
                className='heo-icon mr-1 inline-block h-6 w-6 align-middle'
              />
            )}
            <span className='menu-link'>{post.title}</span>
          </SmartLink>
        </h2>
        {showSummary && post.summary && (
          <p className='heo-summary replace mt-2 line-clamp-2 text-sm leading-relaxed'>
            {post.summary}
          </p>
        )}
      </div>
    </article>
  )
}

export default BlogPostCard
