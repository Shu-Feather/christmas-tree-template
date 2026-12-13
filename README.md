# Christmas Tree Template

[简体中文](README-CH.md) · [Customize the tree](#make-it-yours) · [Publish](#publish) · [Apache-2.0](LICENSE)

This README was written by **OpenAI CODEX**.

Turn nine photos into presents under a pixel-art Christmas tree. Open a box, hang its picture on a branch or put it back, then open all nine to light the star and reveal a final message. Tap the crescent to send a shooting star across the valley.

![A glowing Christmas tree between nine presents and a snowman holding a lantern](docs/preview.jpg)

The demo includes nine illustrated cards, an original music-box loop and a Chinese interface. It works without an account, photos or API keys. Shared ornaments with notes are optional.

## Run the demo

Use **Node.js 24** with npm. The local guestbook uses Node's built-in SQLite module.

```sh
git clone https://github.com/Shu-Feather/christmas-tree-template.git
cd christmas-tree-template
npm ci
npm run dev
```

Open the local URL printed by Vite. **挂到树上** hangs a card and **放回树下** returns it. Reading each card once unlocks the star, even if all nine go back under the tree.

**Sound on mobile** — Tap the scene if the browser blocks autoplay or the music stops after switching apps. The music button keeps the page muted until you turn sound back on or reload. On supported iPhones, the template requests [media playback](https://developer.mozilla.org/en-US/docs/Web/API/AudioSession/type) for both the built-in tune and your MP3. This can pause music in other apps.

## Make it yours

Run this once from the project folder. Running it again keeps your edits.

```sh
npm run customize
```

This copies [tree.example.json](tree.example.json) to `custom/tree.json`. Edit the copy and drop in as many photos as you like, up to nine. For example, this folder replaces the first and ninth cards and keeps seven illustrations.

```text
custom/
├── tree.json
├── 1.jpg
├── 9.webp
└── music.mp3
```

| Change | Where |
| --- | --- |
| Browser tab title | `title` in `custom/tree.json` |
| Note inside each gift | Keep nine strings in `captions`. The first goes with image 1, the second with 2, and so on. |
| Message inside the star | `starMessage` |
| Start a fresh album | Give `albumId` a new value, such as `winter-2`. This changes browser progress only. |
| Pictures | Use one image per number from 1 to 9. Supported lowercase extensions are `.jpg`, `.jpeg`, `.png` and `.webp`. |
| Background music | Add an MP3 you can share as `custom/music.mp3`. Remove it to restore the built-in tune. |

Gifts are numbered from right to left within each row, starting with 1–4 on the bottom, then 5–7, then 8–9 on top. Use resized copies of your photos to keep the page small. After adding or renaming files, restart the dev server or rebuild.

**Before sharing**, check the result in a new browser profile. Git ignores `custom/` and `dist/`. The built HTML embeds the photos, text and custom audio, so anyone who receives it can extract them. Remove unwanted photo metadata before building. A fresh Git clone or remote build uses the demo unless you supply the custom files there.

## Publish

### One page, no server

```sh
npm run build:static
```

Open `dist/index.html` offline, send that file, or upload the contents of `dist/` to a static host. This build makes no guestbook requests. Each visitor keeps their own opened and hanging cards in browser storage.

### Shared wishes with Node.js

```sh
npm run build
npm start
```

Open [localhost:3000](http://localhost:3000). Choose **挂礼物** to add a public note and one of six decorations. The server stores notes in `~/.christmas-tree-template/wishes.sqlite`. Set `TREE_TEMPLATE_DATA_DIR` to a persistent directory outside the project on a host. Set `HOST` and `PORT` if the host requires them. Restart the server after rebuilding.

### Shared wishes with Cloudflare Workers and D1

1. In your own Cloudflare account, create a new database. Use the same database name throughout.

   ```sh
   npx wrangler login
   npx wrangler d1 create my-winter-wishes --update-config=false
   ```

2. Copy [wrangler.example.jsonc](wrangler.example.jsonc) to `wrangler.jsonc`. Choose an unused Worker `name`, paste the returned ID into `database_id` and keep the binding named `DB`. The local config is ignored by Git.
3. Initialize the database, build on the machine that has your custom files, and deploy.

   ```sh
   npx wrangler d1 execute my-winter-wishes --remote --file=./schema.sql
   npm run build
   npx wrangler deploy
   ```

4. Open the URL Wrangler prints. Add a test ornament, then open a second browser to check that the note appears. See the [D1 guide](https://developers.cloudflare.com/d1/get-started/) and [Worker routing guide](https://developers.cloudflare.com/workers/static-assets/routing/worker-script/) for details.

The shared service exposes `/api/wishes` at the site root. Anyone with access can read and post notes without signing in. For a private group, restrict access to both the page and the API. Deploy only the built assets and the appropriate server.

## Change the artwork or interface

| Files | What they control |
| --- | --- |
| [album.ts](album.ts), [art.ts](art.ts), [presents.ts](presents.ts) | Album inputs, sample cards, wrapping and gift positions |
| [scenery.ts](scenery.ts), [forest.ts](forest.ts) | Branch anchors, moon, meteor paths, snowfall and wind |
| [snowman.ts](snowman.ts), [campfire.ts](campfire.ts), [music.ts](music.ts) | Snowman, fire animation, music and chimes |
| [index.html](index.html), [main.ts](main.ts), [style.css](style.css) | Dialogs, interface text, progress and layout |
| [wishes.ts](wishes.ts), [trinkets.ts](trinkets.ts), [wishes.css](wishes.css) | Guestbook and ornaments |
| [wishes-api.mjs](wishes-api.mjs), [worker.mjs](worker.mjs), [schema.sql](schema.sql) | SQLite and D1 backends |

The four scene PNGs in `design/` are AI-generated artwork. If you replace them, keep the image dimensions and sprite positions aligned with the drawing coordinates.

## License

[Apache License 2.0](LICENSE). Use photos and music you have permission to share.
