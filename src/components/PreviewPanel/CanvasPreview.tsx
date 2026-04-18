import { useRef, useEffect, useState, forwardRef, useImperativeHandle } from 'react';
import { composeImage, exportCanvasAsDataUrl, loadImage } from '../../utils/imageComposer';
import type { TextLineParams, GlobalParams } from '../../hooks/useImageComposer';
import './CanvasPreview.css';

export interface PreviewPanelProps {
  imagePath: string;
  textLines: TextLineParams[];
  globalParams: GlobalParams;
}

export const CanvasPreview = forwardRef<{ export: () => void }, PreviewPanelProps>(
  ({ imagePath, textLines, globalParams }, ref) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [previewUrl, setPreviewUrl] = useState<string>('');

    // Export function accessible from parent
    const exportImage = () => {
      if (!canvasRef.current || !imagePath) return;
      try {
        const dataUrl = exportCanvasAsDataUrl(canvasRef.current, 'image/jpeg', 0.95);
        const link = document.createElement('a');
        link.download = `image-composed-${Date.now()}.jpg`;
        link.href = dataUrl;
        link.click();
      } catch (err) {
        console.error('Failed to export:', err);
      }
    };

    useImperativeHandle(ref, () => ({ export: exportImage }));

    // Show image immediately when imagePath changes - even without text
    useEffect(() => {
      const updatePreview = async () => {
        if (!canvasRef.current || !imagePath) {
          setPreviewUrl('');
          return;
        }

        try {
          // Load image first and draw directly to canvas
          const img = await loadImage(imagePath);
          const ctx = canvasRef.current.getContext('2d');
          if (!ctx) return;

          canvasRef.current.width = img.width;
          canvasRef.current.height = img.height;
          ctx.drawImage(img, 0, 0);

          // If there are text lines with content, compose them
          const validLines = textLines.filter(line => line.content.trim());
          if (validLines.length > 0) {
            await composeImage(canvasRef.current, {
              imagePath,
              textLines,
              globalParams,
            });
          }

          setPreviewUrl(exportCanvasAsDataUrl(canvasRef.current));
        } catch (err) {
          console.error('Failed to update preview:', err);
        }
      };

      updatePreview();
    }, [imagePath]);

    // Update text separately when text params change
    useEffect(() => {
      const updateText = async () => {
        if (!canvasRef.current || !imagePath) return;

        try {
          await composeImage(canvasRef.current, {
            imagePath,
            textLines,
            globalParams,
          });
          setPreviewUrl(exportCanvasAsDataUrl(canvasRef.current));
        } catch (err) {
          console.error('Failed to compose text:', err);
        }
      };

      updateText();
    }, [textLines, globalParams]);

    return (
      <div className="preview-panel">
        <div className="preview-container">
          {imagePath ? (
            <img src={previewUrl} alt="Preview" className="preview-image" />
          ) : (
            <div className="preview-placeholder">
              <span>上传图片开始创作</span>
            </div>
          )}
        </div>
        <canvas ref={canvasRef} style={{ display: 'none' }} />
      </div>
    );
  }
);