import { useRef } from 'react';
import { Layout, Typography, Button } from 'antd';
import { ControlPanel } from './components/ControlPanel';
import { CanvasPreview } from './components/PreviewPanel';
import { useImageComposer } from './hooks/useImageComposer';
import './App.css';

const { Header, Sider, Content } = Layout;
const { Title } = Typography;

function App() {
  const { state, setImagePath, setTextLines, setGlobalParams } = useImageComposer();
  const previewRef = useRef<{ export: () => void }>(null);

  const handleExport = () => {
    previewRef.current?.export();
  };

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Header className="app-header">
        <Title level={3} style={{ color: '#fff', margin: 0 }}>
          Image Composer
        </Title>
        <Button
          type="primary"
          size="large"
          disabled={!state.imagePath}
          onClick={handleExport}
        >
          导出图片
        </Button>
      </Header>

      <Layout className="app-main">
        <Sider width={320} className="control-sider">
          <ControlPanel
            state={{
              imagePath: state.imagePath,
              textLines: state.textLines,
              globalParams: state.globalParams,
            }}
            onImageChange={setImagePath}
            onTextLinesChange={setTextLines}
            onGlobalParamsChange={setGlobalParams}
          />
        </Sider>

        <Content className="preview-content">
          <CanvasPreview
            ref={previewRef}
            imagePath={state.imagePath}
            textLines={state.textLines}
            globalParams={state.globalParams}
          />
        </Content>
      </Layout>
    </Layout>
  );
}

export default App;