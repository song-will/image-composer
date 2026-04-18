# Image Composer UI 全面重设计实现计划

> **设计文档**: `docs/superpowers/specs/2026-04-12-image-composer-ui-design.md`

## 设计决策

| 功能 | 选择 |
|-----|------|
| 整体布局 | 画布优先 + 左侧缩略图 + 右侧悬浮面板 |
| 图片选择 | 2列网格缩略图，点击直接选中 |
| 文案编辑 | 画布直接编辑 + 双击编辑 + 拖拽移动 |
| 快捷操作 | 悬浮工具条（Figma 风格） |
| 导出 | 常用比例 + 自定义尺寸 |

---

## 阶段一：布局重构

### Task 1: 创建主布局组件

**Files:**
- Create: `src/components/Layout/MainLayout.tsx`
- Modify: `src/App.tsx`

- [ ] **Step 1: 创建 MainLayout 三栏结构**

```typescript
import { useState } from 'react';
import { ThumbnailGrid } from '../ImagePanel/ThumbnailGrid';
import { EditableCanvas } from '../Canvas/EditableCanvas';
import { FloatingToolbar } from '../Canvas/FloatingToolbar';
import type { AppState } from '../../hooks/useImageComposer';

interface MainLayoutProps {
  state: AppState;
  onImageSelect: (path: string) => void;
  onImageAdd: (paths: string[]) => void;
  onTextSelect: (id: string | null) => void;
  onTextUpdate: (id: string, params: Partial<TextLine>) => void;
  onTextAdd: () => void;
  onTextDelete: (id: string) => void;
}

export function MainLayout({ state, onImageSelect, onImageAdd, onTextSelect, onTextUpdate, onTextAdd, onTextDelete }: MainLayoutProps) {
  const [selectedTextId, setSelectedTextId] = useState<string | null>(null);

  const handleTextSelect = (id: string | null) => {
    setSelectedTextId(id);
    onTextSelect(id);
  };

  const selectedText = state.textLines.find(t => t.id === selectedTextId);

  return (
    <div className="main-layout">
      {/* 左侧缩略图栏 */}
      <div className="image-panel">
        <ThumbnailGrid
          images={state.images}
          selectedImage={state.selectedImage}
          onSelect={onImageSelect}
          onAdd={onImageAdd}
        />
      </div>

      {/* 中间画布区域 */}
      <div className="canvas-area">
        <EditableCanvas
          imagePath={state.selectedImage}
          textLines={state.textLines}
          selectedTextId={selectedTextId}
          onTextSelect={handleTextSelect}
          onTextUpdate={onTextUpdate}
          onTextAdd={onTextAdd}
          onTextDelete={onTextDelete}
        />

        {/* 悬浮工具条 - 选中文字时显示 */}
        {selectedText && (
          <FloatingToolbar
            text={selectedText}
            onChange={(params) => onTextUpdate(selectedTextId, params)}
            onDelete={() => {
              onTextDelete(selectedTextId);
              setSelectedTextId(null);
            }}
          />
        )}
      </div>

      {/* 右侧面板（可选，更多参数） */}
      <div className="right-panel">
        {/* 可选的详细参数面板 */}
      </div>
    </div>
  );
}
```

- [ ] **Step 2: 更新 App.tsx 使用新布局**

```typescript
import { MainLayout } from './components/Layout/MainLayout';
import { useImageComposer } from './hooks/useImageComposer';

function App() {
  const { state, ...actions } = useImageComposer();

  return (
    <MainLayout
      state={state}
      {...actions}
    />
  );
}
```

- [ ] **Step 3: 添加布局样式**

```css
.main-layout {
  display: flex;
  height: calc(100vh - 64px);
}

.image-panel {
  width: 140px;
  background: #1a1a2e;
  padding: 12px;
  overflow-y: auto;
}

.canvas-area {
  flex: 1;
  background: #0a0a1a;
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
}

.right-panel {
  width: 200px;
  background: #1a1a2e;
}
```

- [ ] **Step 4: 验证布局**

```bash
npm run dev:electron
```

---

## 阶段二：图片选择面板

### Task 2: 创建缩略图网格组件

**Files:**
- Create: `src/components/ImagePanel/ThumbnailGrid.tsx`
- Create: `src/components/ImagePanel/ThumbnailGrid.css`

