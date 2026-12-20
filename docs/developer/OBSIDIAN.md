# 用 Obsidian 发布博客

项目默认读取 Notion。Markdown 模式只读取指定文件夹中的文章和附件，不依赖 Notion 数据库、菜单或配置表，也不会修改笔记。

## 本地预览

使用 Node.js 22 或 24，在项目根目录运行 `yarn install --frozen-lockfile`。已有导出备份时可以直接预览。

```sh
MARKDOWN_DIR=output/notion-markdown npm run dev:markdown
```

切换到自己的 Obsidian 时，在项目根目录的 `.env.local` 中设置以下两项。目录可以是绝对路径，或相对于项目根目录的路径。

```dotenv
DATA_SOURCE=markdown
MARKDOWN_DIR=/home/xiao/Obsidian/MyVault/04-Blog
```

也可以省略 `MARKDOWN_DIR`，把默认位置 `content/posts` 软链接到博客文件夹。仅在该位置尚不存在时创建链接。

```sh
mkdir -p content
ln -s /home/xiao/Obsidian/MyVault/04-Blog content/posts
```

用 `npm run dev` 按配置启动。用 `npm run dev:markdown` 可以仅在本次预览中强制选择 Markdown。恢复 Notion 时，将 `DATA_SOURCE` 设为 `notion` 并保留原来的 `NOTION_PAGE_ID`，再正常启动或构建。

## 站点资料与导航

Markdown 模式从 `content/site.json` 读取站点资料。更换 Obsidian 写作目录不会改变这些设置。原来的 Notion 模式继续使用数据库配置。

- `title` 和 `description` 设置站点名称与简介，已有的 `NEXT_PUBLIC_TITLE`、`NEXT_PUBLIC_DESCRIPTION` 环境变量优先。
- `avatar` 和 `cover` 指向 `public/site/` 下的头像和封面，路径以 `/` 开头并省略 `public`。换图时可以替换文件或改用新文件名。
- `menu` 设置桌面与移动导航。每项填写 `title` 和 `href`，下拉菜单使用 `subMenus`。清空数组后恢复主题的默认菜单。
- `notices` 设置 heo_rev 首页的轮播公告。每项填写 `title`，可选填 `url`。写成空数组即可关闭本地公告。
- “关于”和“关于我”共用 `menu` 中“关于”的 `href`。在 Next.js 服务模式下，旧地址 `/about` 会永久重定向到这里设置的 HTTPS 个人主页。原关于页保留为草稿。
- 编辑 `content/pages/links.md` 可更新友链。独立页面使用 `type: Page`，不会计入文章列表。附件放在 `content/pages/` 内。若要迁入 Obsidian，请移动文件，避免两处出现相同的 slug 或 ID。

## 写作模板

```markdown
---
title: 导航实验记录
slug: navigation-notes
date: 2026-12-20
status: Draft
category: 论文笔记
tags: [科研, 导航]
summary: ""
cover: ""
color: "#365A83"
---

## 实验环境

请参考 [[路径规划#实验设置|上次的参数]]。

![[轨迹图.png|640]]

> [!NOTE] 记录
> 公式 $v = d / t$。
```

- 将 `status` 改成 `Published` 后，下次构建会发布。改回 `Draft` 后，下次构建会下架。文件所在文件夹和旧备份的 `draft` 布尔值不决定发布状态。
- `Invisible` 可以通过网址访问，排除在列表、搜索、RSS 和站点地图之外。它不提供访问保护。未设置状态、其他状态、含非空密码或 `protected: true` 的文件都不会发布。
- 默认类型为 `Post`，地址为 `/article/<slug>`。可以用 `NEXT_PUBLIC_POST_URL_PREFIX` 设置固定前缀。独立页面使用 `type: Page`，地址不加文章前缀。保留导出文章的 `id` 和 `slug` 可沿用历史网址。没有标题和 slug 时用文件名，建议显式填写 slug 以便改名。
- 支持标准 Markdown、表格、脚注、代码、KaTeX、Wiki 链接、图片嵌入和基本 Callout。Mermaid 和代码高亮沿用主题的浏览器端组件。笔记嵌入显示为链接，不展开其他笔记。原始 HTML 默认转义，只允许简单高亮和换行。
- 封面可填相对路径、带引号的 `"[[封面.png]]"` 或 HTTP(S) 地址。颜色用带引号的六位十六进制值。Journal 主题的文章列表只显示手动填写的 `summary`。留空时列表不显示摘要，搜索和 RSS 等功能仍可使用自动提取的正文片段。缺少日期时用文件修改时间。
- 仅扫描博客根目录内的普通文件，跳过隐藏目录及内部软链接。把图片、PDF 放在博客目录内。Wiki 图片重名时请加路径。缺失图片、重复 slug 或重复 ID 会中止构建。文章里引用的本地附件会对外公开，请勿引用私人资料。

## Journal 的学术文章排版

- 点击行内或独立公式可复制 LaTeX 源码（不含定界符）。也可以用 Tab 聚焦公式，按回车或空格复制。较长的公式可以横向滚动。
- 在代码围栏起始行标注语言，例如 `python` 或 `bash`。代码块右上角可以复制原文。
- 图片单独占一段时，`![控制框架](assets/diagram.png "图 1 · 控制框架")` 会优先显示标题作为图注。省略标题时会用替代文本或 Wiki 图片别名，例如 `![[diagram.png|控制框架]]`。文件名和尺寸参数不会变成图注。
- 普通引用使用左侧细线。以 💡 开头的引用会显示为提示框，也可使用 Obsidian Callout。示例写法如下。

```md
> [!NOTE] 我的理解
> 这里记录我对控制方法的理解。

> [!WARNING] 适用条件
> 推导假设状态可观测。
```

## 更新和部署

开发服务器在启动时生成快照。修改文章后重启开发服务器。ECS 上执行 `yarn build` 并重启 `yarn start` 服务才能更新线上内容。本阶段不监听同步文件夹，不自动部署。

部署时保留项目根目录的 `.markdown-cache/`、`public/md-assets/` 以及正常的 Next.js 构建产物。只有生成的附件进入 public，原始笔记应始终放在 public 之外。建议在独立发布目录构建，成功后再切换版本。站点标题和描述可设置 `NEXT_PUBLIC_TITLE`、`NEXT_PUBLIC_DESCRIPTION`。Markdown 模式使用本地搜索，不写入原有 Algolia 索引。

如果构建时旧的 `public/rss` 目录只读，Next.js 会将订阅地址转到 `/api/rss`，磁盘上的旧文件仍然保留。ECS 使用 Nginx 时，请将 `/rss/` 请求也转发给 Next.js，避免直接返回旧文件。
