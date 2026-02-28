import React, { useState, useEffect } from 'react';
import { Row, Col, Card, Statistic, Tag, Table, Typography, Space, Tabs, Tooltip } from 'antd';
import {
  ArrowUpOutlined,
  ArrowDownOutlined,
  DollarOutlined,
  RiseOutlined,
  FallOutlined,
  GlobalOutlined,
  FireOutlined,
  ThunderboltOutlined,
  ClockCircleOutlined,
  ReadOutlined,
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import {
  fetchMarketIndices,
  fetchStockQuotes,
  fetchCryptoMarket,
  fetchCommodities,
  fetchFinancialNews,
} from '../services/api';
import { formatCurrency, formatPercent, formatCompactNumber, timeAgo, getChangeColor } from '../utils/format';
import type { MarketIndex, Quote, CryptoQuote, NewsArticle } from '../types/market';

const { Title, Text } = Typography;

export const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const [indices, setIndices] = useState<MarketIndex[]>([]);
  const [stocks, setStocks] = useState<Quote[]>([]);
  const [cryptos, setCryptos] = useState<CryptoQuote[]>([]);
  const [commodities, setCommodities] = useState<Quote[]>([]);
  const [news, setNews] = useState<NewsArticle[]>([]);

  useEffect(() => {
    loadData();
    const interval = setInterval(loadData, 30000);
    return () => clearInterval(interval);
  }, []);

  const loadData = async () => {
    setIndices(fetchMarketIndices());
    setStocks(fetchStockQuotes());
    setCommodities(fetchCommodities());
    setNews(fetchFinancialNews());
    try {
      const cryptoData = await fetchCryptoMarket();
      setCryptos(cryptoData);
    } catch {
      // Use fallback data from service
    }
  };

  const topGainers = [...stocks].sort((a, b) => b.changePercent - a.changePercent).slice(0, 5);
  const topLosers = [...stocks].sort((a, b) => a.changePercent - b.changePercent).slice(0, 5);

  const stockColumns = [
    {
      title: 'Ativo',
      dataIndex: 'symbol',
      render: (symbol: string, record: Quote) => (
        <Space style={{ cursor: 'pointer' }} onClick={() => navigate(`/asset/${symbol}`)}>
          <Text strong style={{ color: '#e6edf6' }}>{symbol}</Text>
          <Text style={{ color: '#64748b', fontSize: 12 }}>{record.name}</Text>
        </Space>
      ),
    },
    {
      title: 'Preço',
      dataIndex: 'price',
      align: 'right' as const,
      render: (price: number, record: Quote) => (
        <Text strong style={{ color: '#e6edf6' }}>
          {formatCurrency(price, record.currency)}
        </Text>
      ),
    },
    {
      title: 'Variação',
      dataIndex: 'changePercent',
      align: 'right' as const,
      render: (pct: number, record: Quote) => (
        <Space>
          {pct >= 0 ? <ArrowUpOutlined style={{ color: '#10b981' }} /> : <ArrowDownOutlined style={{ color: '#ef4444' }} />}
          <Text style={{ color: getChangeColor(pct), fontWeight: 600 }}>
            {formatPercent(pct)}
          </Text>
          <Text style={{ color: getChangeColor(record.change), fontSize: 12 }}>
            ({record.change >= 0 ? '+' : ''}{record.change.toFixed(2)})
          </Text>
        </Space>
      ),
      sorter: (a: Quote, b: Quote) => a.changePercent - b.changePercent,
    },
    {
      title: 'Volume',
      dataIndex: 'volume',
      align: 'right' as const,
      render: (vol: number) => <Text style={{ color: '#8391a8' }}>{formatCompactNumber(vol)}</Text>,
    },
  ];

  return (
    <div className="slide-up">
      {/* Market Indices Ticker */}
      <div className="ticker-strip" style={{ marginBottom: 24 }}>
        {indices.map((idx) => (
          <div key={idx.symbol} className="ticker-item">
            <Text style={{ color: '#8391a8', fontSize: 12 }}>{idx.name}</Text>
            <Text strong style={{ color: '#e6edf6', fontSize: 13 }}>
              {idx.value.toLocaleString('pt-BR', { maximumFractionDigits: 0 })}
            </Text>
            <Text style={{ color: getChangeColor(idx.changePercent), fontSize: 12, fontWeight: 600 }}>
              {idx.changePercent >= 0 ? '▲' : '▼'} {formatPercent(idx.changePercent)}
            </Text>
            <Tag color={idx.region === 'Brasil' ? 'cyan' : 'blue'} style={{ fontSize: 10, margin: 0 }}>
              {idx.region}
            </Tag>
          </div>
        ))}
      </div>

      {/* Summary Stats */}
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={24} sm={12} md={6}>
          <Card className="rs-glass-card" size="small">
            <Statistic
              title={<span style={{ color: '#8391a8' }}>IBOVESPA</span>}
              value={indices.find(i => i.symbol === '^BVSP')?.value || 131250}
              precision={0}
              valueStyle={{ color: '#10b981', fontSize: 22 }}
              prefix={<RiseOutlined />}
              suffix={<Text style={{ fontSize: 12, color: '#10b981' }}>+0.96%</Text>}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card className="rs-glass-card" size="small">
            <Statistic
              title={<span style={{ color: '#8391a8' }}>Dólar (USD/BRL)</span>}
              value={5.87}
              precision={4}
              valueStyle={{ color: '#ef4444', fontSize: 22 }}
              prefix={<DollarOutlined />}
              suffix={<Text style={{ fontSize: 12, color: '#ef4444' }}>+0.51%</Text>}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card className="rs-glass-card" size="small">
            <Statistic
              title={<span style={{ color: '#8391a8' }}>Bitcoin (BTC)</span>}
              value={97850}
              precision={0}
              valueStyle={{ color: '#10b981', fontSize: 22 }}
              prefix={<ThunderboltOutlined />}
              suffix={<Text style={{ fontSize: 12, color: '#10b981' }}>+1.29%</Text>}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card className="rs-glass-card" size="small">
            <Statistic
              title={<span style={{ color: '#8391a8' }}>S&P 500</span>}
              value={indices.find(i => i.symbol === '^GSPC')?.value || 5998}
              precision={0}
              valueStyle={{ color: '#10b981', fontSize: 22 }}
              prefix={<GlobalOutlined />}
              suffix={<Text style={{ fontSize: 12, color: '#10b981' }}>+0.47%</Text>}
            />
          </Card>
        </Col>
      </Row>

      {/* Main Content Grid */}
      <Row gutter={[16, 16]}>
        {/* Market Heatmap / Top Movers */}
        <Col xs={24} lg={16}>
          <Card
            className="rs-glass-card"
            title={
              <Space>
                <FireOutlined style={{ color: '#f59e0b' }} />
                <Text strong style={{ color: '#e6edf6' }}>Mercado de Ações</Text>
              </Space>
            }
            extra={
              <Text style={{ color: '#64748b', cursor: 'pointer' }} onClick={() => navigate('/market')}>
                Ver todos →
              </Text>
            }
          >
            <Tabs
              defaultActiveKey="all"
              items={[
                {
                  key: 'all',
                  label: 'Todas',
                  children: (
                    <Table
                      dataSource={stocks.slice(0, 10)}
                      columns={stockColumns}
                      pagination={false}
                      rowKey="symbol"
                      size="small"
                      onRow={(record) => ({
                        onClick: () => navigate(`/asset/${record.symbol}`),
                        style: { cursor: 'pointer' },
                      })}
                    />
                  ),
                },
                {
                  key: 'gainers',
                  label: <span style={{ color: '#10b981' }}>🔥 Maiores Altas</span>,
                  children: (
                    <Table
                      dataSource={topGainers}
                      columns={stockColumns}
                      pagination={false}
                      rowKey="symbol"
                      size="small"
                    />
                  ),
                },
                {
                  key: 'losers',
                  label: <span style={{ color: '#ef4444' }}>📉 Maiores Baixas</span>,
                  children: (
                    <Table
                      dataSource={topLosers}
                      columns={stockColumns}
                      pagination={false}
                      rowKey="symbol"
                      size="small"
                    />
                  ),
                },
              ]}
            />
          </Card>
        </Col>

        {/* Right Sidebar - News & Crypto */}
        <Col xs={24} lg={8}>
          {/* Crypto Quick View */}
          <Card
            className="rs-glass-card"
            title={
              <Space>
                <ThunderboltOutlined style={{ color: '#f59e0b' }} />
                <Text strong style={{ color: '#e6edf6' }}>Crypto</Text>
              </Space>
            }
            size="small"
            style={{ marginBottom: 16 }}
          >
            {cryptos.slice(0, 6).map((crypto) => (
              <div
                key={crypto.id}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '8px 0',
                  borderBottom: '1px solid rgba(30,41,59,0.5)',
                  cursor: 'pointer',
                }}
                onClick={() => navigate(`/asset/${crypto.id}`)}
              >
                <Space>
                  <Text strong style={{ color: '#e6edf6', textTransform: 'uppercase' }}>
                    {crypto.symbol}
                  </Text>
                  <Text style={{ color: '#64748b', fontSize: 12 }}>{crypto.name}</Text>
                </Space>
                <Space direction="vertical" align="end" size={0}>
                  <Text strong style={{ color: '#e6edf6' }}>
                    ${crypto.current_price.toLocaleString()}
                  </Text>
                  <Text style={{
                    color: getChangeColor(crypto.price_change_percentage_24h),
                    fontSize: 12,
                    fontWeight: 600,
                  }}>
                    {formatPercent(crypto.price_change_percentage_24h)}
                  </Text>
                </Space>
              </div>
            ))}
          </Card>

          {/* News Feed */}
          <Card
            className="rs-glass-card"
            title={
              <Space>
                <ReadOutlined style={{ color: '#3b82f6' }} />
                <Text strong style={{ color: '#e6edf6' }}>Notícias</Text>
              </Space>
            }
            extra={
              <Text style={{ color: '#64748b', cursor: 'pointer' }} onClick={() => navigate('/news')}>
                Ver todas →
              </Text>
            }
            size="small"
          >
            {news.slice(0, 5).map((article) => (
              <div
                key={article.id}
                className="news-card"
                style={{ marginBottom: 8, padding: 12 }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                  <Tag
                    color={
                      article.sentiment === 'positive' ? 'green' :
                      article.sentiment === 'negative' ? 'red' : 'default'
                    }
                    style={{ fontSize: 10 }}
                  >
                    {article.category}
                  </Tag>
                  <Tooltip title={article.publishedAt}>
                    <Text style={{ color: '#64748b', fontSize: 11 }}>
                      <ClockCircleOutlined /> {timeAgo(article.publishedAt)}
                    </Text>
                  </Tooltip>
                </div>
                <Text style={{ color: '#e6edf6', fontSize: 13, fontWeight: 500, lineHeight: '1.4' }}>
                  {article.title}
                </Text>
                <div style={{ marginTop: 4 }}>
                  <Text style={{ color: '#64748b', fontSize: 11 }}>{article.source}</Text>
                  {article.relatedSymbols?.slice(0, 3).map(s => (
                    <Tag key={s} style={{ fontSize: 10, margin: '0 0 0 4px' }} color="blue">{s}</Tag>
                  ))}
                </div>
              </div>
            ))}
          </Card>
        </Col>
      </Row>

      {/* Commodities Row */}
      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        <Col span={24}>
          <Card
            className="rs-glass-card"
            title={
              <Space>
                <GlobalOutlined style={{ color: '#f59e0b' }} />
                <Text strong style={{ color: '#e6edf6' }}>Commodities</Text>
              </Space>
            }
            size="small"
          >
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
              {commodities.map((c) => (
                <div
                  key={c.symbol}
                  className="market-card"
                  style={{ flex: '1 1 140px', minWidth: 140, maxWidth: 200 }}
                  onClick={() => navigate(`/asset/${c.symbol}`)}
                >
                  <Text style={{ color: '#8391a8', fontSize: 11 }}>{c.name}</Text>
                  <div style={{ marginTop: 4 }}>
                    <Text strong style={{ color: '#e6edf6', fontSize: 16 }}>
                      ${c.price.toLocaleString()}
                    </Text>
                  </div>
                  <Text style={{ color: getChangeColor(c.changePercent), fontSize: 12, fontWeight: 600 }}>
                    {c.changePercent >= 0 ? '▲' : '▼'} {formatPercent(c.changePercent)}
                  </Text>
                </div>
              ))}
            </div>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

