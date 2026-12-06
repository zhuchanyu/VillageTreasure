# 小镇寻宝记

一款由 Three.js、JavaScript 和 Vite 构建的第三人称浏览器小游戏。在泉畔村中操控戴绿帽的小狐狸，走近 10 枚金色金币，完成后可查看用时并重新挑战。

## 本地运行

在 Windows 上，安装 Node.js 后双击项目根目录的 **本地试玩.cmd**。它会在首次启动时安装依赖，启动 Vite 并打开浏览器。试玩期间保留终端窗口，修改代码后浏览器会自动更新；结束时在终端按 Ctrl+C。

使用 Node.js 22.12 或更高版本，在本目录运行以下命令。

```sh
npm ci
npm run dev
```

打开终端显示的地址。通常为 `http://localhost:5173/`。同一 Wi-Fi 下用手机访问时，可运行 `npm run dev -- --host 0.0.0.0`，在手机打开终端的 Network 地址。手机与电脑需要能在局域网互访。

## 操作

- 使用 WASD 或方向键移动，手机拖动左下摇杆。接近金币即可拾取。
- 在场景上按住鼠标左键拖动，可以绕小狐狸旋转并改变俯视角，滚轮可拉近或拉远。手机在摇杆以外的场景上单指拖动、双指捏合。移动方向随镜头转动。
- 点击右下角「全村总览」或按 M 即可从高处看全村，金色星标显示剩余金币，红色「你」标出小狐狸。再次点击或按 M 返回上次的跟随视角。两种视角下都可以继续寻宝。
- 点击右上角音符，开启循环播放的村庄圆舞曲和拾取、胜利音效。再点一次静音。暂停游戏时音乐也会暂停。
- 点击右上角暂停按钮或按 Esc 可暂停、继续或重开。切换标签页会暂停计时。
- 每局从与出生点连通的可行走区域随机放置 10 枚金币。收齐后点击「再玩一次」会重新计时并更换位置；暂停后继续会保留本局进度。

## 构建和部署

```sh
npm run build
npm run preview
```

预览命令会显示本地地址。构建生成的 `dist/` 包含网页、JavaScript、样式、模型和地图数据。运行环境需要支持 WebGL 2 的浏览器，以及提供这些文件的静态网页托管。相对资源路径支持部署在域名根目录或仓库子路径。

**GitHub Pages**  
把本目录的内容作为 GitHub 仓库根目录提交。打开 **Settings → Pages**，将 Source 设为 **GitHub Actions**。进入 **Actions → Publish Village Treasure → Run workflow**，选择分支并运行。工作流安装依赖、构建游戏并上传 `dist/`，部署完成后会提供访问链接。详见 [Vite 静态部署指南](https://vite.dev/guide/static-deploy.html#github-pages)。

**Vercel**  
导入项目仓库，Root Directory 选择包含本文件和 `package.json` 的目录。选择 **Vite**，构建命令用 `npm run build`，输出目录用 `dist`。点击 **Deploy** 后即可分享生成的网址。详见 [Vercel 的 Vite 指南](https://vercel.com/docs/frameworks/frontend/vite)。

## 场景与资源

- `public/assets/village.glb` 由 Blender MCP 从当前泉畔村工程导出，保留原有村庄网格、材质和烘焙的场景动画。游戏使用自身的跟随相机和灯光。
- `public/assets/map.json` 记录实际草地外轮廓、旋转后的房屋地基、树干、栅栏、喷泉及路牌。水平坐标使用 glTF 的 X/Z 平面，对应 Blender 的 X/−Y。模型按原始单位导入，未整体缩放。
- 在 Blender 中打开 **`source/blender/Village.blend`** 可查看和编辑村庄及其动画。早期静态与动画工程保存在同目录的 `archive/`。
- 打开 **`source/blender/Fox.blend`** 可查看小狐狸，帽子、尾巴、四肢等部件可单独编辑。编辑后从 Blender 选择「文件 → 导出 → glTF 2.0」，格式选 **glTF Binary (.glb)**，导出到 `public/assets/fox.glb` 后刷新游戏。保留 Body、Tail、LegL、LegR、ArmL、ArmR 的名称和枢轴，以便游戏驱动步态。
- `src/game.js` 管理随机金币、移动、碰撞、拾取和计时。`src/world.js` 加载村庄与玩家 GLB、播放动画并控制相机。`src/actors.js` 驱动狐狸步态并绘制金币。
- `public/assets/village-waltz.wav` 是随游戏分发的原创循环配乐。修改编曲后可用 `node source/music/compose.mjs` 重新生成。游玩时无需 Blender、MCP、API 密钥或独立后端。

