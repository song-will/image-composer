import { Form, Input, InputNumber, Button, Space, Collapse, ColorPicker } from 'antd';
import type { TextLineParams } from '../../hooks/useImageComposer';
import './TextLineEditor.css';

const { Panel } = Collapse;

interface TextLineEditorProps {
  textLines: TextLineParams[];
  onTextLinesChange: (lines: TextLineParams[]) => void;
}

export function TextLineEditor({ textLines, onTextLinesChange }: TextLineEditorProps) {
  const updateLine = (index: number, key: keyof TextLineParams, value: unknown) => {
    const newLines = [...textLines];
    newLines[index] = { ...newLines[index], [key]: value };
    onTextLinesChange(newLines);
  };

  const addLine = () => {
    onTextLinesChange([...textLines, {
      content: '',
      fontSize: 48,
      textColor: '#FFFFFF',
      strokeColor: '#000000',
      strokeWidth: 2,
      rotation: 0,
      lineMargin: 10,
      shadowColor: '#000000',
      shadowBlur: 0,
      shadowOffsetX: 0,
      shadowOffsetY: 0,
    }]);
  };

  const removeLine = (index: number) => {
    onTextLinesChange(textLines.filter((_, i) => i !== index));
  };

  return (
    <div className="text-line-editor">
      <Collapse defaultActiveKey={['0']} ghost>
        {textLines.map((line, index) => (
          <Panel
            header={<span className="panel-header">第 {index + 1} 行</span>}
            key={String(index)}
            extra={
              textLines.length > 1 && (
                <Button
                  type="text"
                  danger
                  size="small"
                  onClick={(e) => {
                    e.stopPropagation();
                    removeLine(index);
                  }}
                >
                  删除
                </Button>
              )
            }
          >
            <Form layout="vertical" size="small">
              <Form.Item label="文字内容">
                <Input
                  placeholder="输入文案"
                  value={line.content}
                  onChange={(e) => updateLine(index, 'content', e.target.value)}
                />
              </Form.Item>

              <Space wrap className="form-row">
                <Form.Item label="字号">
                  <InputNumber
                    min={10}
                    max={200}
                    value={line.fontSize}
                    onChange={(val) => updateLine(index, 'fontSize', val || 48)}
                    style={{ width: 60 }}
                  />
                </Form.Item>

                <Form.Item label="颜色">
                  <ColorPicker
                    value={line.textColor}
                    onChange={(color) => updateLine(index, 'textColor', color.toHexString())}
                  />
                </Form.Item>

                <Form.Item label="描边色">
                  <ColorPicker
                    value={line.strokeColor}
                    onChange={(color) => updateLine(index, 'strokeColor', color.toHexString())}
                  />
                </Form.Item>

                <Form.Item label="描边">
                  <InputNumber
                    min={0}
                    max={10}
                    value={line.strokeWidth}
                    onChange={(val) => updateLine(index, 'strokeWidth', val)}
                    style={{ width: 50 }}
                  />
                </Form.Item>
              </Space>

              <Space wrap className="form-row">
                <Form.Item label="旋转°">
                  <InputNumber
                    min={-180}
                    max={180}
                    value={line.rotation}
                    onChange={(val) => updateLine(index, 'rotation', val)}
                    style={{ width: 50 }}
                  />
                </Form.Item>

                <Form.Item label="行距">
                  <InputNumber
                    min={0}
                    max={100}
                    value={line.lineMargin}
                    onChange={(val) => updateLine(index, 'lineMargin', val)}
                    style={{ width: 50 }}
                  />
                </Form.Item>
              </Space>

              <Space wrap className="form-row">
                <Form.Item label="阴影色">
                  <ColorPicker
                    value={line.shadowColor}
                    onChange={(color) => updateLine(index, 'shadowColor', color.toHexString())}
                  />
                </Form.Item>

                <Form.Item label="模糊">
                  <InputNumber
                    min={0}
                    max={20}
                    value={line.shadowBlur}
                    onChange={(val) => updateLine(index, 'shadowBlur', val)}
                    style={{ width: 50 }}
                  />
                </Form.Item>

                <Form.Item label="X">
                  <InputNumber
                    min={-10}
                    max={10}
                    value={line.shadowOffsetX}
                    onChange={(val) => updateLine(index, 'shadowOffsetX', val)}
                    style={{ width: 50 }}
                  />
                </Form.Item>

                <Form.Item label="Y">
                  <InputNumber
                    min={-10}
                    max={10}
                    value={line.shadowOffsetY}
                    onChange={(val) => updateLine(index, 'shadowOffsetY', val)}
                    style={{ width: 50 }}
                  />
                </Form.Item>
              </Space>
            </Form>
          </Panel>
        ))}
      </Collapse>

      <Button type="dashed" onClick={addLine} style={{ width: '100%', marginTop: 12 }}>
        + 添加文案行
      </Button>
    </div>
  );
}