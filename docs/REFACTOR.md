# Image Composer 重构方案

## 现状分析

### 当前项目架构
- **前端框架**: React 19 + TypeScript + Vite 8
- **UI库**: Ant Design 6
- **桌面方案**: Electron 41
- **构建**: electron-builder

### 当前目录结构
```
image-composer/
├── electron/          # Electron 主进程代码
│   └── main.cjs     # Electron 入口 (处理文件对话框)
├── src/
│   ├── components/  # React 组件
│   ├── hooks/     # 自定义 hooks
│   └── utils/     # 工具函数
├── dist/           # Vite 构建输出
├── release/       # Electron 构建输出
└── package.json
```

### Electron 关键依赖
1. **保存图片** - 使用系统文件对话框 (`dialog.showSaveDialog`)
2. **打开图片** - 使用系统文件对话框 (`dialog.showOpenDialog`)

---

## 重构目标

| 需求 | 方案 |
|-----|------|
| Web 端 | 纯 React SPA + Vercel 部署 |
| 本地使用 | PWA 支持离线 + 本地文件系统访问 |
| 图片保存 | `<a download>` + Blob 下载 |
| 图片选择 | `<input type="file">` 或 File System Access API |

---

## 重构步骤

### 步骤 1: 移除 Electron 相关依赖

修改 `package.json`:

```json
{
  "name": "image-composer",
  "scripts": {
    "dev": "vite",
    "build": "tsc -b && vite build",
    "lint": "eslint .",
    "preview": "vite preview"
  },
  "dependencies": {
    "antd": "^6.3.5",
    "react": "^19.2.4",
    "react-dom": "^19.2.4"
  },
  "devDependencies": {
    "@eslint/js": "^9.39.4",
    "@types/node": "^24.12.2",
    "@types/react": "^19.2.14",
    "@types/react-dom": "^19.2.3",
    "@vitejs/plugin-react": "^6.0.1",
    "eslint": "^9.39.4",
    "eslint-plugin-react-hooks": "^7.0.1",
    "eslint-plugin-react-refresh": "^0.5.2",
    "globals": "^17.4.0",
    "typescript": "~6.0.2",
    "typescript-eslint": "^8.58.0",
    "vite": "^8.0.4"
  }
}
```

需要移除:
- `electron`
- `electron-builder`
- `concurrently`
- `cross-env`
- `wait-on`

### 步骤 2: 修改 vite.config.ts

配置 Vercel 兼容:
```ts
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  base: '/',  // Vercel 默认路径
})
```

### 步骤 3: 实现图片下载 (替代 Electron IPC)

在 `CanvasPreview.tsx` 中:
```tsx
const handleDownload = () => {
  const canvas = canvasRef.current;
  if (!canvas) return;

  canvas.toBlob((blob) => {
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `image-composed-${Date.now()}.jpg`;
    a.click();
    URL.revokeObjectURL(url);
  }, 'image/jpeg', 0.95);
};
```

### 步骤 4: 实现图片选择 (替代 Electron IPC)

方式 1 - 基础方案 (`<input type="file">`):
```tsx
<input
  type="file"
  accept="image/*"
  onChange={(e) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setImagePath(url);
    }
  }}
/>
```

方式 2 - 高级方案 (File System Access API):
```tsx
const openFile = async () => {
  try {
    const [fileHandle] = await window.showOpenFilePicker({
      types: [{
        description: 'Images',
        accept: {'image/*': ['.jpg', '.jpeg', '.png', '.gif', '.webp']}
      }],
    });
    const file = await fileHandle.getFile();
    const url = URL.createObjectURL(file);
    setImagePath(url);
  } catch (err) {
    // 用户取消
  }
};
```

### 步骤 5: 添加 PWA 支持

安装:
```bash
npm install vite-plugin-pwa -D
```

配置 `vite.config.ts`:
```ts
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.ico', 'robots.txt'],
      manifest: {
        name: 'Image Composer',
        short_name: 'ImageComposer',
        description: '图片文案合成工具',
        theme_color: '#0a0a1a',
        icons: [
          {
            src: 'pwa-192x192.png',
            sizes: '192x192',
            type: 'image/png'
          },
          {
            src: 'pwa-512x512.png',
            sizes: '512x512',
            type: 'image/png'
          }
        ]
      }
    })
  ],
})
```

### 步骤 6: Vercel 配置文件

创建 `vercel.json`:
```json
{
  "rewrites": [
    { "source": "/(.*)", "destination": "/" }
  ]
}
```

或使用 `vercel.toml`:
```toml
[project]
framework = "vite"

[build]
command = "npm run build"
outputDir = "dist"
```

### 步骤 7: 更新 README.md

---

## 部署指南

### Vercel 部署

```bash
# 1. 安装 Vercel CLI (可选)
npm i -g vercel

# 2. 进入项目目录
cd image-composer

# 3. 部署
vercel

# 或通过 GitHub 集成
# Push 到 GitHub → Vercel Dashboard → Import Project
```

### 本地使用

```bash
# 开发模式
npm run dev

# 构建生产版本
npm run build

# 预览构建结果
npm run preview

# 使用 serve 分享本地服务
npx serve dist
```

---

## 功能对比

| 功能 | Electron 版 | Web 版 |
|-----|-----------|-------|
| 选择图片 | 系统对话框 | input / File System Access API |
| 保存图片 | 系统对话框 | Blob 下载 |
| 离线使用 | ✅ | ✅ (PWA) |
| Vercel 部署 | ❌ | ✅ |
| 桌面快捷方式 | ❌ | ✅ (PWA) |
| 启动速度 | 快 | 依赖网络首次加载 |

---

## 完整修改清单

### 需要删除的文件/目录
- `electron/` 整个目录
- `electron-builder` 依赖
- `concurrently` 依赖
- `cross-env` 依赖
- `wait-on` 依赖
- `package.json` 中的 `main` 字段
- `package.json` 中的 `build` 配置

### 需要修改的文件
- `package.json` - 移除 Electron 相关配置和依赖
- `vite.config.ts` - 添加 PWA 支持
- `src/components/ControlPanel/ImageUploader.tsx` - 替换文件选择逻辑
- `src/components/PreviewPanel/CanvasPreview.tsx` - 替换图片保存逻辑

### 需要创建的文件
- `vercel.json` 或 `vercel.toml` - Vercel 配置
- Service Worker (由 vite-plugin-pwa 自动生成)

---

## 部署后 URL 示例

- Vercel: `https://your-project.vercel.app`
- 本地: `http://localhost:5173`

---

## 预计改动量

| 文件 | 改动类型 |
|-----|--------|
| package.json | 修改 (移除 4 个依赖) |
| vite.config.ts | 修改 (添加 PWA) |
| ImageUploader.tsx | 修改 (替换文件选择) |
| CanvasPreview.tsx | 修改 (替换保存方式) |
| vercel.json | 新建 |
| electron/ | 删除 |