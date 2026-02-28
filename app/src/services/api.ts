import axios from 'axios';
import type {
  CryptoQuote,
  HistoricalDataPoint,
  NewsArticle,
  MarketIndex,
  ForexPair,
  Quote,
} from '../types/market';

// ===== API Clients =====

const coingecko = axios.create({
  baseURL: 'https://api.coingecko.com/api/v3',
  timeout: 15000,
});

const exchangeRate = axios.create({
  baseURL: 'https://open.er-api.com/v6',
  timeout: 10000,
});

// ===== Mock Data Generator (for demo / rate-limit fallback) =====

function generateMockCandles(days: number, basePrice: number): HistoricalDataPoint[] {
  const data: HistoricalDataPoint[] = [];
  let price = basePrice;
  const now = new Date();

  for (let i = days; i >= 0; i--) {
    const date = new Date(now);
    date.setDate(date.getDate() - i);

    const volatility = 0.02;
    const change = (Math.random() - 0.48) * volatility * price;
    const open = price;
    const close = price + change;
    const high = Math.max(open, close) * (1 + Math.random() * 0.01);
    const low = Math.min(open, close) * (1 - Math.random() * 0.01);
    const volume = Math.floor(Math.random() * 10000000) + 1000000;

    data.push({
      time: date.toISOString().split('T')[0],
      open: +open.toFixed(2),
      high: +high.toFixed(2),
      low: +low.toFixed(2),
      close: +close.toFixed(2),
      volume,
    });

    price = close;
  }
  return data;
}

function generateMockQuote(symbol: string, name: string, category: string, basePrice: number): Quote {
  const change = (Math.random() - 0.45) * basePrice * 0.03;
  const price = basePrice + change;
  return {
    symbol,
    name,
    price: +price.toFixed(2),
    change: +change.toFixed(2),
    changePercent: +((change / basePrice) * 100).toFixed(2),
    high: +(price * 1.015).toFixed(2),
    low: +(price * 0.985).toFixed(2),
    open: +basePrice.toFixed(2),
    previousClose: +basePrice.toFixed(2),
    volume: Math.floor(Math.random() * 50000000),
    marketCap: Math.floor(price * (Math.random() * 1e9 + 1e8)),
    currency: category === 'crypto' ? 'USD' : category === 'forex' ? 'USD' : 'BRL',
    exchange: category === 'stocks' ? 'B3' : category === 'crypto' ? 'Global' : 'FOREX',
    category: category as Quote['category'],
    timestamp: Date.now(),
  };
}

// ===== Market Data =====

const STOCK_DATA: Record<string, { name: string; price: number }> = {
  'PETR4': { name: 'Petrobras PN', price: 36.80 },
  'VALE3': { name: 'Vale ON', price: 61.50 },
  'ITUB4': { name: 'Itaú Unibanco PN', price: 32.40 },
  'BBDC4': { name: 'Bradesco PN', price: 14.20 },
  'ABEV3': { name: 'Ambev ON', price: 12.90 },
  'WEGE3': { name: 'WEG ON', price: 38.70 },
  'MGLU3': { name: 'Magazine Luiza ON', price: 11.30 },
  'RENT3': { name: 'Localiza ON', price: 48.60 },
  'BBAS3': { name: 'Banco do Brasil ON', price: 27.80 },
  'SUZB3': { name: 'Suzano ON', price: 52.40 },
  'ELET3': { name: 'Eletrobras ON', price: 41.20 },
  'JBSS3': { name: 'JBS ON', price: 29.50 },
  'BPAC11': { name: 'BTG Pactual UNT', price: 33.10 },
  'RDOR3': { name: 'Rede D\'Or ON', price: 28.90 },
  'LREN3': { name: 'Lojas Renner ON', price: 15.40 },
  'AAPL': { name: 'Apple Inc', price: 227.50 },
  'MSFT': { name: 'Microsoft Corp', price: 415.20 },
  'GOOGL': { name: 'Alphabet Inc', price: 176.80 },
  'AMZN': { name: 'Amazon.com Inc', price: 198.30 },
  'NVDA': { name: 'NVIDIA Corp', price: 875.40 },
  'TSLA': { name: 'Tesla Inc', price: 248.60 },
  'META': { name: 'Meta Platforms', price: 512.30 },
};

