import type { HistoricalDataPoint, ProjectionResult, RiskMetrics, CorrelationPair } from '../types/market';

// ===== Technical Indicators =====

export function calculateSMA(data: number[], period: number): number[] {
  const result: number[] = [];
  for (let i = 0; i < data.length; i++) {
    if (i < period - 1) {
      result.push(NaN);
      continue;
    }
    const sum = data.slice(i - period + 1, i + 1).reduce((a, b) => a + b, 0);
    result.push(sum / period);
  }
  return result;
}

export function calculateEMA(data: number[], period: number): number[] {
  const result: number[] = [];
  const multiplier = 2 / (period + 1);

  result.push(data[0]);
  for (let i = 1; i < data.length; i++) {
    const ema = (data[i] - result[i - 1]) * multiplier + result[i - 1];
    result.push(ema);
  }
  return result;
}

export function calculateRSI(data: number[], period = 14): number[] {
  const result: number[] = [];
  const gains: number[] = [];
  const losses: number[] = [];

  for (let i = 1; i < data.length; i++) {
    const change = data[i] - data[i - 1];
    gains.push(change > 0 ? change : 0);
    losses.push(change < 0 ? Math.abs(change) : 0);
  }

  for (let i = 0; i < data.length; i++) {
    if (i < period) {
      result.push(NaN);
      continue;
    }
    const avgGain = gains.slice(i - period, i).reduce((a, b) => a + b, 0) / period;
    const avgLoss = losses.slice(i - period, i).reduce((a, b) => a + b, 0) / period;

    if (avgLoss === 0) {
      result.push(100);
    } else {
      const rs = avgGain / avgLoss;
      result.push(100 - 100 / (1 + rs));
    }
  }
  return result;
}

export function calculateMACD(data: number[]): {
  macd: number[];
  signal: number[];
  histogram: number[];
} {
  const ema12 = calculateEMA(data, 12);
  const ema26 = calculateEMA(data, 26);
  const macd = ema12.map((v, i) => v - ema26[i]);
  const signal = calculateEMA(macd, 9);
  const histogram = macd.map((v, i) => v - signal[i]);
  return { macd, signal, histogram };
}

export function calculateBollingerBands(data: number[], period = 20, stdDev = 2): {
  upper: number[];
  middle: number[];
  lower: number[];
} {
  const sma = calculateSMA(data, period);
  const upper: number[] = [];
  const lower: number[] = [];

  for (let i = 0; i < data.length; i++) {
    if (i < period - 1) {
      upper.push(NaN);
      lower.push(NaN);
      continue;
    }
    const slice = data.slice(i - period + 1, i + 1);
    const mean = sma[i];
    const variance = slice.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / period;
    const std = Math.sqrt(variance);
    upper.push(mean + stdDev * std);
    lower.push(mean - stdDev * std);
  }

  return { upper, middle: sma, lower };
}

// ===== Risk Metrics =====

export function calculateVolatility(returns: number[]): number {
  const mean = returns.reduce((a, b) => a + b, 0) / returns.length;
  const variance = returns.reduce((sum, r) => sum + Math.pow(r - mean, 2), 0) / (returns.length - 1);
  return Math.sqrt(variance) * Math.sqrt(252); // Annualized
}

export function calculateReturns(prices: number[]): number[] {
  const returns: number[] = [];
  for (let i = 1; i < prices.length; i++) {
    returns.push((prices[i] - prices[i - 1]) / prices[i - 1]);
  }
  return returns;
}

export function calculateSharpeRatio(returns: number[], riskFreeRate = 0.1325): number {
  const mean = returns.reduce((a, b) => a + b, 0) / returns.length;
  const annualizedReturn = mean * 252;
  const volatility = calculateVolatility(returns);
  return volatility === 0 ? 0 : (annualizedReturn - riskFreeRate) / volatility;
}

export function calculateMaxDrawdown(prices: number[]): number {
  let maxPrice = prices[0];
  let maxDrawdown = 0;
  for (const price of prices) {
    if (price > maxPrice) maxPrice = price;
    const drawdown = (maxPrice - price) / maxPrice;
    if (drawdown > maxDrawdown) maxDrawdown = drawdown;
  }
  return maxDrawdown;
}

