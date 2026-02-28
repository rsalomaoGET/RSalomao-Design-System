import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import { Card, Row, Col, Space, Typography, Tag, Button, Descriptions, Tabs, Statistic, Segmented } from 'antd';
import {
  ArrowUpOutlined,
  ArrowDownOutlined,
  StarOutlined,
  StarFilled,
  LineChartOutlined,
  BarChartOutlined,
  DotChartOutlined,
  InfoCircleOutlined,
} from '@ant-design/icons';
import { createChart, ColorType } from 'lightweight-charts';
import { fetchStockHistory, fetchCryptoHistory } from '../services/api';
import { useWatchlistStore } from '../services/store';
import {
  calculateSMA,
  calculateRSI,
  calculateMACD,
  calculateBollingerBands,
} from '../utils/calculations';
import { formatCurrency, formatPercent, formatCompactNumber, getChangeColor } from '../utils/format';
import type { HistoricalDataPoint, TimeRange } from '../types/market';

const { Title, Text } = Typography;

const TIME_RANGES: { key: TimeRange; label: string; days: number }[] = [
  { key: '1W', label: '1S', days: 7 },
  { key: '1M', label: '1M', days: 30 },
  { key: '3M', label: '3M', days: 90 },
  { key: '6M', label: '6M', days: 180 },
  { key: '1Y', label: '1A', days: 365 },
  { key: '5Y', label: '5A', days: 1825 },
];

const STOCK_INFO: Record<string, { name: string; sector: string; exchange: string }> = {
  'PETR4': { name: 'Petrobras PN', sector: 'Energia', exchange: 'B3' },
  'VALE3': { name: 'Vale ON', sector: 'Mineração', exchange: 'B3' },
  'ITUB4': { name: 'Itaú Unibanco PN', sector: 'Financeiro', exchange: 'B3' },
  'BBDC4': { name: 'Bradesco PN', sector: 'Financeiro', exchange: 'B3' },
  'WEGE3': { name: 'WEG ON', sector: 'Industrial', exchange: 'B3' },
  'ABEV3': { name: 'Ambev ON', sector: 'Consumo', exchange: 'B3' },
  'AAPL': { name: 'Apple Inc', sector: 'Tech', exchange: 'NASDAQ' },
  'MSFT': { name: 'Microsoft Corp', sector: 'Tech', exchange: 'NASDAQ' },
  'GOOGL': { name: 'Alphabet Inc', sector: 'Tech', exchange: 'NASDAQ' },
  'NVDA': { name: 'NVIDIA Corp', sector: 'Tech', exchange: 'NASDAQ' },
  'bitcoin': { name: 'Bitcoin', sector: 'Crypto', exchange: 'Global' },
  'ethereum': { name: 'Ethereum', sector: 'Crypto', exchange: 'Global' },
  'solana': { name: 'Solana', sector: 'Crypto', exchange: 'Global' },
};

