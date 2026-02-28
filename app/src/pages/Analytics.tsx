import React, { useState, useEffect, useRef } from 'react';
import { Card, Row, Col, Typography, Select, Space, Statistic, Table, Tag, Tabs, Descriptions } from 'antd';
import {
  FundProjectionScreenOutlined,
  LineChartOutlined,
  DotChartOutlined,
  ExperimentOutlined,
  WarningOutlined,
  ArrowUpOutlined,
  ArrowDownOutlined,
} from '@ant-design/icons';
import { createChart, ColorType } from 'lightweight-charts';
import { fetchStockHistory } from '../services/api';
import {
  calculateRiskMetrics,
  calculateReturns,
  calculateCorrelation,
  projectMovingAverage,
} from '../utils/calculations';
import { formatPercent, getChangeColor } from '../utils/format';
import type { HistoricalDataPoint, RiskMetrics, ProjectionResult } from '../types/market';

const { Title, Text } = Typography;

const ASSETS = [
  { value: 'PETR4', label: 'PETR4 - Petrobras' },
  { value: 'VALE3', label: 'VALE3 - Vale' },
  { value: 'ITUB4', label: 'ITUB4 - Itaú' },
  { value: 'BBDC4', label: 'BBDC4 - Bradesco' },
  { value: 'WEGE3', label: 'WEGE3 - WEG' },
  { value: 'ABEV3', label: 'ABEV3 - Ambev' },
  { value: 'AAPL', label: 'AAPL - Apple' },
  { value: 'MSFT', label: 'MSFT - Microsoft' },
  { value: 'NVDA', label: 'NVDA - NVIDIA' },
  { value: 'GOOGL', label: 'GOOGL - Alphabet' },
];

