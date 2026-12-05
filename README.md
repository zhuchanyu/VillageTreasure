# 小镇寻宝记

一款由 Three.js、JavaScript 和 Vite 构建的第三人称浏览器小游戏。在泉畔村中操控戴绿帽的小狐狸，走近 10 枚金色金币，完成后可查看用时并重新挑战。

## 本地运行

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
- 点击右上角暂停按钮或按 Esc 可暂停、继续或重开。切换标签页会暂停计时。音符按钮控制拾取提示音。
- 收集完 10 枚金币后显示本轮用时，点击「再玩一次」重新计时。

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
- `source/Springwell-before-game.blend` 是本机导出前的完整工程备份，位于网页资源目录之外，且已由 Git 忽略。
- `src/game.js` 管理移动、碰撞、拾取和计时。`src/world.js` 加载 GLB、播放动画并控制相机。`src/actors.js` 以几何体构建小狐狸和金币。`src/main.js` 连接输入、地图和界面。
- 游戏的模型、脚本和样式全部随构建分发。音效由浏览器合成，游玩时无需 Blender、MCP、API 密钥或独立后端。

