import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ConfigProvider, theme } from 'antd';
import ptBR from 'antd/locale/pt_BR';
import { AppLayout } from './components/layout/AppLayout';
import { Dashboard } from './pages/Dashboard';
import { MarketExplorer } from './pages/MarketExplorer';
import { AssetDetail } from './pages/AssetDetail';
import { News } from './pages/News';
import { Analytics } from './pages/Analytics';
import { Portfolio } from './pages/Portfolio';
import './styles/global.css';

const rsThemeConfig = {
  algorithm: theme.darkAlgorithm,
  token: {
    colorPrimary: '#2dd4bf',
    colorSuccess: '#10b981',
    colorWarning: '#f59e0b',
    colorError: '#ef4444',
    colorInfo: '#3b82f6',
    colorBgBase: '#0b1220',
    colorBgContainer: 'rgba(255,255,255,0.02)',
    colorBgElevated: '#111a2b',
    colorBgLayout: 'transparent',
    colorText: '#e6edf6',
    colorTextSecondary: '#8391a8',
    colorTextTertiary: '#9fb0c7',
    colorTextQuaternary: '#64748b',
    colorBorder: '#1e293b',
    colorBorderSecondary: '#334155',
    fontFamily: 'ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
    fontSize: 14,
    borderRadius: 10,
    borderRadiusLG: 16,
    borderRadiusSM: 6,
    boxShadow: '0 10px 30px rgba(0,0,0,0.35)',
    controlHeight: 36,
    controlHeightLG: 44,
  },
  components: {
    Card: {
      colorBgContainer: 'rgba(255,255,255,0.02)',
      colorBorderSecondary: '#1e293b',
      borderRadiusLG: 16,
      paddingLG: 24,
    },
    Button: {
      borderRadius: 10,
      fontWeight: 500,
      primaryShadow: '0 2px 8px rgba(45,212,191,0.3)',
    },
    Input: {
      colorBgContainer: 'rgba(11, 20, 38, 0.8)',
      colorBorder: '#1e293b',
      borderRadius: 10,
    },
    Select: {
      colorBgContainer: 'rgba(11, 20, 38, 0.8)',
      colorBgElevated: '#111a2b',
      colorBorder: '#1e293b',
      borderRadius: 10,
    },
    Table: {
      colorBgContainer: 'transparent',
      colorFillAlter: 'rgba(15, 23, 42, 0.6)',
      colorBorderSecondary: '#1e293b',
    },
    Modal: {
      colorBgElevated: '#111a2b',
      colorBgMask: 'rgba(3, 10, 20, 0.7)',
      borderRadiusLG: 16,
    },
    Menu: {
      colorBgContainer: 'transparent',
      colorItemBg: 'transparent',
      colorItemBgSelected: 'rgba(45, 212, 191, 0.12)',
      colorItemBgHover: 'rgba(255,255,255,0.05)',
      colorItemText: '#8391a8',
      colorItemTextSelected: '#2dd4bf',
      colorItemTextHover: '#e6edf6',
      borderRadius: 8,
      itemMarginBlock: 4,
      itemMarginInline: 0,
    },
    Tabs: {
      colorBgContainer: 'transparent',
    },
    Tag: {
      colorBgContainer: 'rgba(15, 23, 42, 0.8)',
      colorBorder: '#1e293b',
    },
    Notification: {
      colorBgElevated: '#111a2b',
      colorBorder: '#1e293b',
    },
    Tooltip: {
      colorBgSpotlight: '#111a2b',
      colorTextLightSolid: '#e6edf6',
    },
    Segmented: {
      colorBgLayout: 'rgba(255,255,255,0.05)',
      colorText: '#8391a8',
      colorTextLabel: '#8391a8',
      itemSelectedBg: 'rgba(45, 212, 191, 0.15)',
      itemSelectedColor: '#2dd4bf',
    },
  },
};

const App: React.FC = () => {
  return (
    <ConfigProvider theme={rsThemeConfig} locale={ptBR}>
      <BrowserRouter>
        <Routes>
          <Route element={<AppLayout />}>
            <Route path="/" element={<Dashboard />} />
            <Route path="/market" element={<MarketExplorer />} />
            <Route path="/asset/:symbol" element={<AssetDetail />} />
            <Route path="/news" element={<News />} />
            <Route path="/analytics" element={<Analytics />} />
            <Route path="/portfolio" element={<Portfolio />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </ConfigProvider>
  );
};

export default App;
