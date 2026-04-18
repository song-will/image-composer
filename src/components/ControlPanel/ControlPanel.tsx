import { Card, Divider } from 'antd';
import { ImageUploader } from './ImageUploader';
import { TextLineEditor } from './TextLineEditor';
import { GlobalParamsPanel } from './GlobalParams';
import type { TextLineParams, GlobalParams } from '../../hooks/useImageComposer';

interface ControlPanelProps {
  state: {
    imagePath: string;
    textLines: TextLineParams[];
    globalParams: GlobalParams;
  };
  onImageChange: (path: string) => void;
  onTextLinesChange: (lines: TextLineParams[]) => void;
  onGlobalParamsChange: (params: GlobalParams) => void;
}

const cardStyle = {
  background: 'transparent',
  border: '1px solid rgba(0, 212, 255, 0.2)',
  borderRadius: 8,
};

const titleStyle = {
  color: '#00d4ff',
  fontWeight: 500,
};

export function ControlPanel({ state, onImageChange, onTextLinesChange, onGlobalParamsChange }: ControlPanelProps) {
  return (
    <div className="control-panel" style={{ padding: 16 }}>
      <Card title="图片" size="small" style={cardStyle} headStyle={titleStyle}>
        <ImageUploader onImageSelected={onImageChange} />
      </Card>

      <Divider style={{ margin: '12px 0', borderColor: 'rgba(0, 212, 255, 0.2)' }} />

      <Card title="文案设置" size="small" style={cardStyle} headStyle={titleStyle}>
        <TextLineEditor
          textLines={state.textLines}
          onTextLinesChange={onTextLinesChange}
        />
      </Card>

      <Divider style={{ margin: '12px 0', borderColor: 'rgba(0, 212, 255, 0.2)' }} />

      <Card title="位置与字体" size="small" style={cardStyle} headStyle={titleStyle}>
        <GlobalParamsPanel
          params={state.globalParams}
          onParamsChange={onGlobalParamsChange}
        />
      </Card>
    </div>
  );
}