import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { ConfigProvider, theme } from 'antd'
import './index.css'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ConfigProvider
      theme={{
        algorithm: theme.darkAlgorithm,
        token: {
          colorPrimary: '#00d4ff',
          borderRadius: 6,
          colorBgContainer: '#1a1a2e',
          colorBgElevated: '#1a1a2e',
          colorBgLayout: '#0a0a1a',
          colorBgSpotlight: '#24243e',
          colorBorder: 'rgba(0, 212, 255, 0.3)',
          colorBorderSecondary: 'rgba(0, 212, 255, 0.15)',
          colorText: '#e0e0e0',
          colorTextSecondary: '#999',
          colorTextTertiary: '#666',
          colorBgContainerDisabled: 'rgba(0, 212, 255, 0.05)',
        },
        components: {
          Input: {
            colorBgContainer: '#1a1a2e',
            colorBorder: 'rgba(0, 212, 255, 0.3)',
          },
          Select: {
            colorBgContainer: '#1a1a2e',
            colorBgElevated: '#1a1a2e',
            colorBorder: 'rgba(0, 212, 255, 0.3)',
          },
          Collapse: {
            colorBgContainer: '#1a1a2e',
          },
        },
      }}
    >
      <App />
    </ConfigProvider>
  </StrictMode>,
)