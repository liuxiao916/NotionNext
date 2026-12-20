# ECS 博客自动部署

适用于已安装 Journal 的这台 ECS。Obsidian 文章继续由 Syncthing 和
`blog-publisher.service` 单独更新。这里仅处理网站代码。

- `blog-deploy.timer` 按服务器时间每小时第 00、10、20、30、40、50 分检查个人仓库
  `liuxiao916/NotionNext` 的 `main`。提交相同就退出。定时任务与手动命令共用文件锁。
- `blog-build` 在 `/data/blog/build/source` 快进合并，只在依赖或运行时变化时安装依赖。
  低内存构建在独立目录完成，构建失败保留现有服务，下一轮重试。遇到强推导致的分叉需人工核查。
- 切换 `/data/blog/current` 后重启网站和文章发布器，会有短暂的重启窗口。
  检查首页构建 ID、站点地图、RSS、robots.txt 和两个进程的工作目录。
  首次手动安装的旧版 717212df 缺少 robots.txt，回滚到这个版本时跳过该项。
- 健康检查失败自动恢复上一版。若中断时切换尚未完成，下一轮先恢复。
  保留最近三个成功版本（含当前），状态写在 `/data/blog/deploy.json`。
  手动回滚和健康检查失败都会暂停部署刚撤下的提交。推送新提交后自动继续。

在 ECS 上用管理员账号执行以下命令。回滚只切换网站及发布器代码，文章和图片保持原样。

```sh
systemctl list-timers blog-deploy.timer
journalctl -u blog-deploy.service -n 60 --no-pager
systemctl start blog-deploy.service  # 立即检查一次
blog-rollback                       # 切回上一个成功版本
blog-deploy --retry                 # 重新部署暂停的 main 提交
```

部署器本身由管理员单独更新。先审查脚本，再从可信目录安装，避免用 root 执行仓库中未经审查的代码。
依赖既有的 `/opt/blog/bin`、构建账号、站点服务、`/etc/blog/serve-notes.cjs` 和内容缓存目录。

```sh
install -m 755 blog-deploy /usr/local/sbin/blog-deploy
ln -sfn blog-deploy /usr/local/sbin/blog-rollback
install -m 755 build-release /etc/blog/build-release
install -m 644 blog-deploy.service blog-deploy.timer /etc/systemd/system/
systemctl daemon-reload
systemctl enable --now blog-deploy.timer
```

本地模拟回滚和版本清理可运行 `python3 -B -m unittest discover -s deploy/ecs`。