- [ ] **Step 1: 创建 ThumbnailGrid 组件**

```typescript
import { useRef } from 'react';
import './ThumbnailGrid.css';

interface ThumbnailGridProps {
  images: string[];
  selectedImage: string;
  onSelect: (path: string) => void;
  onAdd: (paths: string[]) => void;
}

export function ThumbnailGrid({ images, selectedImage, onSelect, onAdd }: ThumbnailGridProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleClick = () => {
    inputRef.current?.click();
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    const paths = files.map(f => URL.createObjectURL(f));
    onAdd(paths);
    e.target.value = '';
  };

  return (
    <div className="thumbnail-grid">
      <div className="grid-container">
        {images.map((img, index) => (
          <div
            key={index}
            className={`thumbnail ${selectedImage === img ? 'selected' : ''}`}
            onClick={() => onSelect(img)}
          >
            <img src={img} alt={`图片 ${index + 1}`} />
          </div>
        ))}

        <div className="thumbnail add-button" onClick={handleClick}>
          <span>+</span>
        </div>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        multiple
        style={{ display: 'none' }}
        onChange={handleChange}
      />
    </div>
  );
}
```

- [ ] **Step 2: 添加样式**

```css
.thumbnail-grid {
  height: 100%;
}

.grid-container {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 6px;
}

.thumbnail {
  aspect-ratio: 1;
  border-radius: 6px;
  overflow: hidden;
  cursor: pointer;
  transition: transform 0.2s, border-color 0.2s;
  border: 2px solid transparent;
}

.thumbnail:hover {
  transform: scale(1.02);
}

.thumbnail.selected {
  border-color: #00d4ff;
}

.thumbnail img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.thumbnail.add-button {
  background: rgba(0, 212, 255, 0.1);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
  color: #00d4ff;
}

.thumbnail.add-button:hover {
  background: rgba(0, 212, 255, 0.2);
}
```

- [ ] **Step 3: 更新 useImageComposer 支持多图片**

```typescript
interface AppState {
  images: string[];
  selectedImage: string;
  textLines: TextLine[];
  selectedTextId: string | null;
}

// 扩展 hook 方法
const addImages = useCallback((paths: string[]) => {
  setState((prev) => ({
    ...prev,
    images: [...prev.images, ...paths],
    selectedImage: paths[0] || prev.selectedImage,
  }));
}, []);
```

- [ ] **Step 4: 验证**

```bash
npm run dev:electron
```

---

## 阶段三：可编辑画布

### Task 3: 创建可编辑画布组件

**Files:**
- Create: `src/components/Canvas/EditableCanvas.tsx`
- Create: `src/components/Canvas/DraggableText.tsx`

- [ ] **Step 1: 创建 EditableCanvas 组件**

```typescript
import { useRef, useEffect, useState } from 'react';
import { DraggableText } from './DraggableText';
import type { TextLine } from '../../hooks/useImageComposer';
import './EditableCanvas.css';

interface EditableCanvasProps {
  imagePath: string;
  textLines: TextLine[];
  selectedTextId: string | null;
  onTextSelect: (id: string | null) => void;
  onTextUpdate: (id: string, params: Partial<TextLine>) => void;
  onTextAdd: () => void;
  onTextDelete: (id: string) => void;
}

export function EditableCanvas({
  imagePath,
  textLines,
  selectedTextId,
  onTextSelect,
  onTextUpdate,
  onTextAdd,
  onTextDelete,
}: EditableCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [imageLoaded, setImageLoaded] = useState(false);

  const handleCanvasClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget || (e.target as HTMLElement).classList.contains('canvas-background')) {
      onTextSelect(null);
    }
  };

  return (
    <div
      ref={containerRef}
      className="editable-canvas"
      onClick={handleCanvasClick}
    >
      {/* 背景图 */}
      {imagePath && (
        <img
          src={imagePath}
          className="canvas-background"
          onLoad={() => setImageLoaded(true)}
          alt="背景"
        />
      )}

      {/* 文字图层 */}
      {textLines.map((text) => (
        <DraggableText
          key={text.id}
          text={text}
          isSelected={selectedTextId === text.id}
          onSelect={() => onTextSelect(text.id)}
          onUpdate={(params) => onTextUpdate(text.id, params)}
          onDelete={() => onTextDelete(text.id)}
        />
      ))}

      {/* 添加文案按钮 */}
      <button className="add-text-button" onClick={onTextAdd}>
        + 添加文案
      </button>
    </div>
  );
}
```

