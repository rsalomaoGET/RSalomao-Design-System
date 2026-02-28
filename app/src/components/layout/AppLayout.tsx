import React, { useState } from 'react';
import { Layout, Menu, Input, Badge, Avatar, Dropdown, Space, Typography } from 'antd';
import {
  DashboardOutlined,
  LineChartOutlined,
  StockOutlined,
  ReadOutlined,
  FundProjectionScreenOutlined,
  WalletOutlined,
  SearchOutlined,
  BellOutlined,
  SettingOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  GlobalOutlined,
  ThunderboltOutlined,
} from '@ant-design/icons';
import { useNavigate, useLocation, Outlet } from 'react-router-dom';

const { Header, Sider, Content } = Layout;
const { Text } = Typography;

const menuItems = [
  { key: '/', icon: <DashboardOutlined />, label: 'Dashboard' },
  { key: '/market', icon: <StockOutlined />, label: 'Mercados' },
  { key: '/asset/PETR4', icon: <LineChartOutlined />, label: 'Análise de Ativos' },
  { key: '/news', icon: <ReadOutlined />, label: 'Notícias' },
  { key: '/analytics', icon: <FundProjectionScreenOutlined />, label: 'Projeções' },
  { key: '/portfolio', icon: <WalletOutlined />, label: 'Portfolio' },
];

export const AppLayout: React.FC = () => {
  const [collapsed, setCollapsed] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const selectedKey = menuItems.find(item =>
    location.pathname === item.key ||
    (item.key !== '/' && location.pathname.startsWith(item.key.split('/').slice(0, 2).join('/')))
  )?.key || '/';

  const settingsMenu = {
    items: [
      { key: 'profile', label: 'Perfil' },
      { key: 'settings', label: 'Configurações' },
      { key: 'theme', label: 'Tema' },
    ],
  };

  return (
    <Layout className="app-layout" style={{ minHeight: '100vh' }}>
      <Sider
        collapsible
        collapsed={collapsed}
        onCollapse={setCollapsed}
        width={240}
        trigger={null}
        style={{
          background: '#0d1526',
          borderRight: '1px solid #1e293b',
          position: 'fixed',
          height: '100vh',
          left: 0,
          top: 0,
          zIndex: 100,
        }}
      >
        <div style={{
          padding: collapsed ? '20px 12px' : '20px 16px',
          borderBottom: '1px solid #1e293b',
          display: 'flex',
          alignItems: 'center',
          gap: 10,
        }}>
          <ThunderboltOutlined style={{ fontSize: 24, color: '#2dd4bf' }} />
          {!collapsed && (
            <div>
              <Text strong style={{ color: '#e6edf6', fontSize: 16, display: 'block', lineHeight: 1.2 }}>
                RS Financial
              </Text>
              <Text style={{ color: '#64748b', fontSize: 11 }}>Terminal v1.0</Text>
            </div>
          )}
        </div>

        <Menu
          mode="inline"
          selectedKeys={[selectedKey]}
          items={menuItems}
          onClick={({ key }) => navigate(key)}
          style={{
            border: 'none',
            marginTop: 8,
            padding: '0 8px',
          }}
        />

        <div style={{
          position: 'absolute',
          bottom: 60,
          left: 0,
          right: 0,
          padding: collapsed ? '0 12px' : '0 16px',
        }}>
          <div style={{
            background: 'rgba(45, 212, 191, 0.08)',
            border: '1px solid rgba(45, 212, 191, 0.2)',
            borderRadius: 10,
            padding: collapsed ? 8 : 12,
            textAlign: 'center',
          }}>
            {!collapsed && (
              <>
                <GlobalOutlined style={{ color: '#2dd4bf', fontSize: 18 }} />
                <div style={{ color: '#2dd4bf', fontSize: 12, marginTop: 4, fontWeight: 600 }}>
                  Mercado Aberto
                </div>
                <div style={{ color: '#64748b', fontSize: 10 }}>
                  B3 09:00 - 18:00
                </div>
              </>
            )}
            {collapsed && <GlobalOutlined style={{ color: '#2dd4bf', fontSize: 16 }} />}
          </div>
        </div>
      </Sider>

      <Layout style={{ marginLeft: collapsed ? 80 : 240, transition: 'margin-left 0.2s' }}>
        <Header style={{
          background: 'rgba(11, 18, 32, 0.95)',
          backdropFilter: 'blur(12px)',
          borderBottom: '1px solid #1e293b',
          padding: '0 24px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          position: 'sticky',
          top: 0,
          zIndex: 99,
          height: 56,
        }}>
          <Space>
            <div
              onClick={() => setCollapsed(!collapsed)}
              style={{ cursor: 'pointer', fontSize: 18, color: '#8391a8' }}
            >
              {collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
            </div>
            <Input
              prefix={<SearchOutlined style={{ color: '#64748b' }} />}
              placeholder="Buscar ativo, mercado ou notícia..."
              style={{
                width: 360,
                background: 'rgba(255,255,255,0.03)',
                border: '1px solid #1e293b',
                borderRadius: 8,
              }}
              onPressEnter={(e) => {
                const val = (e.target as HTMLInputElement).value.trim().toUpperCase();
                if (val) navigate(`/asset/${val}`);
              }}
            />
          </Space>

          <Space size={16}>
            <Badge count={3} size="small">
              <BellOutlined style={{ fontSize: 18, color: '#8391a8', cursor: 'pointer' }} />
            </Badge>
            <Dropdown menu={settingsMenu} placement="bottomRight">
              <SettingOutlined style={{ fontSize: 18, color: '#8391a8', cursor: 'pointer' }} />
            </Dropdown>
            <Avatar
              size={32}
              style={{ background: 'linear-gradient(135deg, #2dd4bf, #3556ff)', cursor: 'pointer' }}
            >
              RS
            </Avatar>
          </Space>
        </Header>

        <Content className="app-content" style={{
          padding: 24,
          minHeight: 'calc(100vh - 56px)',
          background: '#0b1220',
        }}>
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  );
};