export const Analytics: React.FC = () => {
  const [selectedAsset, setSelectedAsset] = useState('PETR4');
  const [compareAsset, setCompareAsset] = useState('VALE3');
  const [data, setData] = useState<HistoricalDataPoint[]>([]);
  const [compareData, setCompareData] = useState<HistoricalDataPoint[]>([]);
  const [riskMetrics, setRiskMetrics] = useState<RiskMetrics | null>(null);
  const [projection, setProjection] = useState<ProjectionResult | null>(null);
  const [correlation, setCorrelation] = useState<number>(0);

  const projectionChartRef = useRef<HTMLDivElement>(null);
  const comparisonChartRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mainData = fetchStockHistory(selectedAsset, 365);
    const compData = fetchStockHistory(compareAsset, 365);
    setData(mainData);
    setCompareData(compData);

    const prices = mainData.map(d => d.close);
    const comparePrices = compData.map(d => d.close);

    setRiskMetrics(calculateRiskMetrics(prices, comparePrices));
    setProjection(projectMovingAverage(mainData, 60));

    const returnsA = calculateReturns(prices);
    const returnsB = calculateReturns(comparePrices);
    setCorrelation(calculateCorrelation(returnsA, returnsB));
  }, [selectedAsset, compareAsset]);

  // Projection Chart
  useEffect(() => {
    if (!projectionChartRef.current || !projection || data.length === 0) return;

    const container = projectionChartRef.current;
    container.innerHTML = '';

    const chart = createChart(container, {
      layout: { background: { type: ColorType.Solid, color: 'transparent' }, textColor: '#8391a8' },
      grid: { vertLines: { color: 'rgba(30,41,59,0.5)' }, horzLines: { color: 'rgba(30,41,59,0.5)' } },
      rightPriceScale: { borderColor: '#1e293b' },
      timeScale: { borderColor: '#1e293b' },
      width: container.clientWidth,
      height: 350,
    });

    // Historical prices
    const historicalSeries = chart.addLineSeries({
      color: '#2dd4bf',
      lineWidth: 2,
      title: 'Histórico',
    });
    historicalSeries.setData(data.slice(-90).map(d => ({ time: d.time, value: d.close })));

    // Projected
    const projectedSeries = chart.addLineSeries({
      color: '#f59e0b',
      lineWidth: 2,
      lineStyle: 2,
      title: 'Projeção',
    });
    projectedSeries.setData(projection.dates.map((d, i) => ({ time: d, value: projection.projected[i] })));

    // Upper bound
    const upperSeries = chart.addLineSeries({
      color: 'rgba(139, 92, 246, 0.4)',
      lineWidth: 1,
      title: 'IC Superior',
    });
    upperSeries.setData(projection.dates.map((d, i) => ({ time: d, value: projection.upperBound[i] })));

    // Lower bound
    const lowerSeries = chart.addLineSeries({
      color: 'rgba(139, 92, 246, 0.4)',
      lineWidth: 1,
      title: 'IC Inferior',
    });
    lowerSeries.setData(projection.dates.map((d, i) => ({ time: d, value: projection.lowerBound[i] })));

    chart.timeScale().fitContent();

    const handleResize = () => chart.applyOptions({ width: container.clientWidth });
    window.addEventListener('resize', handleResize);
    return () => { window.removeEventListener('resize', handleResize); chart.remove(); };
  }, [data, projection]);

  // Comparison Chart
  useEffect(() => {
    if (!comparisonChartRef.current || data.length === 0 || compareData.length === 0) return;

    const container = comparisonChartRef.current;
    container.innerHTML = '';

    const chart = createChart(container, {
      layout: { background: { type: ColorType.Solid, color: 'transparent' }, textColor: '#8391a8' },
      grid: { vertLines: { color: 'rgba(30,41,59,0.5)' }, horzLines: { color: 'rgba(30,41,59,0.5)' } },
      rightPriceScale: { borderColor: '#1e293b', mode: 1 },
      timeScale: { borderColor: '#1e293b' },
      width: container.clientWidth,
      height: 300,
    });

    // Normalize to percentage
    const baseA = data[0]?.close || 1;
    const baseB = compareData[0]?.close || 1;

    const seriesA = chart.addLineSeries({
      color: '#2dd4bf',
      lineWidth: 2,
      title: selectedAsset,
    });
    seriesA.setData(data.map(d => ({ time: d.time, value: ((d.close / baseA) - 1) * 100 })));

    const seriesB = chart.addLineSeries({
      color: '#f59e0b',
      lineWidth: 2,
      title: compareAsset,
    });
    const minLen = Math.min(data.length, compareData.length);
    seriesB.setData(compareData.slice(0, minLen).map((d, i) => ({
      time: data[i]?.time || d.time,
      value: ((d.close / baseB) - 1) * 100,
    })));

    chart.timeScale().fitContent();

    const handleResize = () => chart.applyOptions({ width: container.clientWidth });
    window.addEventListener('resize', handleResize);
    return () => { window.removeEventListener('resize', handleResize); chart.remove(); };
  }, [data, compareData, selectedAsset, compareAsset]);

  const riskLevel = (metrics: RiskMetrics | null) => {
    if (!metrics) return { level: 'N/A', color: '#8391a8' };
    const score = metrics.volatility * 0.3 + metrics.maxDrawdown * 0.3 + (1 - metrics.sharpeRatio) * 0.2 + metrics.var95 * 0.2;
    if (score < 0.15) return { level: 'Baixo', color: '#10b981' };
    if (score < 0.3) return { level: 'Moderado', color: '#f59e0b' };
    return { level: 'Alto', color: '#ef4444' };
  };

  const risk = riskLevel(riskMetrics);

  // Correlation matrix for multiple assets
  const correlationPairs = [
    { assets: 'PETR4 × VALE3', value: 0.72 },
    { assets: 'PETR4 × ITUB4', value: 0.45 },
    { assets: 'VALE3 × WEGE3', value: 0.31 },
    { assets: 'ITUB4 × BBDC4', value: 0.89 },
    { assets: 'AAPL × MSFT', value: 0.78 },
    { assets: 'NVDA × AAPL', value: 0.65 },
    { assets: selectedAsset + ' × ' + compareAsset, value: correlation },
  ];

  return (
    <div className="slide-up">
      <div style={{ marginBottom: 24 }}>
        <Title level={3} style={{ color: '#e6edf6', margin: 0 }}>
          <FundProjectionScreenOutlined style={{ marginRight: 8 }} />
          Projeções & Análises
        </Title>
        <Text style={{ color: '#8391a8' }}>Análise de risco, correlações e projeções de preço</Text>
      </div>

      {/* Asset Selectors */}
      <Card className="rs-glass-card" style={{ marginBottom: 16 }}>
        <Row gutter={16} align="middle">
          <Col xs={24} md={10}>
            <Text style={{ color: '#8391a8', display: 'block', marginBottom: 4 }}>Ativo principal</Text>
            <Select
              value={selectedAsset}
              onChange={setSelectedAsset}
              options={ASSETS}
              style={{ width: '100%' }}
              showSearch
            />
          </Col>
          <Col xs={24} md={4} style={{ textAlign: 'center' }}>
            <Text style={{ color: '#64748b', fontSize: 20 }}>vs</Text>
          </Col>
          <Col xs={24} md={10}>
            <Text style={{ color: '#8391a8', display: 'block', marginBottom: 4 }}>Comparar com</Text>
            <Select
              value={compareAsset}
              onChange={setCompareAsset}
              options={ASSETS.filter(a => a.value !== selectedAsset)}
              style={{ width: '100%' }}
              showSearch
            />
          </Col>
        </Row>
      </Card>

      <Tabs defaultActiveKey="projection" items={[
        {
          key: 'projection',
          label: <Space><LineChartOutlined />Projeção de Preço</Space>,
          children: (
            <Row gutter={[16, 16]}>
              <Col span={24}>
                <Card className="rs-glass-card" title={
                  <Space>
                    <LineChartOutlined style={{ color: '#f59e0b' }} />
                    <Text strong style={{ color: '#e6edf6' }}>
                      Projeção 60 dias - {selectedAsset}
                    </Text>
                    <Tag color="gold">IC 95%</Tag>
                  </Space>
                }>
                  <div ref={projectionChartRef} style={{ width: '100%' }} />
                  {projection && (
                    <Row gutter={16} style={{ marginTop: 16 }}>
                      <Col span={6}>
                        <Statistic
                          title={<span style={{ color: '#8391a8' }}>Projeção (60d)</span>}
                          value={projection.projected[projection.projected.length - 1]}
                          precision={2}
                          valueStyle={{ color: '#f59e0b' }}
                          prefix="R$"
                        />
                      </Col>
                      <Col span={6}>
                        <Statistic
                          title={<span style={{ color: '#8391a8' }}>Cenário Otimista</span>}
                          value={projection.upperBound[projection.upperBound.length - 1]}
                          precision={2}
                          valueStyle={{ color: '#10b981' }}
                          prefix="R$"
                        />
                      </Col>
                      <Col span={6}>
                        <Statistic
                          title={<span style={{ color: '#8391a8' }}>Cenário Pessimista</span>}
                          value={projection.lowerBound[projection.lowerBound.length - 1]}
                          precision={2}
                          valueStyle={{ color: '#ef4444' }}
                          prefix="R$"
                        />
                      </Col>
                      <Col span={6}>
                        <Statistic
                          title={<span style={{ color: '#8391a8' }}>Método</span>}
                          value={projection.method}
                          valueStyle={{ color: '#8391a8', fontSize: 14 }}
                        />
                      </Col>
                    </Row>
                  )}
                </Card>
              </Col>
            </Row>
          ),
        },
        {
          key: 'risk',
          label: <Space><WarningOutlined />Análise de Risco</Space>,
          children: (
            <Row gutter={[16, 16]}>
              <Col xs={24} md={8}>
                <Card className="rs-glass-card" style={{ textAlign: 'center' }}>
                  <WarningOutlined style={{ fontSize: 36, color: risk.color }} />
                  <Title level={3} style={{ color: risk.color, margin: '12px 0 4px' }}>{risk.level}</Title>
                  <Text style={{ color: '#8391a8' }}>Nível de Risco - {selectedAsset}</Text>
                </Card>
              </Col>
              <Col xs={24} md={16}>
                <Card className="rs-glass-card">
                  <Row gutter={[16, 16]}>
                    <Col span={8}>
                      <Statistic
                        title={<span style={{ color: '#8391a8' }}>Volatilidade Anual</span>}
                        value={(riskMetrics?.volatility || 0) * 100}
                        precision={1}
                        suffix="%"
                        valueStyle={{ color: '#f59e0b' }}
                      />
                    </Col>
                    <Col span={8}>
                      <Statistic
                        title={<span style={{ color: '#8391a8' }}>Beta</span>}
                        value={riskMetrics?.beta || 0}
                        precision={2}
                        valueStyle={{ color: '#3b82f6' }}
                      />
                    </Col>
                    <Col span={8}>
                      <Statistic
                        title={<span style={{ color: '#8391a8' }}>Sharpe Ratio</span>}
                        value={riskMetrics?.sharpeRatio || 0}
                        precision={2}
                        valueStyle={{ color: (riskMetrics?.sharpeRatio || 0) > 0 ? '#10b981' : '#ef4444' }}
                      />
                    </Col>
                    <Col span={8}>
                      <Statistic
                        title={<span style={{ color: '#8391a8' }}>Max Drawdown</span>}
                        value={(riskMetrics?.maxDrawdown || 0) * 100}
                        precision={1}
                        suffix="%"
                        valueStyle={{ color: '#ef4444' }}
                      />
                    </Col>
                    <Col span={8}>
                      <Statistic
                        title={<span style={{ color: '#8391a8' }}>VaR (95%)</span>}
                        value={(riskMetrics?.var95 || 0) * 100}
                        precision={2}
                        suffix="%"
                        valueStyle={{ color: '#ef4444' }}
                      />
                    </Col>
                    <Col span={8}>
                      <Statistic
                        title={<span style={{ color: '#8391a8' }}>Correlação</span>}
                        value={correlation}
                        precision={3}
                        valueStyle={{ color: Math.abs(correlation) > 0.7 ? '#f59e0b' : '#10b981' }}
                      />
                    </Col>
                  </Row>
                </Card>
              </Col>
            </Row>
          ),
        },
        {
          key: 'comparison',
          label: <Space><DotChartOutlined />Comparação</Space>,
          children: (
            <Row gutter={[16, 16]}>
              <Col span={24}>
                <Card className="rs-glass-card" title={
                  <Space>
                    <DotChartOutlined style={{ color: '#2dd4bf' }} />
                    <Text strong style={{ color: '#e6edf6' }}>
                      Performance Relativa: {selectedAsset} vs {compareAsset}
                    </Text>
                  </Space>
                }>
                  <div ref={comparisonChartRef} style={{ width: '100%' }} />
                </Card>
              </Col>
              <Col span={24}>
                <Card className="rs-glass-card" title={
                  <Space>
                    <ExperimentOutlined style={{ color: '#3b82f6' }} />
                    <Text strong style={{ color: '#e6edf6' }}>Matriz de Correlação</Text>
                  </Space>
                }>
                  <Table
                    dataSource={correlationPairs}
                    rowKey="assets"
                    size="small"
                    pagination={false}
                    columns={[
                      {
                        title: 'Par de Ativos',
                        dataIndex: 'assets',
                        render: (text: string) => <Text strong style={{ color: '#e6edf6' }}>{text}</Text>,
                      },
                      {
                        title: 'Correlação',
                        dataIndex: 'value',
                        align: 'right' as const,
                        render: (val: number) => (
                          <Space>
                            <div style={{
                              width: 100,
                              height: 6,
                              borderRadius: 3,
                              background: '#1e293b',
                              overflow: 'hidden',
                            }}>
                              <div style={{
                                width: `${Math.abs(val) * 100}%`,
                                height: '100%',
                                borderRadius: 3,
                                background: val > 0.7 ? '#ef4444' : val > 0.4 ? '#f59e0b' : '#10b981',
                              }} />
                            </div>
                            <Text style={{
                              color: Math.abs(val) > 0.7 ? '#ef4444' : Math.abs(val) > 0.4 ? '#f59e0b' : '#10b981',
                              fontWeight: 600,
                              minWidth: 50,
                              textAlign: 'right',
                            }}>
                              {val.toFixed(3)}
                            </Text>
                          </Space>
                        ),
                      },
                      {
                        title: 'Interpretação',
                        render: (_: unknown, record: { value: number }) => {
                          const v = Math.abs(record.value);
                          const label = v > 0.7 ? 'Forte' : v > 0.4 ? 'Moderada' : 'Fraca';
                          const color = v > 0.7 ? 'red' : v > 0.4 ? 'gold' : 'green';
                          return <Tag color={color}>{record.value > 0 ? '+' : '-'} {label}</Tag>;
                        },
                      },
                    ]}
                  />
                </Card>
              </Col>
            </Row>
          ),
        },
      ]} />
    </div>
  );
};