- [ ] **Step 2: 添加画布样式**

```css
.editable-canvas {
  position: relative;
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}

.canvas-background {
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
}

.add-text-button {
  position: absolute;
  bottom: 20px;
  left: 50%;
  transform: translateX(-50%);
  background: #00d4ff;
  border: none;
  padding: 8px 20px;
  border-radius: 20px;
  color: #000;
  font-weight: 500;
  cursor: pointer;
  transition: transform 0.2s;
}

.add-text-button:hover {
  transform: translateX(-50%) scale(1.05);
}
```

### Task 4: 创建可拖拽文字组件

**Files:**
- Create: `src/components/Canvas/DraggableText.tsx`

- [ ] **Step 1: 创建 DraggableText 组件**

```typescript
import { useState, useRef, useEffect } from 'react';
import type { TextLine } from '../../hooks/useImageComposer';
import './DraggableText.css';

interface DraggableTextProps {
  text: TextLine;
  isSelected: boolean;
  onSelect: () => void;
  onUpdate: (params: Partial<TextLine>) => void;
  onDelete: () => void;
}

export function DraggableText({ text, isSelected, onSelect, onUpdate, onDelete }: DraggableTextProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [position, setPosition] = useState({ x: text.x, y: text.y });
  const dragRef = useRef<{ startX: number; startY: number; origX: number; origY: number }>({});

  useEffect(() => {
    setPosition({ x: text.x, y: text.y });
  }, [text.x, text.y]);

  const handleMouseDown = (e: React.MouseEvent) => {
    if (isEditing) return;
    e.preventDefault();
    setIsDragging(true);
    dragRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      origX: position.x,
      origY: position.y,
    };
    onSelect();
  };

  useEffect(() => {
    if (!isDragging) return;

    const handleMouseMove = (e: MouseEvent) => {
      const dx = e.clientX - dragRef.current.startX;
      const dy = e.clientY - dragRef.current.startY;
      setPosition({
        x: dragRef.current.origX + dx,
        y: dragRef.current.origY + dy,
      });
    };

    const handleMouseUp = () => {
      setIsDragging(false);
      onUpdate({ x: position.x, y: position.y });
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging, position, onUpdate]);

  const handleDoubleClick = () => {
    setIsEditing(true);
  };

  const handleBlur = (e: React.FocusEvent) => {
    setIsEditing(false);
    onUpdate({ content: e.currentTarget.textContent || '' });
  };

  const textStyle: React.CSSProperties = {
    position: 'absolute',
    left: position.x,
    top: position.y,
    transform: `rotate(${text.rotation}deg)`,
    fontSize: text.fontSize,
    fontFamily: text.fontFamily,
    color: text.color,
    textShadow: text.shadowBlur > 0
      ? `${text.shadowColor} ${text.shadowOffsetX}px ${text.shadowOffsetY}px ${text.shadowBlur}px`
      : undefined,
    WebkitTextStroke: text.strokeWidth > 0
      ? `${text.strokeWidth}px ${text.strokeColor}`
      : undefined,
    cursor: isDragging ? 'grabbing' : 'grab',
    userSelect: 'none',
  };

  return (
    <div
      className={`draggable-text ${isSelected ? 'selected' : ''}`}
      style={textStyle}
      onMouseDown={handleMouseDown}
      onDoubleClick={handleDoubleClick}
    >
      {isEditing ? (
        <span
          contentEditable
          suppressContentEditableWarning
          onBlur={handleBlur}
          autoFocus
        >
          {text.content}
        </span>
      ) : (
        text.content
      )}
    </div>
  );
}
```

- [ ] **Step 2: 添加文字样式**

```css
.draggable-text {
  padding: 4px 8px;
  white-space: nowrap;
}

.draggable-text.selected {
  outline: 2px dashed #00d4ff;
  outline-offset: 4px;
}
```

- [ ] **Step 3: 更新 useImageComposer 支持新状态**

