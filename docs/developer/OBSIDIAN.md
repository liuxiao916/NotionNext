# 用 Obsidian 发布博客

项目默认读取 Notion。Markdown 模式只读取指定文件夹中的文章和附件，不依赖 Notion 数据库、菜单或配置表，也不会修改笔记。

## 本地自动发布

使用 Node.js 22 或 24，首次安装依赖后运行 `npm run blog`，在浏览器打开 [本地博客](http://127.0.0.1:3001)。此命令只监听本机，自动使用 Markdown 模式。默认读取 `content/posts`，可以把它软链接到 Obsidian 写作文件夹，或在 `.env.local` 设置 `MARKDOWN_DIR`。

保持命令运行，在 Obsidian 中勾选 `published` 并保存。约 5～10 秒后刷新页面即可看见新文章。修改已发布文章会更新正文，取消勾选或删除文件会撤回。保持 `slug` 不变即可在改标题或移动分类后沿用原网址。

首次启动会构建网站，后续启动复用构建产物。修改网站代码、主题或构建配置后，停止服务，执行 `npm run blog:build` 再运行 `npm run blog`。内存有限时可改用 `npm run blog:build:low-memory`，详见[低内存编译](./OBSIDIAN-PUBLISHING.md#低内存编译)。日常修改文章无需重新构建。

## 旧版 Markdown 静态预览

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
- Journal 在两种数据源下都从 `content/site.json` 的 `support` 读取文章末尾的赞赏设置。`message` 是提示语，`alipay` 和 `wechat` 填两张收款码的 HTTPS 地址或站内绝对路径。文章正文无需再写收款码。删除 `support` 可关闭该区域，独立页面不显示。
- `menu` 设置桌面与移动导航。每项填写 `title` 和 `href`，下拉菜单使用 `subMenus`。清空数组后恢复主题的默认菜单。
- `notices` 设置 heo_rev 首页的轮播公告。每项填写 `title`，可选填 `url`。写成空数组即可关闭本地公告。
- “关于”和“关于我”共用 `menu` 中“关于”的 `href`。在 Next.js 服务模式下，旧地址 `/about` 会永久重定向到这里设置的 HTTPS 个人主页。原关于页保留为草稿。
- 编辑 `content/pages/links.md` 可更新友链。独立页面使用 `type: Page`，不会计入文章列表。附件放在 `content/pages/` 内。若要迁入 Obsidian，请移动文件，避免两处出现相同的 slug 或 ID。

## Journal 页脚备案号

本站默认展示广东省的 ICP 主体备案号（不含网站序号）。部署到其他站点时，请在构建环境或 `.env.local` 中把 `NEXT_PUBLIC_BEI_AN` 设为当地要求展示的备案号，显式设为空字符串可隐藏。参见[阿里云备案号展示说明](https://help.aliyun.com/zh/icp-filing/basic-icp-service/support/website-to-add-the-record-number-faq)。重新构建并部署后，首页和文章页等共用的页脚会显示号码，默认链接到[工信部备案系统](https://beian.miit.gov.cn/)。

如取得公安联网备案号，另填 `NEXT_PUBLIC_BEI_AN_GONGAN`（完整号码，含地区和“号”）。两项可独立配置，均留空时不占空间。

## 写作模板

使用 Templater 时，可以将 [Journal 博客模板](./templates/Journal%20博客.md) 放到模板目录。模板沿用库中已有的图片上传设置。

博客文章省略 `title`，网站直接使用文件名，保留分类编号并去掉 `.md`。例如 `【笔记000】导航实验记录.md` 在站内显示为「【笔记000】导航实验记录」。改标题或编号时重命名文件即可，保持 `slug` 不变。友链等独立页面和旧导出文件仍可用 `title` 指定显示名称。

文章的分类取自博客根目录下的一级写作文件夹。例如 `03-笔记/系列/文章.md` 归入「笔记」。使用两位数字和短横线作为文件夹前缀，`99-` 留给管理笔记。移动到另一分类后，自动发布会更新分类。未使用这种目录结构的旧文仍可读取 `category`。

## 写作时上传图片

在已配置 PicGo 和阿里云 OSS 的 Obsidian 中，粘贴截图后等上传完成，插件会把图床链接写进笔记。`published` 只控制网页发布，图片的访问权限由图床决定。

Journal 直接使用 Markdown 中的 HTTPS 图片地址。正文和封面使用外链时，构建不会把这些图片复制到 `public/md-assets/`，ECS 也不需要上传凭据。选择可长期访问的地址，避免使用会过期的签名链接。旧文章中仍在引用的本地附件要继续保留。

下方示例中的图片地址用 PicGo 实际返回的地址替换。

```markdown
---
slug: navigation-notes
date: 2026-12-20
published: false
tags: [科研, 导航]
summary: ""
---

## 实验环境

请参考 [[路径规划#实验设置|上次的参数]]。

![轨迹图](https://img.example.com/trajectory.png "图 1 · 导航轨迹")

> [!NOTE] 记录
> 公式 $v = d / t$。
```

- 在 Obsidian 属性中把 `published` 设为复选框。新文章默认不勾选。勾选后下次构建发布，取消勾选后下次构建下架。源码中使用不带引号的 `true` 或 `false`。带密码或 `protected: true` 的文件仍会排除。
- 仅当文件没有 `published` 字段时，才读取旧格式的 `status`。旧文的 `Published` 表示公开，`Invisible` 表示知道网址即可访问。旧文迁移时请移除 `status`，下架时取消勾选并保留 `published: false`。
- 默认类型为 `Post`，地址为 `/article/<slug>`。可以用 `NEXT_PUBLIC_POST_URL_PREFIX` 设置固定前缀。独立页面使用 `type: Page`，地址不加文章前缀。保留原有的文章前缀和 `slug` 即可沿用历史网址。缺少 `slug` 时会使用文件名，重命名会改变网址。
- 支持标准 Markdown、表格、脚注、代码、KaTeX、Wiki 链接、图片嵌入和基本 Callout。Mermaid 和代码高亮沿用主题的浏览器端组件。笔记嵌入显示为链接，不展开其他笔记。原始 HTML 默认转义，只允许简单高亮和换行。
- 文章不填 `cover` 时，分享卡片默认使用 `content/site.json` 指定的站点封面。个别文章仍可设置单独的封面。Journal 主题的文章列表只显示手动填写的 `summary`。留空时列表不显示摘要，搜索和 RSS 等功能仍可使用自动提取的正文片段。
- `date` 控制文章日期和排序。新旧文章统一省略 `updated` 和 `id`。网站从文件修改时间读取更新时间，并根据文章前缀和 `slug` 生成内部标识。
- 本地图片和 PDF 需要位于博客目录内。扫描会跳过隐藏目录及内部软链接。Wiki 图片重名时请加路径。缺失本地图片、重复 slug 或重复 ID 会中止构建。文章里引用的本地附件会对外公开，请勿引用私人资料。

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

以下说明适用于原有的静态构建模式。`npm run dev:markdown` 在启动时生成快照，修改文章后需重启开发服务器。使用自动发布模式请运行 `npm run blog`。

部署时保留项目根目录的 `.markdown-cache/`、`public/md-assets/` 以及正常的 Next.js 构建产物。只有生成的附件进入 public，原始笔记应始终放在 public 之外。建议在独立发布目录构建，成功后再切换版本。站点标题和描述可设置 `NEXT_PUBLIC_TITLE`、`NEXT_PUBLIC_DESCRIPTION`。Markdown 模式使用本地搜索，不写入原有 Algolia 索引。

如果构建时旧的 `public/rss` 目录只读，Next.js 会将订阅地址转到 `/api/rss`，磁盘上的旧文件仍然保留。ECS 使用 Nginx 时，请将 `/rss/` 请求也转发给 Next.js，避免直接返回旧文件。
