import { useState, useEffect } from 'react';
import { Stock } from '@/types/stock';

const WATCHLIST_KEY = 'stocks_watchlist';
const MAX_WATCHLIST_SIZE = 25;

export const useWatchlist = () => {
  const [watchlist, setWatchlist] = useState<Stock[]>([]);

  // Load watchlist from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem(WATCHLIST_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setWatchlist(parsed);
      } catch (err) {
        console.error('Error loading watchlist:', err);
      }
    }
  }, []);

  // Save to localStorage whenever watchlist changes
  useEffect(() => {
    localStorage.setItem(WATCHLIST_KEY, JSON.stringify(watchlist));
  }, [watchlist]);

  const addToWatchlist = (stock: Stock) => {
    if (watchlist.length >= MAX_WATCHLIST_SIZE) {
      throw new Error(`Watchlist is full. Maximum ${MAX_WATCHLIST_SIZE} stocks allowed.`);
    }
    
    if (watchlist.some(s => s.symbol === stock.symbol)) {
      throw new Error('Stock is already in watchlist');
    }

    setWatchlist(prev => [...prev, stock]);
  };

  const removeFromWatchlist = (symbol: string) => {
    setWatchlist(prev => prev.filter(stock => stock.symbol !== symbol));
  };

  const updateStock = (updatedStock: Stock) => {
    setWatchlist(prev => 
      prev.map(stock => 
        stock.symbol === updatedStock.symbol ? updatedStock : stock
      )
    );
  };

  const isInWatchlist = (symbol: string) => {
    return watchlist.some(stock => stock.symbol === symbol);
  };

  const clearWatchlist = () => {
    setWatchlist([]);
  };

  return {
    watchlist,
    addToWatchlist,
    removeFromWatchlist,
    updateStock,
    isInWatchlist,
    clearWatchlist,
    maxSize: MAX_WATCHLIST_SIZE,
    currentSize: watchlist.length
  };
};