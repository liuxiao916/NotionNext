import { ChevronDoubleLeft, ChevronDoubleRight } from '@/components/HeroIcons'
import { useGlobal } from '@/lib/global'
import SmartLink from '@/components/SmartLink'
import { useRouter } from 'next/router'
import { useRef, useState } from 'react'

/**
 * 博客列表上方嵌入条
 * @param {*} props
 * @returns
 */
export default function CategoryBar(props) {
  const { categoryOptions, border = true } = props
  const { locale } = useGlobal()
  const [scrollRight, setScrollRight] = useState(false)
  // 创建一个ref引用
  const categoryBarItemsRef = useRef(null)

  // 点击#right时，滚动#category-bar-items到最右边
  const handleToggleScroll = () => {
    if (categoryBarItemsRef.current) {
      const { scrollWidth, clientWidth } = categoryBarItemsRef.current
      if (scrollRight) {
        categoryBarItemsRef.current.scrollLeft = 0
      } else {
        categoryBarItemsRef.current.scrollLeft = scrollWidth - clientWidth
      }
      setScrollRight(!scrollRight)
    }
  }

  return (
    <div
      id='category-bar'
      className={`wow fadeInUp mb-4 flex h-14 w-full items-center justify-between gap-2 px-2 ${border ? 'heo-panel' : ''}`}
    >
      <div
        id='category-bar-items'
        ref={categoryBarItemsRef}
        className='scroll-smooth min-w-0 rounded-lg scroll-hidden flex justify-start flex-nowrap items-center overflow-x-scroll'
      >
        <MenuItem href='/' name={locale.NAV.INDEX} />
        {categoryOptions?.map((c, index) => (
          <MenuItem key={index} href={`/category/${c.name}`} name={c.name} />
        ))}
      </div>

      <div
        id='category-bar-next'
        className='flex shrink-0 items-center justify-center'
      >
        <button
          id='right'
          type='button'
          aria-label={locale.MENU.CATEGORY}
          aria-controls='category-bar-items'
          className='heo-accent-link cursor-pointer mx-2'
          onClick={handleToggleScroll}
        >
          {scrollRight ? (
            <ChevronDoubleLeft className={'w-5 h-5'} />
          ) : (
            <ChevronDoubleRight className={'w-5 h-5'} />
          )}
        </button>
        <SmartLink
          href='/category'
          className='heo-accent-link whitespace-nowrap pr-2 font-semibold transition-colors'
        >
          {locale.MENU.CATEGORY}
        </SmartLink>
      </div>
    </div>
  )
}

/**
 * 按钮
 * @param {*} param0
 * @returns
 */
const MenuItem = ({ href, name }) => {
  const router = useRouter()
  const { category } = router.query
  const selected = href === '/' ? router.pathname === '/' : category === name
  return (
    <SmartLink
      href={href}
      aria-current={selected ? 'page' : undefined}
      className='heo-chip mr-1 whitespace-nowrap rounded-lg px-3 py-1.5 font-semibold transition-colors'
    >
      {name}
    </SmartLink>
  )
}