const INDEX_DATA: MarketIndex[] = [
  { symbol: '^BVSP', name: 'IBOVESPA', value: 131250, change: 1250, changePercent: 0.96, region: 'Brasil' },
  { symbol: '^GSPC', name: 'S&P 500', value: 5998, change: 28, changePercent: 0.47, region: 'EUA' },
  { symbol: '^IXIC', name: 'NASDAQ', value: 19420, change: -42, changePercent: -0.22, region: 'EUA' },
  { symbol: '^DJI', name: 'Dow Jones', value: 43985, change: 185, changePercent: 0.42, region: 'EUA' },
  { symbol: '^N225', name: 'Nikkei 225', value: 38450, change: -120, changePercent: -0.31, region: 'Japão' },
  { symbol: '^FTSE', name: 'FTSE 100', value: 8290, change: 35, changePercent: 0.42, region: 'UK' },
  { symbol: '^GDAXI', name: 'DAX', value: 19380, change: 89, changePercent: 0.46, region: 'Alemanha' },
  { symbol: '^HSI', name: 'Hang Seng', value: 19840, change: -156, changePercent: -0.78, region: 'Hong Kong' },
];

const FOREX_DATA: ForexPair[] = [
  { pair: 'USD/BRL', base: 'USD', quote: 'BRL', rate: 5.87, change: 0.03, changePercent: 0.51, bid: 5.865, ask: 5.875 },
  { pair: 'EUR/BRL', base: 'EUR', quote: 'BRL', rate: 6.38, change: -0.02, changePercent: -0.31, bid: 6.375, ask: 6.385 },
  { pair: 'EUR/USD', base: 'EUR', quote: 'USD', rate: 1.0875, change: 0.0012, changePercent: 0.11, bid: 1.0873, ask: 1.0877 },
  { pair: 'GBP/USD', base: 'GBP', quote: 'USD', rate: 1.2680, change: -0.0025, changePercent: -0.20, bid: 1.2678, ask: 1.2682 },
  { pair: 'USD/JPY', base: 'USD', quote: 'JPY', rate: 154.25, change: 0.45, changePercent: 0.29, bid: 154.22, ask: 154.28 },
  { pair: 'BTC/USD', base: 'BTC', quote: 'USD', rate: 97850, change: 1250, changePercent: 1.29, bid: 97800, ask: 97900 },
];

const COMMODITY_DATA: Record<string, { name: string; price: number; unit: string }> = {
  'GC=F': { name: 'Ouro', price: 2645.30, unit: 'oz' },
  'SI=F': { name: 'Prata', price: 31.25, unit: 'oz' },
  'CL=F': { name: 'Petróleo WTI', price: 71.80, unit: 'bbl' },
  'BZ=F': { name: 'Petróleo Brent', price: 76.20, unit: 'bbl' },
  'NG=F': { name: 'Gás Natural', price: 3.42, unit: 'MMBtu' },
  'HG=F': { name: 'Cobre', price: 4.18, unit: 'lb' },
  'ZC=F': { name: 'Milho', price: 485.50, unit: 'bu' },
  'ZS=F': { name: 'Soja', price: 1012.75, unit: 'bu' },
  'KC=F': { name: 'Café', price: 248.60, unit: 'lb' },
};

// ===== API Functions =====

export async function fetchCryptoMarket(): Promise<CryptoQuote[]> {
  try {
    const { data } = await coingecko.get('/coins/markets', {
      params: {
        vs_currency: 'usd',
        order: 'market_cap_desc',
        per_page: 50,
        page: 1,
        sparkline: true,
        price_change_percentage: '24h',
      },
    });
    return data;
  } catch {
    // Fallback mock data
    return [
      { id: 'bitcoin', symbol: 'btc', name: 'Bitcoin', image: '', current_price: 97850, market_cap: 1920000000000, total_volume: 42000000000, price_change_24h: 1250, price_change_percentage_24h: 1.29, high_24h: 98500, low_24h: 96200, circulating_supply: 19600000 },
      { id: 'ethereum', symbol: 'eth', name: 'Ethereum', image: '', current_price: 3420, market_cap: 411000000000, total_volume: 18000000000, price_change_24h: -35, price_change_percentage_24h: -1.01, high_24h: 3490, low_24h: 3380, circulating_supply: 120000000 },
      { id: 'solana', symbol: 'sol', name: 'Solana', image: '', current_price: 198.50, market_cap: 92000000000, total_volume: 4500000000, price_change_24h: 5.20, price_change_percentage_24h: 2.69, high_24h: 202, low_24h: 192, circulating_supply: 463000000 },
      { id: 'binancecoin', symbol: 'bnb', name: 'BNB', image: '', current_price: 635, market_cap: 95000000000, total_volume: 1800000000, price_change_24h: 8, price_change_percentage_24h: 1.27, high_24h: 642, low_24h: 625, circulating_supply: 150000000 },
      { id: 'ripple', symbol: 'xrp', name: 'XRP', image: '', current_price: 2.35, market_cap: 134000000000, total_volume: 12000000000, price_change_24h: 0.15, price_change_percentage_24h: 6.82, high_24h: 2.42, low_24h: 2.18, circulating_supply: 57000000000 },
      { id: 'cardano', symbol: 'ada', name: 'Cardano', image: '', current_price: 1.05, market_cap: 37000000000, total_volume: 2100000000, price_change_24h: 0.03, price_change_percentage_24h: 2.94, high_24h: 1.08, low_24h: 1.01, circulating_supply: 35200000000 },
      { id: 'dogecoin', symbol: 'doge', name: 'Dogecoin', image: '', current_price: 0.395, market_cap: 58000000000, total_volume: 5200000000, price_change_24h: 0.012, price_change_percentage_24h: 3.13, high_24h: 0.41, low_24h: 0.38, circulating_supply: 147000000000 },
      { id: 'polkadot', symbol: 'dot', name: 'Polkadot', image: '', current_price: 8.75, market_cap: 12500000000, total_volume: 420000000, price_change_24h: -0.15, price_change_percentage_24h: -1.69, high_24h: 9.02, low_24h: 8.65, circulating_supply: 1430000000 },
    ];
  }
}

