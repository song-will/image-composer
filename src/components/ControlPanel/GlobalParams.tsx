import { Form, Select, Slider } from 'antd';
import type { GlobalParams } from '../../hooks/useImageComposer';

interface GlobalParamsPanelProps {
  params: GlobalParams;
  onParamsChange: (params: GlobalParams) => void;
}

const fontOptions = [
  { value: 'Source Han Sans SC', label: '思源黑体' },
  { value: 'PingFang SC', label: '苹方' },
  { value: 'Alibaba PuHuiTi', label: '普惠体' },
  { value: 'ZCOOL KuaiLe', label: '站酷快乐体' },
  { value: 'PangMenZhengDao', label: '庞门正道' },
  { value: 'STKaiti', label: '华文行楷' },
  { value: 'Impact', label: 'Impact' },
  { value: 'Bebas Neue', label: 'Bebas Neue' },
  { value: 'Poppins', label: 'Poppins' },
  { value: 'Montserrat', label: 'Montserrat' },
];

export function GlobalParamsPanel({ params, onParamsChange }: GlobalParamsPanelProps) {
  const handleChange = (key: keyof GlobalParams, value: unknown) => {
    onParamsChange({ ...params, [key]: value });
  };

  return (
    <Form layout="vertical">
      <Form.Item label="文字位置">
        <div className="position-slider">
          <div className="slider-label">X: {params.positionX}</div>
          <Slider
            min={0}
            max={1000}
            value={params.positionX}
            onChange={(val) => handleChange('positionX', val)}
          />
          <div className="slider-label">Y: {params.positionY}</div>
          <Slider
            min={0}
            max={1000}
            value={params.positionY}
            onChange={(val) => handleChange('positionY', val)}
          />
        </div>
      </Form.Item>

      <Form.Item label="全局字体">
        <Select
          value={params.fontFamily}
          onChange={(val) => handleChange('fontFamily', val)}
          options={fontOptions}
          style={{ width: '100%' }}
        />
      </Form.Item>
    </Form>
  );
}