```typescript
interface TextLine {
  id: string;
  content: string;
  x: number;
  y: number;
  fontSize: number;
  fontFamily: string;
  color: string;
  strokeColor: string;
  strokeWidth: number;
  shadowColor: string;
  shadowBlur: number;
  shadowOffsetX: number;
  shadowOffsetY: number;
  rotation: number;
}

// 方法
const addTextLine = useCallback(() => {
  setState((prev) => ({
    ...prev,
    textLines: [...prev.textLines, {
      id: Date.now().toString(),
      content: '双击编辑',
      x: 200,
      y: 200,
      fontSize: 48,
      fontFamily: 'Source Han Sans SC',
      color: '#ffffff',
      strokeColor: '#000000',
      strokeWidth: 2,
      shadowColor: '#000000',
      shadowBlur: 0,
      shadowOffsetX: 0,
      shadowOffsetY: 0,
      rotation: 0,
    }],
  }));
}, []);
```

- [ ] **Step 4: 验证**

```bash
npm run dev:electron
```

---

## 阶段四：悬浮工具条

### Task 5: 创建悬浮工具条组件

**Files:**
- Create: `src/components/Canvas/FloatingToolbar.tsx`

- [ ] **Step 1: 创建 FloatingToolbar 组件**

```typescript
import { useState } from 'react';
import { ColorPicker, Slider, InputNumber } from 'antd';
import type { TextLine } from '../../hooks/useImageComposer';
import './FloatingToolbar.css';

interface FloatingToolbarProps {
  text: TextLine;
  onChange: (params: Partial<TextLine>) => void;
  onDelete: () => void;
}

export function FloatingToolbar({ text, onChange, onDelete }: FloatingToolbarProps) {
  return (
    <div className="floating-toolbar">
      {/* 字号 */}
      <div className="tool-group">
        <span className="tool-label">A+</span>
        <Slider
          min={10}
          max={120}
          value={text.fontSize}
          onChange={(val) => onChange({ fontSize: val })}
          className="tool-slider"
        />
        <InputNumber
          min={10}
          max={120}
          value={text.fontSize}
          onChange={(val) => val && onChange({ fontSize: val })}
          className="tool-input"
        />
      </div>

      {/* 颜色 */}
      <div className="tool-group">
        <ColorPicker
          value={text.color}
          onChange={(color) => onChange({ color: color.toHexString() })}
        />
      </div>

      {/* 描边 */}
      <div className="tool-group">
        <span className="tool-label">描边</span>
        <ColorPicker
          value={text.strokeColor}
          onChange={(color) => onChange({ strokeColor: color.toHexString() })}
        />
        <Slider
          min={0}
          max={10}
          value={text.strokeWidth}
          onChange={(val) => onChange({ strokeWidth: val })}
          className="tool-slider small"
        />
      </div>

      {/* 阴影 */}
      <div className="tool-group">
        <span className="tool-label">阴影</span>
        <ColorPicker
          value={text.shadowColor}
          onChange={(color) => onChange({ shadowColor: color.toHexString() })}
        />
        <Slider
          min={0}
          max={20}
          value={text.shadowBlur}
          onChange={(val) => onChange({ shadowBlur: val })}
          className="tool-slider small"
        />
      </div>

      {/* 旋转 */}
      <div className="tool-group">
        <span className="tool-label">旋转</span>
        <InputNumber
          min={-180}
          max={180}
          value={text.rotation}
          onChange={(val) => val !== null && onChange({ rotation: val })}
          className="tool-input"
        />
        <span className="tool-unit">°</span>
      </div>

      {/* 删除 */}
      <button className="tool-delete" onClick={onDelete}>
        ×
      </button>
    </div>
  );
}
```

- [ ] **Step 2: 添加工具条样式**

```css
.floating-toolbar {
  position: absolute;
  bottom: 80px;
  left: 50%;
  transform: translateX(-50%);
  background: #1a1a2e;
  border: 1px solid rgba(0, 212, 255, 0.3);
  border-radius: 12px;
  padding: 8px 16px;
  display: flex;
  gap: 16px;
  align-items: center;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.5);
}

.tool-group {
  display: flex;
  align-items: center;
  gap: 8px;
}

.tool-label {
  font-size: 12px;
  color: #999;
}

.tool-slider {
  width: 80px;
}

.tool-slider.small {
  width: 50px;
}

.tool-input {
  width: 50px;
}

.tool-delete {
  background: transparent;
  border: none;
  color: #ff4d4f;
  font-size: 20px;
  cursor: pointer;
  padding: 0 8px;
}
```

- [ ] **Step 3: 验证**

