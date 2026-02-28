import React, { useState, useEffect } from 'react';
import { Card, Table, Tabs, Input, Tag, Space, Typography, Button, Row, Col, Select } from 'antd';
import {
  SearchOutlined,
  StarOutlined,
  StarFilled,
  StockOutlined,
  ThunderboltOutlined,
  DollarOutlined,
  GoldOutlined,
  ArrowUpOutlined,
  ArrowDownOutlined,
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import {
  fetchStockQuotes,
  fetchCryptoMarket,
  fetchForexRates,
  fetchCommodities,
} from '../services/api';
import { useWatchlistStore } from '../services/store';
import { formatCurrency, formatPercent, formatCompactNumber, getChangeColor } from '../utils/format';
import type { Quote, CryptoQuote, ForexPair } from '../types/market';

const { Text, Title } = Typography;

export const MarketExplorer: React.FC = () => {
  const navigate = useNavigate();
  const { items: watchlist, addItem, removeItem, isInWatchlist } = useWatchlistStore();
  const [search, setSearch] = useState('');
  const [stocks, setStocks] = useState<Quote[]>([]);
  const [cryptos, setCryptos] = useState<CryptoQuote[]>([]);
  const [forex, setForex] = useState<ForexPair[]>([]);
  const [commodities, setCommodities] = useState<Quote[]>([]);
  const [sortBy, setSortBy] = useState<string>('name');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setStocks(fetchStockQuotes());
    setCommodities(fetchCommodities());
    try {
      const [cryptoData, forexData] = await Promise.all([
        fetchCryptoMarket(),
        fetchForexRates(),
      ]);
      setCryptos(cryptoData);
      setForex(forexData);
    } catch {
      // Fallback handled in service
    }
  };

  const toggleWatchlist = (symbol: string, name: string, category: string) => {
    if (isInWatchlist(symbol)) {
      removeItem(symbol);
    } else {
      addItem({ symbol, name, category: category as Quote['category'], addedAt: new Date().toISOString() });
    }
  };

  const filteredStocks = stocks.filter(s =>
    s.symbol.toLowerCase().includes(search.toLowerCase()) ||
    s.name.toLowerCase().includes(search.toLowerCase())
  );

  const stockColumns = [
    {
      title: '',
      width: 40,
      render: (_: unknown, record: Quote) => (
        <div onClick={(e) => { e.stopPropagation(); toggleWatchlist(record.symbol, record.name, 'stocks'); }}>
          {isInWatchlist(record.symbol)
            ? <StarFilled style={{ color: '#f59e0b', cursor: 'pointer' }} />
            : <StarOutlined style={{ color: '#64748b', cursor: 'pointer' }} />}
        </div>
      ),
    },
    {
      title: 'Ativo',
      dataIndex: 'symbol',
      render: (symbol: string, record: Quote) => (
        <Space>
          <Text strong style={{ color: '#e6edf6' }}>{symbol}</Text>
          <Text style={{ color: '#64748b', fontSize: 12 }}>{record.name}</Text>
        </Space>
      ),
    },
    {
      title: 'Preço',
      dataIndex: 'price',
      align: 'right' as const,
      sorter: (a: Quote, b: Quote) => a.price - b.price,
      render: (price: number) => <Text strong style={{ color: '#e6edf6' }}>{formatCurrency(price)}</Text>,
    },
    {
      title: 'Variação',
      dataIndex: 'changePercent',
      align: 'right' as const,
      sorter: (a: Quote, b: Quote) => a.changePercent - b.changePercent,
      render: (pct: number) => (
        <Space>
          {pct >= 0 ? <ArrowUpOutlined style={{ color: '#10b981' }} /> : <ArrowDownOutlined style={{ color: '#ef4444' }} />}
          <Text style={{ color: getChangeColor(pct), fontWeight: 600 }}>{formatPercent(pct)}</Text>
        </Space>
      ),
    },
    {
      title: 'Volume',
      dataIndex: 'volume',
      align: 'right' as const,
      sorter: (a: Quote, b: Quote) => a.volume - b.volume,
      render: (vol: number) => <Text style={{ color: '#8391a8' }}>{formatCompactNumber(vol)}</Text>,
    },
    {
      title: 'Market Cap',
      dataIndex: 'marketCap',
      align: 'right' as const,
      sorter: (a: Quote, b: Quote) => (a.marketCap || 0) - (b.marketCap || 0),
      render: (mc: number) => <Text style={{ color: '#8391a8' }}>{mc ? formatCompactNumber(mc) : '—'}</Text>,
    },
  ];

  const cryptoColumns = [
    {
      title: '',
      width: 40,
      render: (_: unknown, record: CryptoQuote) => (
        <div onClick={(e) => { e.stopPropagation(); toggleWatchlist(record.id, record.name, 'crypto'); }}>
          {isInWatchlist(record.id)
            ? <StarFilled style={{ color: '#f59e0b', cursor: 'pointer' }} />
            : <StarOutlined style={{ color: '#64748b', cursor: 'pointer' }} />}
        </div>
      ),
    },
    {
      title: '#',
      width: 50,
      render: (_: unknown, __: unknown, index: number) => <Text style={{ color: '#64748b' }}>{index + 1}</Text>,
    },
    {
      title: 'Moeda',
      dataIndex: 'name',
      render: (name: string, record: CryptoQuote) => (
        <Space>
          <Text strong style={{ color: '#e6edf6' }}>{record.symbol.toUpperCase()}</Text>
          <Text style={{ color: '#64748b', fontSize: 12 }}>{name}</Text>
        </Space>
      ),
    },
    {
      title: 'Preço',
      dataIndex: 'current_price',
      align: 'right' as const,
      sorter: (a: CryptoQuote, b: CryptoQuote) => a.current_price - b.current_price,
      render: (price: number) => <Text strong style={{ color: '#e6edf6' }}>${price.toLocaleString()}</Text>,
    },
    {
      title: '24h',
      dataIndex: 'price_change_percentage_24h',
      align: 'right' as const,
      sorter: (a: CryptoQuote, b: CryptoQuote) => a.price_change_percentage_24h - b.price_change_percentage_24h,
      render: (pct: number) => (
        <Text style={{ color: getChangeColor(pct), fontWeight: 600 }}>{formatPercent(pct)}</Text>
      ),
    },
    {
      title: 'Market Cap',
      dataIndex: 'market_cap',
      align: 'right' as const,
      sorter: (a: CryptoQuote, b: CryptoQuote) => a.market_cap - b.market_cap,
      render: (mc: number) => <Text style={{ color: '#8391a8' }}>${formatCompactNumber(mc)}</Text>,
    },
    {
      title: 'Volume 24h',
      dataIndex: 'total_volume',
      align: 'right' as const,
      render: (vol: number) => <Text style={{ color: '#8391a8' }}>${formatCompactNumber(vol)}</Text>,
    },
  ];

  const forexColumns = [
    {
      title: 'Par',
      dataIndex: 'pair',
      render: (pair: string) => <Text strong style={{ color: '#e6edf6' }}>{pair}</Text>,
    },
    {
      title: 'Taxa',
      dataIndex: 'rate',
      align: 'right' as const,
      render: (rate: number) => <Text strong style={{ color: '#e6edf6' }}>{rate.toFixed(4)}</Text>,
    },
    {
      title: 'Variação',
      dataIndex: 'changePercent',
      align: 'right' as const,
      render: (pct: number) => (
        <Text style={{ color: getChangeColor(pct), fontWeight: 600 }}>{formatPercent(pct)}</Text>
      ),
    },
    {
      title: 'Bid',
      dataIndex: 'bid',
      align: 'right' as const,
      render: (bid: number) => <Text style={{ color: '#8391a8' }}>{bid.toFixed(4)}</Text>,
    },
    {
      title: 'Ask',
      dataIndex: 'ask',
      align: 'right' as const,
      render: (ask: number) => <Text style={{ color: '#8391a8' }}>{ask.toFixed(4)}</Text>,
    },
  ];

  return (
    <div className="slide-up">
      <div style={{ marginBottom: 24 }}>
        <Title level={3} style={{ color: '#e6edf6', margin: 0 }}>
          <StockOutlined style={{ marginRight: 8 }} />
          Explorador de Mercados
        </Title>
        <Text style={{ color: '#8391a8' }}>Explore ações, criptomoedas, câmbio e commodities</Text>
      </div>

      <Row gutter={16} style={{ marginBottom: 16 }}>
        <Col flex="auto">
          <Input
            prefix={<SearchOutlined style={{ color: '#64748b' }} />}
            placeholder="Buscar por nome ou símbolo..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid #1e293b', borderRadius: 8 }}
            allowClear
          />
        </Col>
      </Row>

      <Tabs
        defaultActiveKey="stocks"
        items={[
          {
            key: 'stocks',
            label: (
              <Space><StockOutlined />Ações ({filteredStocks.length})</Space>
            ),
            children: (
              <Card className="rs-glass-card">
                <Table
                  dataSource={filteredStocks}
                  columns={stockColumns}
                  rowKey="symbol"
                  size="small"
                  pagination={{ pageSize: 15, showSizeChanger: false }}
                  onRow={(record) => ({
                    onClick: () => navigate(`/asset/${record.symbol}`),
                    style: { cursor: 'pointer' },
                  })}
                />
              </Card>
            ),
          },
          {
            key: 'crypto',
            label: (
              <Space><ThunderboltOutlined />Cripto ({cryptos.length})</Space>
            ),
            children: (
              <Card className="rs-glass-card">
                <Table
                  dataSource={cryptos}
                  columns={cryptoColumns}
                  rowKey="id"
                  size="small"
                  pagination={{ pageSize: 15, showSizeChanger: false }}
                  onRow={(record) => ({
                    onClick: () => navigate(`/asset/${record.id}`),
                    style: { cursor: 'pointer' },
                  })}
                />
              </Card>
            ),
          },
          {
            key: 'forex',
            label: (
              <Space><DollarOutlined />Câmbio ({forex.length})</Space>
            ),
            children: (
              <Card className="rs-glass-card">
                <Table
                  dataSource={forex}
                  columns={forexColumns}
                  rowKey="pair"
                  size="small"
                  pagination={false}
                />
              </Card>
            ),
          },
          {
            key: 'commodities',
            label: (
              <Space><GoldOutlined />Commodities ({commodities.length})</Space>
            ),
            children: (
              <Card className="rs-glass-card">
                <Table
                  dataSource={commodities}
                  columns={stockColumns}
                  rowKey="symbol"
                  size="small"
                  pagination={false}
                  onRow={(record) => ({
                    onClick: () => navigate(`/asset/${record.symbol}`),
                    style: { cursor: 'pointer' },
                  })}
                />
              </Card>
            ),
          },
          {
            key: 'watchlist',
            label: (
              <Space><StarFilled style={{ color: '#f59e0b' }} />Watchlist ({watchlist.length})</Space>
            ),
            children: (
              <Card className="rs-glass-card">
                {watchlist.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: 40 }}>
                    <StarOutlined style={{ fontSize: 48, color: '#64748b' }} />
                    <div style={{ color: '#8391a8', marginTop: 16 }}>
                      Sua watchlist está vazia. Adicione ativos clicando na estrela.
                    </div>
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
                    {watchlist.map((item) => (
                      <div key={item.symbol} className="market-card" style={{ flex: '1 1 200px', maxWidth: 280 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <Space>
                            <StarFilled
                              style={{ color: '#f59e0b', cursor: 'pointer' }}
                              onClick={() => removeItem(item.symbol)}
                            />
                            <div>
                              <Text strong style={{ color: '#e6edf6' }}>{item.symbol}</Text>
                              <br />
                              <Text style={{ color: '#64748b', fontSize: 11 }}>{item.name}</Text>
                            </div>
                          </Space>
                          <Tag color={
                            item.category === 'stocks' ? 'blue' :
                            item.category === 'crypto' ? 'purple' :
                            item.category === 'forex' ? 'green' : 'gold'
                          }>
                            {item.category}
                          </Tag>
                        </div>
                        <Button
                          type="link"
                          size="small"
                          style={{ padding: 0, marginTop: 8, color: '#2dd4bf' }}
                          onClick={() => navigate(`/asset/${item.symbol}`)}
                        >
                          Ver detalhes →
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </Card>
            ),
          },
        ]}
      />
    </div>
  );
};