export const AssetDetail: React.FC = () => {
  const { symbol } = useParams<{ symbol: string }>();
  const chartContainerRef = useRef<HTMLDivElement>(null);
  const { isInWatchlist, addItem, removeItem } = useWatchlistStore();

  const [data, setData] = useState<HistoricalDataPoint[]>([]);
  const [timeRange, setTimeRange] = useState<TimeRange>('6M');
  const [chartType, setChartType] = useState<string>('candlestick');
  const [showSMA, setShowSMA] = useState(true);
  const [showBollinger, setShowBollinger] = useState(false);

  const info = STOCK_INFO[symbol || ''] || { name: symbol || '', sector: 'N/A', exchange: 'N/A' };
  const isCrypto = ['bitcoin', 'ethereum', 'solana', 'binancecoin', 'ripple', 'cardano', 'dogecoin', 'polkadot'].includes(symbol || '');

  const loadData = useCallback(async () => {
    const range = TIME_RANGES.find(r => r.key === timeRange);
    const days = range?.days || 180;

    if (isCrypto) {
      const result = await fetchCryptoHistory(symbol!, days);
      setData(result);
    } else {
      setData(fetchStockHistory(symbol!, days));
    }
  }, [symbol, timeRange, isCrypto]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useEffect(() => {
    if (!chartContainerRef.current || data.length === 0) return;

    const container = chartContainerRef.current;
    container.innerHTML = '';

    const chart = createChart(container, {
      layout: {
        background: { type: ColorType.Solid, color: 'transparent' },
        textColor: '#8391a8',
        fontFamily: 'system-ui',
      },
      grid: {
        vertLines: { color: 'rgba(30, 41, 59, 0.5)' },
        horzLines: { color: 'rgba(30, 41, 59, 0.5)' },
      },
      crosshair: {
        mode: 0,
        vertLine: { color: 'rgba(45, 212, 191, 0.3)', width: 1, style: 2 },
        horzLine: { color: 'rgba(45, 212, 191, 0.3)', width: 1, style: 2 },
      },
      rightPriceScale: {
        borderColor: '#1e293b',
      },
      timeScale: {
        borderColor: '#1e293b',
        timeVisible: false,
      },
      width: container.clientWidth,
      height: 420,
    });

    if (chartType === 'candlestick') {
      const candleSeries = chart.addCandlestickSeries({
        upColor: '#10b981',
        downColor: '#ef4444',
        borderUpColor: '#10b981',
        borderDownColor: '#ef4444',
        wickUpColor: '#10b981',
        wickDownColor: '#ef4444',
      });
      candleSeries.setData(data.map(d => ({
        time: d.time,
        open: d.open,
        high: d.high,
        low: d.low,
        close: d.close,
      })));
    } else {
      const lineSeries = chart.addLineSeries({
        color: '#2dd4bf',
        lineWidth: 2,
      });
      lineSeries.setData(data.map(d => ({
        time: d.time,
        value: d.close,
      })));
    }

    // SMA overlay
    if (showSMA) {
      const closes = data.map(d => d.close);
      const sma20 = calculateSMA(closes, 20);
      const sma50 = calculateSMA(closes, 50);

      const sma20Series = chart.addLineSeries({
        color: '#f59e0b',
        lineWidth: 1,
        title: 'SMA 20',
      });
      sma20Series.setData(
        data.map((d, i) => ({ time: d.time, value: sma20[i] })).filter(d => !isNaN(d.value))
      );

      const sma50Series = chart.addLineSeries({
        color: '#3b82f6',
        lineWidth: 1,
        title: 'SMA 50',
      });
      sma50Series.setData(
        data.map((d, i) => ({ time: d.time, value: sma50[i] })).filter(d => !isNaN(d.value))
      );
    }

    // Bollinger Bands
    if (showBollinger) {
      const closes = data.map(d => d.close);
      const bb = calculateBollingerBands(closes);

      const upperSeries = chart.addLineSeries({
        color: 'rgba(139, 92, 246, 0.5)',
        lineWidth: 1,
        title: 'BB Upper',
      });
      upperSeries.setData(
        data.map((d, i) => ({ time: d.time, value: bb.upper[i] })).filter(d => !isNaN(d.value))
      );

      const lowerSeries = chart.addLineSeries({
        color: 'rgba(139, 92, 246, 0.5)',
        lineWidth: 1,
        title: 'BB Lower',
      });
      lowerSeries.setData(
        data.map((d, i) => ({ time: d.time, value: bb.lower[i] })).filter(d => !isNaN(d.value))
      );
    }

    // Volume
    const volumeSeries = chart.addHistogramSeries({
      priceFormat: { type: 'volume' },
      priceScaleId: 'volume',
    });
    chart.priceScale('volume').applyOptions({
      scaleMargins: { top: 0.85, bottom: 0 },
    });
    volumeSeries.setData(
      data.map(d => ({
        time: d.time,
        value: d.volume,
        color: d.close >= d.open ? 'rgba(16, 185, 129, 0.3)' : 'rgba(239, 68, 68, 0.3)',
      }))
    );

    chart.timeScale().fitContent();

    const handleResize = () => {
      chart.applyOptions({ width: container.clientWidth });
    };
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      chart.remove();
    };
  }, [data, chartType, showSMA, showBollinger]);

  if (!symbol) return null;

  const lastCandle = data[data.length - 1];
  const prevCandle = data[data.length - 2];
  const currentPrice = lastCandle?.close || 0;
  const priceChange = lastCandle && prevCandle ? lastCandle.close - prevCandle.close : 0;
  const priceChangePct = prevCandle ? (priceChange / prevCandle.close) * 100 : 0;
  const high52w = Math.max(...data.map(d => d.high));
  const low52w = Math.min(...data.map(d => d.low));
  const avgVolume = data.reduce((s, d) => s + d.volume, 0) / (data.length || 1);

  // Technical indicators from last values
  const closes = data.map(d => d.close);
  const rsiValues = calculateRSI(closes);
  const lastRSI = rsiValues[rsiValues.length - 1];
  const macdResult = calculateMACD(closes);
  const lastMACD = macdResult.macd[macdResult.macd.length - 1];
  const lastSignal = macdResult.signal[macdResult.signal.length - 1];

  const inWatchlist = isInWatchlist(symbol);

  return (
    <div className="slide-up">
      {/* Asset Header */}
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col span={24}>
          <Card className="rs-glass-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div>
                <Space align="center" size={12}>
                  <Title level={2} style={{ color: '#e6edf6', margin: 0 }}>
                    {symbol.toUpperCase()}
                  </Title>
                  <Tag color="blue">{info.exchange}</Tag>
                  <Tag color="cyan">{info.sector}</Tag>
                  <div
                    style={{ cursor: 'pointer' }}
                    onClick={() => {
                      if (inWatchlist) removeItem(symbol);
                      else addItem({ symbol, name: info.name, category: isCrypto ? 'crypto' : 'stocks', addedAt: new Date().toISOString() });
                    }}
                  >
                    {inWatchlist
                      ? <StarFilled style={{ color: '#f59e0b', fontSize: 20 }} />
                      : <StarOutlined style={{ color: '#64748b', fontSize: 20 }} />}
                  </div>
                </Space>
                <Text style={{ color: '#8391a8', display: 'block', marginTop: 4 }}>{info.name}</Text>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: 32, fontWeight: 700, color: '#e6edf6' }}>
                  {isCrypto ? `$${currentPrice.toLocaleString()}` : formatCurrency(currentPrice)}
                </div>
                <Space>
                  {priceChange >= 0
                    ? <ArrowUpOutlined style={{ color: '#10b981' }} />
                    : <ArrowDownOutlined style={{ color: '#ef4444' }} />}
                  <Text style={{ color: getChangeColor(priceChange), fontSize: 18, fontWeight: 600 }}>
                    {priceChange >= 0 ? '+' : ''}{priceChange.toFixed(2)} ({formatPercent(priceChangePct)})
                  </Text>
                </Space>
              </div>
            </div>
          </Card>
        </Col>
      </Row>

      {/* Chart */}
      <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
        <Col span={24}>
          <Card className="rs-glass-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <Space>
                <Segmented
                  options={TIME_RANGES.map(r => ({ label: r.label, value: r.key }))}
                  value={timeRange}
                  onChange={(val) => setTimeRange(val as TimeRange)}
                  style={{ background: 'rgba(255,255,255,0.05)' }}
                />
              </Space>
              <Space>
                <Button
                  size="small"
                  type={chartType === 'candlestick' ? 'primary' : 'default'}
                  icon={<BarChartOutlined />}
                  onClick={() => setChartType('candlestick')}
                >
                  Candle
                </Button>
                <Button
                  size="small"
                  type={chartType === 'line' ? 'primary' : 'default'}
                  icon={<LineChartOutlined />}
                  onClick={() => setChartType('line')}
                >
                  Linha
                </Button>
                <Button
                  size="small"
                  type={showSMA ? 'primary' : 'default'}
                  onClick={() => setShowSMA(!showSMA)}
                >
                  SMA
                </Button>
                <Button
                  size="small"
                  type={showBollinger ? 'primary' : 'default'}
                  onClick={() => setShowBollinger(!showBollinger)}
                >
                  BB
                </Button>
              </Space>
            </div>
            <div ref={chartContainerRef} style={{ width: '100%' }} />
          </Card>
        </Col>
      </Row>

      {/* Stats & Indicators */}
      <Row gutter={[16, 16]}>
        <Col xs={24} md={12}>
          <Card
            className="rs-glass-card"
            title={<Space><InfoCircleOutlined style={{ color: '#2dd4bf' }} /><Text strong style={{ color: '#e6edf6' }}>Estatísticas</Text></Space>}
          >
            <Descriptions column={2} size="small" labelStyle={{ color: '#8391a8' }} contentStyle={{ color: '#e6edf6' }}>
              <Descriptions.Item label="Abertura">{lastCandle?.open.toFixed(2) || '—'}</Descriptions.Item>
              <Descriptions.Item label="Fechamento">{lastCandle?.close.toFixed(2) || '—'}</Descriptions.Item>
              <Descriptions.Item label="Máxima (dia)">{lastCandle?.high.toFixed(2) || '—'}</Descriptions.Item>
              <Descriptions.Item label="Mínima (dia)">{lastCandle?.low.toFixed(2) || '—'}</Descriptions.Item>
              <Descriptions.Item label="Máxima 52s">{high52w.toFixed(2)}</Descriptions.Item>
              <Descriptions.Item label="Mínima 52s">{low52w.toFixed(2)}</Descriptions.Item>
              <Descriptions.Item label="Vol. Médio">{formatCompactNumber(avgVolume)}</Descriptions.Item>
              <Descriptions.Item label="Volume">{formatCompactNumber(lastCandle?.volume || 0)}</Descriptions.Item>
            </Descriptions>
          </Card>
        </Col>

        <Col xs={24} md={12}>
          <Card
            className="rs-glass-card"
            title={<Space><DotChartOutlined style={{ color: '#2dd4bf' }} /><Text strong style={{ color: '#e6edf6' }}>Indicadores Técnicos</Text></Space>}
          >
            <Row gutter={[16, 16]}>
              <Col span={8}>
                <Statistic
                  title={<span style={{ color: '#8391a8' }}>RSI (14)</span>}
                  value={lastRSI}
                  precision={1}
                  valueStyle={{
                    color: lastRSI > 70 ? '#ef4444' : lastRSI < 30 ? '#10b981' : '#f59e0b',
                    fontSize: 20,
                  }}
                />
                <Tag color={lastRSI > 70 ? 'red' : lastRSI < 30 ? 'green' : 'gold'}>
                  {lastRSI > 70 ? 'Sobrecomprado' : lastRSI < 30 ? 'Sobrevendido' : 'Neutro'}
                </Tag>
              </Col>
              <Col span={8}>
                <Statistic
                  title={<span style={{ color: '#8391a8' }}>MACD</span>}
                  value={lastMACD}
                  precision={2}
                  valueStyle={{
                    color: lastMACD > lastSignal ? '#10b981' : '#ef4444',
                    fontSize: 20,
                  }}
                />
                <Tag color={lastMACD > lastSignal ? 'green' : 'red'}>
                  {lastMACD > lastSignal ? 'Compra' : 'Venda'}
                </Tag>
              </Col>
              <Col span={8}>
                <Statistic
                  title={<span style={{ color: '#8391a8' }}>Tendência</span>}
                  value={priceChangePct}
                  precision={2}
                  suffix="%"
                  valueStyle={{
                    color: priceChangePct > 0 ? '#10b981' : '#ef4444',
                    fontSize: 20,
                  }}
                />
                <Tag color={priceChangePct > 1 ? 'green' : priceChangePct < -1 ? 'red' : 'gold'}>
                  {priceChangePct > 1 ? 'Alta' : priceChangePct < -1 ? 'Baixa' : 'Lateral'}
                </Tag>
              </Col>
            </Row>
          </Card>
        </Col>
      </Row>
    </div>
  );
};