export function calculateBeta(assetReturns: number[], marketReturns: number[]): number {
  const n = Math.min(assetReturns.length, marketReturns.length);
  const meanAsset = assetReturns.slice(0, n).reduce((a, b) => a + b, 0) / n;
  const meanMarket = marketReturns.slice(0, n).reduce((a, b) => a + b, 0) / n;

  let covariance = 0;
  let marketVariance = 0;
  for (let i = 0; i < n; i++) {
    covariance += (assetReturns[i] - meanAsset) * (marketReturns[i] - meanMarket);
    marketVariance += Math.pow(marketReturns[i] - meanMarket, 2);
  }

  return marketVariance === 0 ? 1 : covariance / marketVariance;
}

export function calculateRiskMetrics(prices: number[], marketPrices?: number[]): RiskMetrics {
  const returns = calculateReturns(prices);
  const marketReturns = marketPrices ? calculateReturns(marketPrices) : returns;

  return {
    volatility: calculateVolatility(returns),
    beta: calculateBeta(returns, marketReturns),
    sharpeRatio: calculateSharpeRatio(returns),
    maxDrawdown: calculateMaxDrawdown(prices),
    var95: calculateVaR(returns, 0.95),
  };
}

function calculateVaR(returns: number[], confidence: number): number {
  const sorted = [...returns].sort((a, b) => a - b);
  const index = Math.floor((1 - confidence) * sorted.length);
  return Math.abs(sorted[index] || 0);
}

// ===== Correlation =====

export function calculateCorrelation(a: number[], b: number[]): number {
  const n = Math.min(a.length, b.length);
  const meanA = a.slice(0, n).reduce((s, v) => s + v, 0) / n;
  const meanB = b.slice(0, n).reduce((s, v) => s + v, 0) / n;

  let cov = 0, varA = 0, varB = 0;
  for (let i = 0; i < n; i++) {
    const da = a[i] - meanA;
    const db = b[i] - meanB;
    cov += da * db;
    varA += da * da;
    varB += db * db;
  }

  const denom = Math.sqrt(varA * varB);
  return denom === 0 ? 0 : cov / denom;
}

export function calculateCorrelationMatrix(assets: { symbol: string; returns: number[] }[]): CorrelationPair[] {
  const pairs: CorrelationPair[] = [];
  for (let i = 0; i < assets.length; i++) {
    for (let j = i + 1; j < assets.length; j++) {
      pairs.push({
        assetA: assets[i].symbol,
        assetB: assets[j].symbol,
        correlation: calculateCorrelation(assets[i].returns, assets[j].returns),
      });
    }
  }
  return pairs;
}

// ===== Projections =====

export function projectMovingAverage(
  data: HistoricalDataPoint[],
  days = 30,
  period = 20
): ProjectionResult {
  const closes = data.map(d => d.close);
  const returns = calculateReturns(closes);
  const volatility = calculateVolatility(returns);
  const dailyVol = volatility / Math.sqrt(252);

  const lastDate = new Date(data[data.length - 1].time);
  const lastPrice = closes[closes.length - 1];

  const sma = calculateSMA(closes, period);
  const lastSMA = sma[sma.length - 1];
  const trend = (lastPrice - lastSMA) / lastSMA;

  const dates: string[] = [];
  const projected: number[] = [];
  const upperBound: number[] = [];
  const lowerBound: number[] = [];

  let currentPrice = lastPrice;
  for (let i = 1; i <= days; i++) {
    const date = new Date(lastDate);
    date.setDate(date.getDate() + i);
    dates.push(date.toISOString().split('T')[0]);

    const drift = trend * 0.01;
    currentPrice = currentPrice * (1 + drift);
    projected.push(currentPrice);
    upperBound.push(currentPrice * (1 + dailyVol * Math.sqrt(i) * 1.96));
    lowerBound.push(currentPrice * (1 - dailyVol * Math.sqrt(i) * 1.96));
  }

  return {
    dates,
    projected,
    upperBound,
    lowerBound,
    method: `Projeção SMA(${period}) + Volatilidade`,
    confidence: 0.95,
  };
}
