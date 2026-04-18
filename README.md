# Image Composer

图片文案合成工具 - 上传图片，添加文字，导出合成结果。

## 功能

- 上传本地图片
- 添加多行文字文案
- 调整字体、大小、颜色、位置等参数
- 导出合成后的图片

## 技术栈

- React 19 + TypeScript
- Vite 8
- Ant Design 6

## 项目结构

```
image-composer/
├── src/                    # React 源代码
│   ├── components/         # UI 组件
│   │   ├── ControlPanel/  # 控制面板
│   │   └── PreviewPanel/  # 预览面板
│   ├── hooks/             # React Hooks
│   ├── utils/             # 工具函数
│   ├── App.tsx           # 应用入口
│   └── main.tsx          # React 入口
├── public/                # 静态资源
├── dist/                  # 构建输出
├── docs/                  # 文档
├── vercel.json           # Vercel 配置
├── vite.config.ts        # Vite 配置
├── tsconfig.json         # TypeScript 配置
└── package.json         # 项目依赖
```

## 本地开发

```bash
# 安装依赖
npm install

# 启动开发服务器
npm run dev

# 构建生产版本
npm run build

# 预览构建结果
npm run preview
```

## Vercel 部署

### 方式一: CLI 部署

```bash
# 安装 Vercel CLI
npm i -g vercel

# 部署
vercel
```

### 方式二: Git 集成

1. 将代码推送到 GitHub
2. 访问 [Vercel Dashboard](https://vercel.com/dashboard)
3. 点击 "Import Project"
4. 选择仓库，Vercel 会自动检测 Vite 项目

构建命令: `npm run build`
输出目录: `dist`

## 使用说明

1. **上传图片**: 点击上传区域或拖拽图片到上传区域
2. **添加文字**: 在左侧面板点击"添加文字"按钮
3. **调整样式**: 选中文字行，调整字体、大小、颜色、位置
4. **导出**: 点击右上角"导出图片"按钮下载合成结果

## 本地使用

```bash
# 构建后使用任意静态服务器
npx serve dist
# 或
npm run preview
```

## 浏览器支持

- Chrome / Edge (最新版本)
- Firefox (最新版本)
- Safari (最新版本)