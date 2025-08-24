import { useState, useCallback } from 'react';
import { Stock, StockQuote, StockSearch, TimeSeriesDaily, HistoricalDataPoint } from '@/types/stock';

const ALPHA_VANTAGE_API_KEY = '1N1824SRYPKC6NW3';
const BASE_URL = 'https://www.alphavantage.co/query';

// Cache management
const cache = new Map<string, { data: any; timestamp: number }>();
const CACHE_DURATION = 60000; // 1 minute cache

const getCachedData = (key: string) => {
  const cached = cache.get(key);
  if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
    return cached.data;
  }
  return null;
};

const setCachedData = (key: string, data: any) => {
  cache.set(key, { data, timestamp: Date.now() });
};

export const useStockData = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const searchStocks = useCallback(async (query: string): Promise<StockSearch['bestMatches']> => {
    const cacheKey = `search_${query}`;
    const cached = getCachedData(cacheKey);
    if (cached) return cached;

    setLoading(true);
    setError(null);
    try {
      const response = await fetch(
        `${BASE_URL}?function=SYMBOL_SEARCH&keywords=${query}&apikey=${ALPHA_VANTAGE_API_KEY}`
      );
      const data: StockSearch = await response.json();
      
      if (data.bestMatches) {
        setCachedData(cacheKey, data.bestMatches);
        return data.bestMatches;
      }
      return [];
    } catch (err) {
      console.error('Error searching stocks:', err);
      setError(err instanceof Error ? err.message : 'Failed to search for stocks');
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchStockQuote = useCallback(async (symbol: string): Promise<Stock | null> => {
    const cacheKey = `quote_${symbol}`;
    const cached = getCachedData(cacheKey);
    if (cached) return cached;

    setLoading(true);
    setError(null);

    try {
      const response = await fetch(
        `${BASE_URL}?function=GLOBAL_QUOTE&symbol=${symbol}&apikey=${ALPHA_VANTAGE_API_KEY}`
      );
      const data: StockQuote = await response.json();

      if (data['Global Quote'] && data['Global Quote']['01. symbol']) {
        const quote = data['Global Quote'];
        const stock: Stock = {
          symbol: quote['01. symbol'],
          name: quote['01. symbol'], // Will be enhanced with company name
          price: parseFloat(quote['05. price']),
          change: parseFloat(quote['09. change']),
          changePercent: parseFloat(quote['10. change percent'].replace('%', '')),
          previousClose: parseFloat(quote['08. previous close']),
          open: parseFloat(quote['02. open']),
          high: parseFloat(quote['03. high']),
          low: parseFloat(quote['04. low']),
          volume: parseInt(quote['06. volume']),
          lastUpdate: quote['07. latest trading day']
        };
        
        setCachedData(cacheKey, stock);
        return stock;
      }
      
      throw new Error('Invalid response from API');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch stock data');
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchMultipleStocks = useCallback(async (symbols: string[]): Promise<Stock[]> => {
    const stocks: Stock[] = [];
    
    // Process in batches to respect rate limits
    for (const symbol of symbols) {
      try {
        const stock = await fetchStockQuote(symbol);
        if (stock) {
          stocks.push(stock);
        }
        // Small delay to avoid hitting rate limits
        await new Promise(resolve => setTimeout(resolve, 200));
      } catch (err) {
        console.error(`Error fetching ${symbol}:`, err);
      }
    }
    
    return stocks;
  }, [fetchStockQuote]);

  const fetchHistoricalData = useCallback(async (symbol: string): Promise<HistoricalDataPoint[]> => {
    const cacheKey = `historical_${symbol}`;
    const cached = getCachedData(cacheKey);
    if (cached) return cached;

    setLoading(true);
    setError(null);

    try {
      const response = await fetch(
        `${BASE_URL}?function=TIME_SERIES_DAILY&symbol=${symbol}&apikey=${ALPHA_VANTAGE_API_KEY}`
      );
      const data: TimeSeriesDaily = await response.json();

      if (data['Time Series (Daily)']) {
        const timeSeries = data['Time Series (Daily)'];
        const historicalData: HistoricalDataPoint[] = Object.entries(timeSeries)
          .map(([date, values]) => ({
            date,
            price: parseFloat(values['4. close']),
          }))
          .slice(0, 30) // Get last 30 days
          .reverse(); // Reverse to have dates in ascending order

        setCachedData(cacheKey, historicalData);
        return historicalData;
      }
      
      throw new Error('Invalid response from API for historical data');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch historical data');
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    loading,
    error,
    searchStocks,
    fetchStockQuote,
    fetchMultipleStocks,
    fetchHistoricalData,
  };
};
