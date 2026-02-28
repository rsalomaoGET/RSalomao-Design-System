// ===== Core Market Types =====

export type MarketCategory = 'stocks' | 'crypto' | 'forex' | 'commodities' | 'indices' | 'fixed-income';

export type TimeRange = '1D' | '1W' | '1M' | '3M' | '6M' | '1Y' | '5Y' | 'MAX';

export type ChartType = 'candlestick' | 'line' | 'area';

export interface Quote {
  symbol: string;
  name: string;
  price: number;
  change: number;
  changePercent: number;
  high: number;
  low: number;
  open: number;
  previousClose: number;
  volume: number;
  marketCap?: number;
  currency: string;
  exchange: string;
  category: MarketCategory;
  timestamp: number;
}

export interface HistoricalDataPoint {
  time: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface SimpleDataPoint {
  time: string;
  value: number;
}

export interface MarketIndex {
  symbol: string;
  name: string;
  value: number;
  change: number;
  changePercent: number;
  region: string;
}

export interface CryptoQuote {
  id: string;
  symbol: string;
  name: string;
  image: string;
  current_price: number;
  market_cap: number;
  total_volume: number;
  price_change_24h: number;
  price_change_percentage_24h: number;
  high_24h: number;
  low_24h: number;
  circulating_supply: number;
  sparkline_in_7d?: { price: number[] };
}

export interface ForexPair {
  pair: string;
  base: string;
  quote: string;
  rate: number;
  change: number;
  changePercent: number;
  bid: number;
  ask: number;
}

export interface NewsArticle {
  id: string;
  title: string;
  description: string;
  source: string;
  url: string;
  imageUrl?: string;
  publishedAt: string;
  category: string;
  sentiment?: 'positive' | 'negative' | 'neutral';
  relatedSymbols?: string[];
}

export interface TechnicalIndicator {
  name: string;
  value: number;
  signal: 'buy' | 'sell' | 'neutral';
}

export interface AssetStats {
  peRatio?: number;
  eps?: number;
  dividend?: number;
  dividendYield?: number;
  beta?: number;
  week52High: number;
  week52Low: number;
  avgVolume: number;
  marketCap: number;
  sharesOutstanding?: number;
}

// ===== Portfolio Types =====

export interface PortfolioPosition {
  id: string;
  symbol: string;
  name: string;
  category: MarketCategory;
  quantity: number;
  avgPrice: number;
  currentPrice: number;
  totalCost: number;
  currentValue: number;
  pnl: number;
  pnlPercent: number;
  addedAt: string;
}

export interface Portfolio {
  id: string;
  name: string;
  positions: PortfolioPosition[];
  totalValue: number;
  totalCost: number;
  totalPnl: number;
  totalPnlPercent: number;
  createdAt: string;
}

// ===== Watchlist Types =====

export interface WatchlistItem {
  symbol: string;
  name: string;
  category: MarketCategory;
  addedAt: string;
}

// ===== Analytics Types =====

export interface CorrelationPair {
  assetA: string;
  assetB: string;
  correlation: number;
}

export interface RiskMetrics {
  volatility: number;
  beta: number;
  sharpeRatio: number;
  maxDrawdown: number;
  var95: number;
}

export interface ProjectionResult {
  dates: string[];
  projected: number[];
  upperBound: number[];
  lowerBound: number[];
  method: string;
  confidence: number;
}
