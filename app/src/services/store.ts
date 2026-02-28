import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type {
  WatchlistItem,
  PortfolioPosition,
  MarketCategory,
} from '../types/market';

// ===== Watchlist Store =====

interface WatchlistState {
  items: WatchlistItem[];
  addItem: (item: WatchlistItem) => void;
  removeItem: (symbol: string) => void;
  isInWatchlist: (symbol: string) => boolean;
}

export const useWatchlistStore = create<WatchlistState>()(
  persist(
    (set, get) => ({
      items: [
        { symbol: 'PETR4', name: 'Petrobras PN', category: 'stocks', addedAt: new Date().toISOString() },
        { symbol: 'VALE3', name: 'Vale ON', category: 'stocks', addedAt: new Date().toISOString() },
        { symbol: 'bitcoin', name: 'Bitcoin', category: 'crypto', addedAt: new Date().toISOString() },
        { symbol: 'USD/BRL', name: 'Dólar/Real', category: 'forex', addedAt: new Date().toISOString() },
      ],
      addItem: (item) =>
        set((state) => ({
          items: state.items.some((i) => i.symbol === item.symbol)
            ? state.items
            : [...state.items, item],
        })),
      removeItem: (symbol) =>
        set((state) => ({
          items: state.items.filter((i) => i.symbol !== symbol),
        })),
      isInWatchlist: (symbol) => get().items.some((i) => i.symbol === symbol),
    }),
    { name: 'rs-watchlist' }
  )
);

// ===== Portfolio Store =====

interface PortfolioState {
  positions: PortfolioPosition[];
  addPosition: (position: Omit<PortfolioPosition, 'id' | 'currentValue' | 'pnl' | 'pnlPercent'>) => void;
  removePosition: (id: string) => void;
  updatePrice: (symbol: string, price: number) => void;
  getTotalValue: () => number;
  getTotalPnl: () => number;
  getAllocationByCategory: () => Record<MarketCategory, number>;
}

export const usePortfolioStore = create<PortfolioState>()(
  persist(
    (set, get) => ({
      positions: [
        {
          id: '1',
          symbol: 'PETR4',
          name: 'Petrobras PN',
          category: 'stocks',
          quantity: 200,
          avgPrice: 34.50,
          currentPrice: 36.80,
          totalCost: 6900,
          currentValue: 7360,
          pnl: 460,
          pnlPercent: 6.67,
          addedAt: '2024-06-15',
        },
        {
          id: '2',
          symbol: 'VALE3',
          name: 'Vale ON',
          category: 'stocks',
          quantity: 100,
          avgPrice: 58.20,
          currentPrice: 61.50,
          totalCost: 5820,
          currentValue: 6150,
          pnl: 330,
          pnlPercent: 5.67,
          addedAt: '2024-07-20',
        },
        {
          id: '3',
          symbol: 'bitcoin',
          name: 'Bitcoin',
          category: 'crypto',
          quantity: 0.05,
          avgPrice: 65000,
          currentPrice: 97850,
          totalCost: 3250,
          currentValue: 4892.50,
          pnl: 1642.50,
          pnlPercent: 50.54,
          addedAt: '2024-03-10',
        },
        {
          id: '4',
          symbol: 'ITUB4',
          name: 'Itaú Unibanco PN',
          category: 'stocks',
          quantity: 300,
          avgPrice: 29.80,
          currentPrice: 32.40,
          totalCost: 8940,
          currentValue: 9720,
          pnl: 780,
          pnlPercent: 8.72,
          addedAt: '2024-04-05',
        },
        {
          id: '5',
          symbol: 'WEGE3',
          name: 'WEG ON',
          category: 'stocks',
          quantity: 150,
          avgPrice: 35.40,
          currentPrice: 38.70,
          totalCost: 5310,
          currentValue: 5805,
          pnl: 495,
          pnlPercent: 9.32,
          addedAt: '2024-08-12',
        },
      ],
      addPosition: (pos) =>
        set((state) => ({
          positions: [
            ...state.positions,
            {
              ...pos,
              id: Date.now().toString(),
              currentValue: pos.quantity * pos.currentPrice,
              pnl: pos.quantity * (pos.currentPrice - pos.avgPrice),
              pnlPercent: ((pos.currentPrice - pos.avgPrice) / pos.avgPrice) * 100,
            },
          ],
        })),
      removePosition: (id) =>
        set((state) => ({
          positions: state.positions.filter((p) => p.id !== id),
        })),
      updatePrice: (symbol, price) =>
        set((state) => ({
          positions: state.positions.map((p) =>
            p.symbol === symbol
              ? {
                  ...p,
                  currentPrice: price,
                  currentValue: p.quantity * price,
                  pnl: p.quantity * (price - p.avgPrice),
                  pnlPercent: ((price - p.avgPrice) / p.avgPrice) * 100,
                }
              : p
          ),
        })),
      getTotalValue: () => get().positions.reduce((sum, p) => sum + p.currentValue, 0),
      getTotalPnl: () => get().positions.reduce((sum, p) => sum + p.pnl, 0),
      getAllocationByCategory: () => {
        const total = get().getTotalValue();
        const allocation: Record<string, number> = {};
        for (const p of get().positions) {
          allocation[p.category] = (allocation[p.category] || 0) + p.currentValue / total;
        }
        return allocation as Record<MarketCategory, number>;
      },
    }),
    { name: 'rs-portfolio' }
  )
);

// ===== App Settings Store =====

interface AppState {
  sidebarCollapsed: boolean;
  refreshInterval: number;
  toggleSidebar: () => void;
  setRefreshInterval: (ms: number) => void;
}

export const useAppStore = create<AppState>()((set) => ({
  sidebarCollapsed: false,
  refreshInterval: 30000,
  toggleSidebar: () => set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),
  setRefreshInterval: (ms) => set({ refreshInterval: ms }),
}));