```bash
npm run dev:electron
```

---

## 阶段五：导出功能

### Task 6: 创建导出弹窗

**Files:**
- Create: `src/components/Export/ExportModal.tsx`

- [ ] **Step 1: 创建 ExportModal 组件**

```typescript
import { useState } from 'react';
import { Modal, Button, InputNumber, message } from 'antd';

interface ExportModalProps {
  open: boolean;
  onClose: () => void;
  onExport: (width: number, height: number) => void;
}

const presets = [
  { label: '1:1', ratio: 1 },
  { label: '9:16', ratio: 9/16 },
  { label: '4:3', ratio: 4/3 },
  { label: '16:9', ratio: 16/9 },
];

export function ExportModal({ open, onClose, onExport }: ExportModalProps) {
  const [width, setWidth] = useState(1920);
  const [height, setHeight] = useState(1080);
  const [selectedPreset, setSelectedPreset] = useState<string | null>(null);

  const handlePresetClick = (preset: typeof presets[0]) => {
    setSelectedPreset(preset.label);
    // 按宽度 1920 等比例计算
    if (preset.ratio >= 1) {
      setWidth(1920);
      setHeight(Math.round(1920 / preset.ratio));
    } else {
      setHeight(1080);
      setWidth(Math.round(1080 * preset.ratio));
    }
  };

  const handleExport = () => {
    onExport(width, height);
    message.success('导出成功！');
    onClose();
  };

  return (
    <Modal
      title="导出图片"
      open={open}
      onCancel={onClose}
      footer={[
        <Button key="cancel" onClick={onClose}>取消</Button>,
        <Button key="export" type="primary" onClick={handleExport}>导出</Button>,
      ]}
    >
      <div className="export-presets">
        {presets.map((preset) => (
          <Button
            key={preset.label}
            type={selectedPreset === preset.label ? 'primary' : 'default'}
            onClick={() => handlePresetClick(preset)}
          >
            {preset.label}
          </Button>
        ))}
      </div>

      <div className="export-custom">
        <span>自定义尺寸：</span>
        <InputNumber
          value={width}
          onChange={(val) => {
            setWidth(val || 1920);
            setSelectedPreset(null);
          }}
          min={100}
          max={4096}
        />
        <span> × </span>
        <InputNumber
          value={height}
          onChange={(val) => {
            setHeight(val || 1080);
            setSelectedPreset(null);
          }}
          min={100}
          max={4096}
        />
        <span> px</span>
      </div>
    </Modal>
  );
}
```

- [ ] **Step 2: 集成到主布局**

在 MainLayout 或 App 中添加入口按钮，调用导出功能。

- [ ] **Step 3: 实现导出逻辑**

```typescript
const handleExport = (width: number, height: number) => {
  // 创建临时 Canvas
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  if (!ctx) return;

  // 绘制背景
  const img = new Image();
  img.onload = () => {
    ctx.drawImage(img, 0, 0, width, height);

    // 绘制文字
    textLines.forEach(text => {
      ctx.font = `${text.fontSize}px ${text.fontFamily}`;
      ctx.fillStyle = text.color;
      ctx.strokeStyle = text.strokeColor;
      ctx.lineWidth = text.strokeWidth;

      // 应用变换
      ctx.save();
      ctx.translate(text.x, text.y);
      ctx.rotate((text.rotation * Math.PI) / 180);

      if (text.strokeWidth > 0) {
        ctx.strokeText(text.content, 0, 0);
      }
      ctx.fillText(text.content, 0, 0);
      ctx.restore();
    });

    // 导出
    const dataUrl = canvas.toDataURL('image/png');
    // 通过 Electron 保存
  };
  img.src = selectedImage;
};
```

- [ ] **Step 4: 验证**

```bash
npm run dev:electron
```

---

## 阶段六：样式优化与测试

### Task 7: 样式优化与验证

- [ ] **Step 1: 检查科技感主题一致性**
- [ ] **Step 2: 测试所有交互**
- [ ] **Step 3: 构建验证**

```bash
npm run build
npm run dev:electron
```

---

## 计划完成

**执行方式选择：**
1. **Subagent-Driven (推荐)** - 每个任务由子代理执行，任务间审查，快速迭代
2. **Inline Execution** - 在当前会话中使用 executing-plans 执行，带检查点

请选择执行方式开始实现。