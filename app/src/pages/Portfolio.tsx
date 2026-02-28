import React, { useState } from 'react';
import { Card, Row, Col, Typography, Table, Tag, Space, Statistic, Button, Modal, Form, Input, InputNumber, Select, Progress } from 'antd';
import {
  WalletOutlined,
  PlusOutlined,
  DeleteOutlined,
  ArrowUpOutlined,
  ArrowDownOutlined,
  PieChartOutlined,
  DollarOutlined,
  RiseOutlined,
  FundOutlined,
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { usePortfolioStore } from '../services/store';
import { formatCurrency, formatPercent, getChangeColor } from '../utils/format';
import type { PortfolioPosition, MarketCategory } from '../types/market';

const { Title, Text } = Typography;

const CATEGORY_COLORS: Record<string, string> = {
  stocks: '#3b82f6',
  crypto: '#8b5cf6',
  forex: '#10b981',
  commodities: '#f59e0b',
  indices: '#ef4444',
  'fixed-income': '#6366f1',
};

const CATEGORY_LABELS: Record<string, string> = {
  stocks: 'Ações',
  crypto: 'Cripto',
  forex: 'Câmbio',
  commodities: 'Commodities',
  indices: 'Índices',
  'fixed-income': 'Renda Fixa',
};

export const Portfolio: React.FC = () => {
  const navigate = useNavigate();
  const { positions, addPosition, removePosition, getTotalValue, getTotalPnl } = usePortfolioStore();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [form] = Form.useForm();

  const totalValue = getTotalValue();
  const totalPnl = getTotalPnl();
  const totalCost = positions.reduce((s, p) => s + p.totalCost, 0);
  const totalPnlPct = totalCost > 0 ? (totalPnl / totalCost) * 100 : 0;

  // Allocation by category
  const allocation = positions.reduce<Record<string, number>>((acc, p) => {
    acc[p.category] = (acc[p.category] || 0) + p.currentValue;
    return acc;
  }, {});

  // Best and worst performers
  const sorted = [...positions].sort((a, b) => b.pnlPercent - a.pnlPercent);
  const bestPerformer = sorted[0];
  const worstPerformer = sorted[sorted.length - 1];

  const handleAddPosition = () => {
    form.validateFields().then(values => {
      addPosition({
        symbol: values.symbol.toUpperCase(),
        name: values.name,
        category: values.category,
        quantity: values.quantity,
        avgPrice: values.avgPrice,
        currentPrice: values.currentPrice || values.avgPrice,
        totalCost: values.quantity * values.avgPrice,
        addedAt: new Date().toISOString(),
      });
      form.resetFields();
      setIsModalOpen(false);
    });
  };

  const columns = [
    {
      title: 'Ativo',
      dataIndex: 'symbol',
      render: (symbol: string, record: PortfolioPosition) => (
        <Space>
          <div style={{
            width: 8,
            height: 8,
            borderRadius: '50%',
            background: CATEGORY_COLORS[record.category] || '#8391a8',
          }} />
          <div>
            <Text strong style={{ color: '#e6edf6', cursor: 'pointer' }} onClick={() => navigate(`/asset/${symbol}`)}>
              {symbol}
            </Text>
            <br />
            <Text style={{ color: '#64748b', fontSize: 11 }}>{record.name}</Text>
          </div>
        </Space>
      ),
    },
    {
      title: 'Qtd',
      dataIndex: 'quantity',
      align: 'right' as const,
      render: (q: number) => <Text style={{ color: '#e6edf6' }}>{q.toLocaleString('pt-BR')}</Text>,
    },
    {
      title: 'Preço Médio',
      dataIndex: 'avgPrice',
      align: 'right' as const,
      render: (p: number) => <Text style={{ color: '#8391a8' }}>{formatCurrency(p)}</Text>,
    },
    {
      title: 'Preço Atual',
      dataIndex: 'currentPrice',
      align: 'right' as const,
      render: (p: number) => <Text strong style={{ color: '#e6edf6' }}>{formatCurrency(p)}</Text>,
    },
    {
      title: 'Valor Atual',
      dataIndex: 'currentValue',
      align: 'right' as const,
      sorter: (a: PortfolioPosition, b: PortfolioPosition) => a.currentValue - b.currentValue,
      render: (v: number) => <Text strong style={{ color: '#e6edf6' }}>{formatCurrency(v)}</Text>,
    },
    {
      title: 'P&L',
      dataIndex: 'pnl',
      align: 'right' as const,
      sorter: (a: PortfolioPosition, b: PortfolioPosition) => a.pnl - b.pnl,
      render: (pnl: number, record: PortfolioPosition) => (
        <Space direction="vertical" size={0} align="end">
          <Text style={{ color: getChangeColor(pnl), fontWeight: 600 }}>
            {pnl >= 0 ? '+' : ''}{formatCurrency(pnl)}
          </Text>
          <Text style={{ color: getChangeColor(record.pnlPercent), fontSize: 12 }}>
            {formatPercent(record.pnlPercent)}
          </Text>
        </Space>
      ),
    },
    {
      title: '% Portfolio',
      align: 'right' as const,
      render: (_: unknown, record: PortfolioPosition) => {
        const pct = totalValue > 0 ? (record.currentValue / totalValue) * 100 : 0;
        return (
          <Space>
            <Progress
              percent={pct}
              showInfo={false}
              size="small"
              strokeColor="#2dd4bf"
              trailColor="#1e293b"
              style={{ width: 60 }}
            />
            <Text style={{ color: '#8391a8', fontSize: 12 }}>{pct.toFixed(1)}%</Text>
          </Space>
        );
      },
    },
    {
      title: '',
      width: 40,
      render: (_: unknown, record: PortfolioPosition) => (
        <DeleteOutlined
          style={{ color: '#ef4444', cursor: 'pointer' }}
          onClick={() => removePosition(record.id)}
        />
      ),
    },
  ];

  return (
    <div className="slide-up">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <div>
          <Title level={3} style={{ color: '#e6edf6', margin: 0 }}>
            <WalletOutlined style={{ marginRight: 8 }} />
            Meu Portfolio
          </Title>
          <Text style={{ color: '#8391a8' }}>Gerencie seus investimentos e acompanhe a performance</Text>
        </div>
        <Button type="primary" icon={<PlusOutlined />} onClick={() => setIsModalOpen(true)}>
          Adicionar Posição
        </Button>
      </div>

      {/* Summary Cards */}
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={24} sm={12} md={6}>
          <Card className="rs-glass-card" size="small">
            <Statistic
              title={<span style={{ color: '#8391a8' }}>Valor Total</span>}
              value={totalValue}
              precision={2}
              prefix="R$"
              valueStyle={{ color: '#2dd4bf', fontSize: 22 }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card className="rs-glass-card" size="small">
            <Statistic
              title={<span style={{ color: '#8391a8' }}>Lucro / Prejuízo</span>}
              value={totalPnl}
              precision={2}
              prefix={totalPnl >= 0 ? <ArrowUpOutlined /> : <ArrowDownOutlined />}
              valueStyle={{ color: getChangeColor(totalPnl), fontSize: 22 }}
              suffix={<Text style={{ fontSize: 12, color: getChangeColor(totalPnlPct) }}>({formatPercent(totalPnlPct)})</Text>}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card className="rs-glass-card" size="small">
            <Statistic
              title={<span style={{ color: '#8391a8' }}>Melhor Performance</span>}
              value={bestPerformer?.symbol || '—'}
              valueStyle={{ color: '#10b981', fontSize: 18 }}
              suffix={bestPerformer ? <Tag color="green">{formatPercent(bestPerformer.pnlPercent)}</Tag> : null}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card className="rs-glass-card" size="small">
            <Statistic
              title={<span style={{ color: '#8391a8' }}>Posições</span>}
              value={positions.length}
              valueStyle={{ color: '#3b82f6', fontSize: 22 }}
              suffix="ativos"
            />
          </Card>
        </Col>
      </Row>

      {/* Allocation + Table */}
      <Row gutter={[16, 16]}>
        {/* Allocation */}
        <Col xs={24} md={6}>
          <Card
            className="rs-glass-card"
            title={<Space><PieChartOutlined style={{ color: '#2dd4bf' }} /><Text strong style={{ color: '#e6edf6' }}>Alocação</Text></Space>}
          >
            {Object.entries(allocation).map(([cat, value]) => {
              const pct = totalValue > 0 ? (value / totalValue) * 100 : 0;
              return (
                <div key={cat} style={{ marginBottom: 16 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                    <Space>
                      <div style={{
                        width: 10,
                        height: 10,
                        borderRadius: 2,
                        background: CATEGORY_COLORS[cat] || '#8391a8',
                      }} />
                      <Text style={{ color: '#e6edf6', fontSize: 13 }}>{CATEGORY_LABELS[cat] || cat}</Text>
                    </Space>
                    <Text style={{ color: '#8391a8', fontSize: 12 }}>{pct.toFixed(1)}%</Text>
                  </div>
                  <Progress
                    percent={pct}
                    showInfo={false}
                    strokeColor={CATEGORY_COLORS[cat] || '#8391a8'}
                    trailColor="#1e293b"
                    size="small"
                  />
                  <Text style={{ color: '#64748b', fontSize: 11 }}>{formatCurrency(value)}</Text>
                </div>
              );
            })}
          </Card>
        </Col>

        {/* Positions Table */}
        <Col xs={24} md={18}>
          <Card
            className="rs-glass-card"
            title={<Space><FundOutlined style={{ color: '#2dd4bf' }} /><Text strong style={{ color: '#e6edf6' }}>Posições ({positions.length})</Text></Space>}
          >
            <Table
              dataSource={positions}
              columns={columns}
              rowKey="id"
              size="small"
              pagination={false}
              summary={() => (
                <Table.Summary fixed>
                  <Table.Summary.Row>
                    <Table.Summary.Cell index={0} colSpan={4}>
                      <Text strong style={{ color: '#2dd4bf' }}>TOTAL</Text>
                    </Table.Summary.Cell>
                    <Table.Summary.Cell index={4} align="right">
                      <Text strong style={{ color: '#2dd4bf' }}>{formatCurrency(totalValue)}</Text>
                    </Table.Summary.Cell>
                    <Table.Summary.Cell index={5} align="right">
                      <Text strong style={{ color: getChangeColor(totalPnl) }}>
                        {totalPnl >= 0 ? '+' : ''}{formatCurrency(totalPnl)}
                      </Text>
                    </Table.Summary.Cell>
                    <Table.Summary.Cell index={6} colSpan={2} />
                  </Table.Summary.Row>
                </Table.Summary>
              )}
            />
          </Card>
        </Col>
      </Row>

      {/* Add Position Modal */}
      <Modal
        title="Adicionar Nova Posição"
        open={isModalOpen}
        onOk={handleAddPosition}
        onCancel={() => setIsModalOpen(false)}
        okText="Adicionar"
        cancelText="Cancelar"
      >
        <Form form={form} layout="vertical">
          <Form.Item name="symbol" label="Símbolo" rules={[{ required: true, message: 'Informe o símbolo' }]}>
            <Input placeholder="Ex: PETR4, VALE3, bitcoin" />
          </Form.Item>
          <Form.Item name="name" label="Nome" rules={[{ required: true, message: 'Informe o nome' }]}>
            <Input placeholder="Ex: Petrobras PN" />
          </Form.Item>
          <Form.Item name="category" label="Categoria" rules={[{ required: true }]}>
            <Select
              options={[
                { value: 'stocks', label: 'Ações' },
                { value: 'crypto', label: 'Cripto' },
                { value: 'forex', label: 'Câmbio' },
                { value: 'commodities', label: 'Commodities' },
                { value: 'fixed-income', label: 'Renda Fixa' },
              ]}
            />
          </Form.Item>
          <Row gutter={16}>
            <Col span={8}>
              <Form.Item name="quantity" label="Quantidade" rules={[{ required: true }]}>
                <InputNumber min={0} step={1} style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="avgPrice" label="Preço Médio" rules={[{ required: true }]}>
                <InputNumber min={0} step={0.01} prefix="R$" style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="currentPrice" label="Preço Atual">
                <InputNumber min={0} step={0.01} prefix="R$" style={{ width: '100%' }} />
              </Form.Item>
            </Col>
          </Row>
        </Form>
      </Modal>
    </div>
  );
};
