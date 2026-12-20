import SmartLink from '@/components/SmartLink'
import { useRouter } from 'next/router'

const TagGroups = ({ tags, className }) => {
  const { tag: currentTag } = useRouter().query
  if (!tags) return null

  return (
    <div id='tags-group' className='flex flex-wrap gap-1'>
      {tags.map(tag => (
        <SmartLink
          key={tag.name}
          href={`/tag/${encodeURIComponent(tag.name)}`}
          aria-current={currentTag === tag.name ? 'page' : undefined}
          className={`heo-chip rounded-lg px-2 py-1 transition-colors ${className || ''}`}
        >
          {tag.name}
          {tag.count ? <sup className='ml-1'>{tag.count}</sup> : null}
        </SmartLink>
      ))}
    </div>
  )
}

export default TagGroups
