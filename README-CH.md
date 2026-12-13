# 像素圣诞树模板

[English](README.md) · [换成自己的照片](#换成自己的照片) · [发布网站](#发布网站) · [Apache-2.0](LICENSE)

本 README 由 **OpenAI CODEX** 编写。

把九张照片藏进树下的礼物盒。拆开一份礼物，可以把照片挂上树，也可以放回原处。九份礼物都看过一遍，树顶的星星就会亮起，点开它能看到最后一句祝福。试着轻点新月，还有一颗流星会从树梢后划过。

![雪谷里的圣诞树，树下有九份礼物和一位提灯的小雪人](docs/preview.jpg)

模板自带九张像素贺卡和一段原创八音盒旋律。无需准备照片、注册账号或填写密钥就能在本地体验。还可以开启共享赠语，让朋友们各自在树上挂一件小礼物。

## 先在本地打开

准备好 **Node.js 24** 和 npm。本地赠语服务使用 Node 内置的 SQLite。

```sh
git clone https://github.com/Shu-Feather/christmas-tree-template.git
cd christmas-tree-template
npm ci
npm run dev
```

在浏览器打开 Vite 输出的本地网址。看过的贺卡放回树下也算已读，无需全部挂上树。

**手机播放音乐** — 如果浏览器拦截自动播放，或切回页面后音乐中断，轻点画面即可重试。点右上角音符静音后，只有再次点音符或刷新页面才会尝试播放。在支持的 iPhone 上，内置旋律和自定义 MP3 都会请求[媒体播放模式](https://developer.mozilla.org/en-US/docs/Web/API/AudioSession/type)，可能会暂停其他应用的音乐。

## 换成自己的照片

在项目目录运行下面的命令。重复运行会保留已经改好的配置。

```sh
npm run customize
```

程序会把 [tree.example.json](tree.example.json) 复制到 `custom/tree.json`。改这份副本，再把照片放进同一个目录。下面的例子只换了第 1 和第 9 份礼物，其余七份继续用像素贺卡。

```text
custom/
├── tree.json
├── 1.jpg
├── 9.webp
└── music.mp3
```

| 想改什么 | 修改方法 |
| --- | --- |
| 浏览器标签页名称 | 修改 `custom/tree.json` 中的 `title` |
| 每份礼物里的话 | 在 `captions` 中保留九个字符串。第一句对应照片 1，第二句对应照片 2，依此类推。 |
| 树顶星星里的祝福 | 修改 `starMessage` |
| 从头开始拆礼物 | 换一个新的 `albumId`，例如 `winter-2`。这只影响浏览器里的进度，不会删除共享赠语。 |
| 照片 | 用 1 到 9 编号，每个编号只放一张。支持小写扩展名 `.jpg`、`.jpeg`、`.png` 和 `.webp`。 |
| 背景音乐 | 把有权分享的音频保存为 `custom/music.mp3`。移走它就会恢复内置旋律。 |

盒子从下往上分三排，每排从右往左编号。底排是 1–4，中排是 5–7，顶排是 8–9。建议使用缩小后的照片副本，减少加载时间。新增文件或改名后，重启开发服务或重新构建。

**分享前请检查内容。** Git 默认忽略 `custom/` 和 `dist/`，但构建出的 HTML 会内嵌照片、文字和自定义音乐。拿到网页的人可以提取这些内容。请提前清除不想公开的照片定位等元数据，并用新的浏览器配置检查成品。只克隆仓库或在远端构建时，如果没有另行提供 `custom/`，显示的会是示例内容。

## 发布网站

### 只分享一个网页文件

```sh
npm run build:static
```

双击 `dist/index.html` 即可离线打开。也可以直接发送这个文件，或把 `dist/` 里的内容上传到静态托管平台。静态版不会请求赠语接口，每个访客的拆礼物和挂照片进度各自保存在浏览器里。

### 用 Node.js 让朋友一起挂礼物

```sh
npm run build
npm start
```

打开 [localhost:3000](http://localhost:3000)，点「挂礼物」，从六种挂件中选一件并写下赠语。服务默认将赠语保存在 `~/.christmas-tree-template/wishes.sqlite`。部署到服务器时，可用 `TREE_TEMPLATE_DATA_DIR` 指向项目之外的持久化目录，并按托管平台要求设置 `HOST` 和 `PORT`。每次重新构建后请重启服务。

### 用 Cloudflare Workers 和 D1 共享赠语

1. 登录自己的 Cloudflare 账号，创建一个新的 D1 数据库。如果改了库名，后面的配置和命令也要同步修改。

   ```sh
   npx wrangler login
   npx wrangler d1 create my-winter-wishes --update-config=false
   ```

2. 把 [wrangler.example.jsonc](wrangler.example.jsonc) 复制为 `wrangler.jsonc`。将 `name` 改成尚未使用的 Worker 名，把上一步返回的数据库 ID 填入 `database_id`，绑定名保留为 `DB`。本地配置已被 Git 忽略。
3. 初始化数据表，在放有定制文件的电脑上构建并部署。

   ```sh
   npx wrangler d1 execute my-winter-wishes --remote --file=./schema.sql
   npm run build
   npx wrangler deploy
   ```

4. 打开 Wrangler 输出的网址，挂一件测试礼物，再换一个浏览器确认能看到赠语。需要调整配置时可查阅 [D1 入门指南](https://developers.cloudflare.com/d1/get-started/) 和 [Worker 路由说明](https://developers.cloudflare.com/workers/static-assets/routing/worker-script/)。

共享版在网站根路径提供 `/api/wishes`。能访问接口的人都可以直接读取和提交赠语。如果只想和指定的人分享，请同时限制网页和接口的访问。对外提供构建产物和相应服务即可，不要把整个项目目录作为网站根目录。

## 修改画面和交互

| 文件 | 可以修改的内容 |
| --- | --- |
| [album.ts](album.ts)、[art.ts](art.ts)、[presents.ts](presents.ts) | 相册文件、示例贺卡、礼盒样式和位置 |
| [scenery.ts](scenery.ts)、[forest.ts](forest.ts) | 树枝挂点、新月、流星轨迹、飘雪和风 |
| [snowman.ts](snowman.ts)、[campfire.ts](campfire.ts)、[music.ts](music.ts) | 雪人、篝火动画、音乐和提示音 |
| [index.html](index.html)、[main.ts](main.ts)、[style.css](style.css) | 弹窗、界面文案、进度和布局 |
| [wishes.ts](wishes.ts)、[trinkets.ts](trinkets.ts)、[wishes.css](wishes.css) | 赠语和挂件 |
| [wishes-api.mjs](wishes-api.mjs)、[worker.mjs](worker.mjs)、[schema.sql](schema.sql) | SQLite 与 D1 后端 |

`design/` 中的四张场景 PNG 由 AI 生成。替换时请保持尺寸和图案位置，或同步调整代码里的绘制坐标。

## 许可证

项目采用 [Apache License 2.0](LICENSE)。请使用自己有权分享的照片和音乐。
