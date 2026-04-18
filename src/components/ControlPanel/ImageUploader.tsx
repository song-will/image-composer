import { useState, useCallback } from 'react';
import { Upload, message, Button } from 'antd';
import type { UploadProps } from 'antd';
import { InboxOutlined, DeleteOutlined } from '@ant-design/icons';
import './ImageUploader.css';

const { Dragger } = Upload;

export interface ImageUploaderProps {
  onImageSelected: (imagePath: string) => void;
}

export function ImageUploader({ onImageSelected }: ImageUploaderProps) {
  const [imageUrl, setImageUrl] = useState<string>('');

  const handleRemove = () => {
    setImageUrl('');
    onImageSelected('');
  };

  const handleChange: UploadProps['onChange'] = useCallback((info) => {
    const { status } = info.file;
    if (status === 'done') {
      const url = URL.createObjectURL(info.file.originFileObj as File);
      setImageUrl(url);
      onImageSelected(url);
      message.success(`${info.file.name} 上传成功`);
    } else if (status === 'error') {
      message.error(`${info.file.name} 上传失败`);
    }
  }, [onImageSelected]);

  const beforeUpload = useCallback((file: File) => {
    const isImage = file.type.startsWith('image/');
    if (!isImage) {
      message.error('只能上传图片文件');
      return false;
    }

    const url = URL.createObjectURL(file);
    setImageUrl(url);
    onImageSelected(url);

    return false;
  }, [onImageSelected]);

  return (
    <div className="image-uploader">
      <Dragger
        name="file"
        beforeUpload={beforeUpload}
        onChange={handleChange}
        showUploadList={false}
        accept="image/*"
        className="upload-dragger"
      >
        {imageUrl ? (
          <div className="upload-preview">
            <img src={imageUrl} alt="Preview" />
          </div>
        ) : (
          <p className="ant-upload-drag-icon">
            <InboxOutlined style={{ fontSize: 40, color: '#00d4ff' }} />
          </p>
        )}
        <p className="ant-upload-text">点击或拖拽图片到这里</p>
        <p className="ant-upload-hint">支持 JPG, PNG 格式</p>
      </Dragger>

      {imageUrl && (
        <Button
          type="text"
          danger
          icon={<DeleteOutlined />}
          onClick={handleRemove}
          className="remove-btn"
        >
          删除图片
        </Button>
      )}
    </div>
  );
}