export async function fetchForexRates(): Promise<ForexPair[]> {
  try {
    const { data } = await exchangeRate.get('/latest/USD');
    const rates = data.rates;
    return [
      { pair: 'USD/BRL', base: 'USD', quote: 'BRL', rate: rates.BRL, change: (Math.random() - 0.5) * 0.1, changePercent: (Math.random() - 0.5) * 2, bid: rates.BRL - 0.005, ask: rates.BRL + 0.005 },
      { pair: 'EUR/BRL', base: 'EUR', quote: 'BRL', rate: rates.BRL / rates.EUR, change: (Math.random() - 0.5) * 0.1, changePercent: (Math.random() - 0.5) * 2, bid: rates.BRL / rates.EUR - 0.005, ask: rates.BRL / rates.EUR + 0.005 },
      { pair: 'EUR/USD', base: 'EUR', quote: 'USD', rate: 1 / rates.EUR, change: (Math.random() - 0.5) * 0.01, changePercent: (Math.random() - 0.5) * 1, bid: 1 / rates.EUR - 0.0002, ask: 1 / rates.EUR + 0.0002 },
      { pair: 'GBP/USD', base: 'GBP', quote: 'USD', rate: 1 / rates.GBP, change: (Math.random() - 0.5) * 0.01, changePercent: (Math.random() - 0.5) * 1, bid: 1 / rates.GBP - 0.0002, ask: 1 / rates.GBP + 0.0002 },
      { pair: 'USD/JPY', base: 'USD', quote: 'JPY', rate: rates.JPY, change: (Math.random() - 0.5) * 1, changePercent: (Math.random() - 0.5) * 0.5, bid: rates.JPY - 0.03, ask: rates.JPY + 0.03 },
    ];
  } catch {
    return FOREX_DATA;
  }
}

export async function fetchCryptoHistory(coinId: string, days: number): Promise<HistoricalDataPoint[]> {
  try {
    const { data } = await coingecko.get(`/coins/${coinId}/ohlc`, {
      params: { vs_currency: 'usd', days },
    });
    return data.map((d: number[]) => ({
      time: new Date(d[0]).toISOString().split('T')[0],
      open: d[1],
      high: d[2],
      low: d[3],
      close: d[4],
      volume: 0,
    }));
  } catch {
    const basePrice = coinId === 'bitcoin' ? 97850 : coinId === 'ethereum' ? 3420 : 100;
    return generateMockCandles(days, basePrice);
  }
}

export function fetchStockQuotes(): Quote[] {
  return Object.entries(STOCK_DATA).map(([symbol, info]) =>
    generateMockQuote(symbol, info.name, symbol.length <= 5 && symbol.match(/\d/) ? 'stocks' : 'stocks', info.price)
  );
}

export function fetchMarketIndices(): MarketIndex[] {
  return INDEX_DATA.map(idx => ({
    ...idx,
    change: idx.change + (Math.random() - 0.5) * 50,
    changePercent: idx.changePercent + (Math.random() - 0.5) * 0.3,
    value: idx.value + (Math.random() - 0.5) * 100,
  }));
}

export function fetchCommodities(): Quote[] {
  return Object.entries(COMMODITY_DATA).map(([symbol, info]) =>
    generateMockQuote(symbol, info.name, 'commodities', info.price)
  );
}

export function fetchStockHistory(symbol: string, days: number): HistoricalDataPoint[] {
  const stock = STOCK_DATA[symbol];
  return generateMockCandles(days, stock?.price || 100);
}

