/* eslint-disable react/no-unknown-property */
/**
 * 此处样式只对当前主题生效
 * 此处不支持tailwindCSS的 @apply 语法
 * @returns
 */
const Style = () => {
  return (
    <style jsx global>{`
      #theme-heo {
        --heo-bg: #f5f7fc;
        --heo-surface: #fff;
        --heo-text: #1f293d;
        --heo-muted: #57657c;
        --heo-line: #e1e7f3;
        --heo-accent: #3954d8;
        --heo-tint: #eef2ff;
        --heo-primary: #415dea;
        --heo-radius: 16px;
        --heo-shadow: 0 3px 12px rgba(37, 58, 112, 0.045);
        --heo-hover-shadow: 0 8px 22px rgba(37, 58, 112, 0.11);
        background: var(--heo-bg);
        color: var(--heo-text);
      }

      .dark #theme-heo {
        --heo-bg: #141720;
        --heo-surface: #1e2330;
        --heo-text: #f0f3fc;
        --heo-muted: #b2bdd3;
        --heo-line: #31394d;
        --heo-accent: #a8b9ff;
        --heo-tint: #2b3556;
        --heo-primary: #4056cd;
        --heo-shadow: 0 3px 12px rgba(0, 0, 0, 0.16);
        --heo-hover-shadow: 0 8px 22px rgba(0, 0, 0, 0.28);
      }

      #theme-heo .heo-panel {
        border: 1px solid var(--heo-line);
        background-color: var(--heo-surface);
        border-radius: var(--heo-radius);
        box-shadow: var(--heo-shadow);
      }

      #theme-heo .heo-post-grid {
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        gap: 1rem;
        margin-bottom: 1rem;
      }

      #theme-heo .heo-post {
        display: flex;
        flex-direction: column;
        overflow-wrap: anywhere;
        transition: box-shadow 200ms, border-color 200ms;
      }

      #theme-heo .heo-post-cover {
        position: relative;
        overflow: hidden;
        aspect-ratio: 2.1;
        background: var(--heo-tint);
      }

      @media (min-width: 720px) {
        #theme-heo .heo-post {
          flex-direction: row;
          min-height: 12rem;
        }

        #theme-heo .heo-post-cover {
          width: 40%;
          aspect-ratio: auto;
        }
      }

      @media (min-width: 1280px) {
        #theme-heo .heo-two-columns {
          grid-template-columns: repeat(2, minmax(0, 1fr));
        }

        #theme-heo .heo-two-columns .heo-post {
          flex-direction: column;
        }

        #theme-heo .heo-two-columns .heo-post-cover {
          width: 100%;
          aspect-ratio: 2.35;
        }
      }

      #theme-heo .heo-meta,
      #theme-heo .heo-summary {
        color: var(--heo-muted);
      }

      #theme-heo .heo-category {
        color: var(--heo-accent);
        background: var(--heo-tint);
        padding: 0.2rem 0.65rem;
        border-radius: 8px;
        font-weight: 600;
      }

      #theme-heo .heo-post:hover,
      #theme-heo .heo-post:focus-within {
        border-color: var(--heo-accent);
        box-shadow: var(--heo-hover-shadow);
      }

      #theme-heo .heo-post:hover .heo-post-title,
      #theme-heo .heo-post:focus-within .heo-post-title,
      #theme-heo .heo-accent-link:hover {
        color: var(--heo-accent);
      }

      #theme-heo .heo-post-cover:focus-visible {
        outline: 3px solid var(--heo-accent);
        outline-offset: -3px;
      }

      @media (prefers-reduced-motion: no-preference) {
        #theme-heo .heo-zoom img {
          transition: transform 350ms;
        }

        #theme-heo .heo-post:hover .heo-zoom img {
          transform: scale(1.04);
        }
      }

      #theme-heo .heo-chip:hover,
      #theme-heo .heo-chip[aria-current='page'],
      #theme-heo .heo-category:hover {
        background-color: var(--heo-primary);
        color: white;
      }

      #theme-heo .info-card,
      #theme-heo .heo-shortcut,
      #theme-heo .today-card {
        border-radius: var(--heo-radius);
        box-shadow: var(--heo-shadow);
      }

      #theme-heo .info-card {
        background: linear-gradient(135deg, #396be6, #5046ce);
      }

      #theme-heo .heo-shortcut {
        background: linear-gradient(115deg, #335dde, #537cf0);
      }

      #theme-heo .heo-shortcut:nth-child(2) {
        background: linear-gradient(115deg, #5646cd, #7964df);
      }

      #theme-heo .heo-shortcut:nth-child(3) {
        background: linear-gradient(115deg, #11778e, #168ca2);
      }

      /* 没有推荐文章时，让移动端快捷入口占满整行。 */
      @media (max-width: 1139px) {
        #theme-heo .heo-no-picks #bannerGroup {
          max-width: none;
        }

        #theme-heo .heo-no-picks .heo-shortcuts {
          flex-direction: row;
          gap: 8px;
          height: auto;
          width: 100%;
        }

        #theme-heo .heo-no-picks .heo-shortcut {
          display: flex;
          flex: 1;
          height: 4rem;
          margin: 0;
          justify-content: center;
        }

        #theme-heo .heo-no-picks .heo-shortcut > div:first-child {
          padding-left: 0;
          margin: 0;
          font-size: 0.9375rem;
        }

        #theme-heo .heo-no-picks .heo-shortcut span,
        #theme-heo .heo-no-picks .heo-shortcut > div:last-child {
          display: none;
        }
      }

      #theme-heo #today-card-info {
        background: linear-gradient(transparent, rgba(10, 22, 56, 0.65));
      }

      #theme-heo #announcement-content .notion {
        color: white;
      }

      ::-webkit-scrollbar-thumb {
        background: rgba(60, 60, 67, 0.4);
        border-radius: 8px;
        cursor: pointer;
      }

      ::-webkit-scrollbar {
        width: 8px;
        height: 8px;
      }

      #more {
        white-space: nowrap;
      }

      .today-card-cover {
        -webkit-mask-image: none;
        mask-image: none;
      }

      .recent-top-post-group::-webkit-scrollbar {
        display: none;
      }

      .scroll-hidden::-webkit-scrollbar {
        display: none;
      }

      * {
        box-sizing: border-box;
      }

      /* 标签滚动动画 */
      .tags-group-wrapper {
        animation: rowup 60s linear infinite;
      }

      @keyframes rowup {
        0% {
          transform: translateX(0%);
        }
        100% {
          transform: translateX(-50%);
        }
      }
    `}</style>
  )
}

export { Style }