export function fetchForexHistory(pair: string, days: number): HistoricalDataPoint[] {
  const fx = FOREX_DATA.find(f => f.pair === pair);
  return generateMockCandles(days, fx?.rate || 5);
}

export function fetchCommodityHistory(symbol: string, days: number): HistoricalDataPoint[] {
  const commodity = COMMODITY_DATA[symbol];
  return generateMockCandles(days, commodity?.price || 100);
}

// ===== News =====

export function fetchFinancialNews(): NewsArticle[] {
  const now = new Date();
  return [
    {
      id: '1',
      title: 'IBOVESPA fecha em alta impulsionado por commodities e bancos',
      description: 'O principal índice da bolsa brasileira avançou 0,96% nesta sessão, com destaque para Petrobras e Vale que lideraram os ganhos do dia.',
      source: 'InfoMoney',
      url: '#',
      publishedAt: new Date(now.getTime() - 30 * 60000).toISOString(),
      category: 'Mercado',
      sentiment: 'positive',
      relatedSymbols: ['PETR4', 'VALE3', '^BVSP'],
    },
    {
      id: '2',
      title: 'Fed sinaliza manutenção da taxa de juros na próxima reunião',
      description: 'O Federal Reserve indicou que deve manter a taxa de juros inalterada, reforçando postura cautelosa diante de dados de inflação resilientes.',
      source: 'Bloomberg',
      url: '#',
      publishedAt: new Date(now.getTime() - 60 * 60000).toISOString(),
      category: 'Economia',
      sentiment: 'neutral',
      relatedSymbols: ['^GSPC', '^DJI'],
    },
    {
      id: '3',
      title: 'Bitcoin ultrapassa US$ 97 mil e renova máxima histórica',
      description: 'A maior criptomoeda do mundo atingiu novo recorde, impulsionada pela expectativa de aprovação de ETFs spot e fluxo institucional crescente.',
      source: 'CoinDesk',
      url: '#',
      publishedAt: new Date(now.getTime() - 120 * 60000).toISOString(),
      category: 'Cripto',
      sentiment: 'positive',
      relatedSymbols: ['BTC'],
    },
    {
      id: '4',
      title: 'Dólar sobe a R$ 5,87 com tensões geopolíticas e fluxo estrangeiro',
      description: 'A moeda americana voltou a se fortalecer contra o real, pressionada por saída de capital estrangeiro e incertezas sobre política fiscal doméstica.',
      source: 'Valor Econômico',
      url: '#',
      publishedAt: new Date(now.getTime() - 180 * 60000).toISOString(),
      category: 'Câmbio',
      sentiment: 'negative',
      relatedSymbols: ['USD/BRL'],
    },
    {
      id: '5',
      title: 'Petrobras anuncia dividendo extraordinário de R$ 4,5 bilhões',
      description: 'A estatal aprovará em assembleia distribuição de dividendos adicionais aos acionistas, elevando o yield anual para 12%.',
      source: 'Exame',
      url: '#',
      publishedAt: new Date(now.getTime() - 240 * 60000).toISOString(),
      category: 'Empresas',
      sentiment: 'positive',
      relatedSymbols: ['PETR4'],
    },
    {
      id: '6',
      title: 'NVIDIA supera expectativas com receita recorde de datacenter',
      description: 'A fabricante de GPUs reportou crescimento de 94% na receita trimestral, com destaque para a demanda por chips de inteligência artificial.',
      source: 'Reuters',
      url: '#',
      publishedAt: new Date(now.getTime() - 360 * 60000).toISOString(),
      category: 'Tech',
      sentiment: 'positive',
      relatedSymbols: ['NVDA'],
    },
    {
      id: '7',
      title: 'Selic deve permanecer em 13,25% segundo ata do Copom',
      description: 'O Comitê de Política Monetária sinalizou manutenção da taxa básica de juros, aguardando convergência da inflação para a meta.',
      source: 'Banco Central',
      url: '#',
      publishedAt: new Date(now.getTime() - 480 * 60000).toISOString(),
      category: 'Economia',
      sentiment: 'neutral',
      relatedSymbols: [],
    },
    {
      id: '8',
      title: 'Ouro atinge US$ 2.645 com aumento da demanda por proteção',
      description: 'O metal precioso se valoriza com investidores buscando proteção contra incertezas macroeconômicas e tensões globais.',
      source: 'Financial Times',
      url: '#',
      publishedAt: new Date(now.getTime() - 600 * 60000).toISOString(),
      category: 'Commodities',
      sentiment: 'positive',
      relatedSymbols: ['GC=F'],
    },
  ];
}
