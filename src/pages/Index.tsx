import { useState, useEffect } from 'react';
import { StockCard } from '@/components/StockCard';
import { StockSearch } from '@/components/StockSearch';
import { DashboardHeader } from '@/components/DashboardHeader';
import { useWatchlist } from '@/hooks/useWatchlist';
import { useStockData } from '@/hooks/useStockData';
import { useToast } from '@/hooks/use-toast';
import { Loader2, TrendingUp, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

const Index = () => {
  const { watchlist, addToWatchlist, removeFromWatchlist, isInWatchlist, updateStock, currentSize, maxSize } = useWatchlist();
  const { fetchStockQuote, fetchMultipleStocks, loading } = useStockData();
  const { toast } = useToast();
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [lastUpdate, setLastUpdate] = useState<Date>();

  // Auto-refresh every 5 minutes
  useEffect(() => {
    const interval = setInterval(() => {
      if (watchlist.length > 0) {
        refreshWatchlist();
      }
    }, 5 * 60 * 1000);

    return () => clearInterval(interval);
  }, [watchlist.length]);

  const refreshWatchlist = async () => {
    if (watchlist.length === 0) return;
    
    setIsRefreshing(true);
    try {
      const symbols = watchlist.map(stock => stock.symbol);
      const updatedStocks = await fetchMultipleStocks(symbols);
      
      updatedStocks.forEach(stock => {
        updateStock(stock);
      });
      
      setLastUpdate(new Date());
      toast({
        title: "Watchlist Updated",
        description: `Successfully updated ${updatedStocks.length} stocks`,
      });
    } catch (error) {
      toast({
        title: "Update Failed",
        description: "Failed to refresh watchlist data",
        variant: "destructive",
      });
    } finally {
      setIsRefreshing(false);
    }
  };

  const handleAddStock = async (symbol: string) => {
    try {
      const stock = await fetchStockQuote(symbol);
      if (stock) {
        addToWatchlist(stock);
        toast({
          title: "Stock Added",
          description: `${symbol} added to your watchlist`,
        });
      } else {
        throw new Error('Failed to fetch stock data');
      }
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : 'Failed to add stock',
        variant: "destructive",
      });
    }
  };

  const handleRemoveStock = (symbol: string) => {
    removeFromWatchlist(symbol);
    toast({
      title: "Stock Removed",
      description: `${symbol} removed from watchlist`,
    });
  };

  if (watchlist.length === 0) {
    return (
      <div className="min-h-screen bg-background p-4">
        <div className="max-w-7xl mx-auto">
          <DashboardHeader 
            watchlistCount={currentSize}
            maxSize={maxSize}
            onRefresh={refreshWatchlist}
            isRefreshing={isRefreshing}
            lastUpdate={lastUpdate}
          />
          
          <div className="flex flex-col items-center justify-center py-16">
            <Card className="w-full max-w-md bg-gradient-to-br from-card to-card/90 border-border/50">
              <CardContent className="p-8 text-center">
                <div className="mb-6">
                  <div className="p-4 bg-primary/10 rounded-full inline-block mb-4">
                    <TrendingUp className="h-8 w-8 text-primary" />
                  </div>
                  <h2 className="text-2xl font-bold text-foreground mb-2">
                    Start Your Watchlist
                  </h2>
                  <p className="text-muted-foreground mb-6">
                    Track up to {maxSize} stocks with real-time data and analytics
                  </p>
                </div>
                
                <StockSearch 
                  onAddStock={handleAddStock}
                  isInWatchlist={isInWatchlist}
                  disabled={loading}
                />
                
                <div className="mt-6 pt-6 border-t border-border">
                  <p className="text-sm text-muted-foreground">
                    Popular stocks: AAPL, GOOGL, MSFT, TSLA, AMZN, NVDA
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background p-4">
      <div className="max-w-7xl mx-auto">
        <DashboardHeader 
          watchlistCount={currentSize}
          maxSize={maxSize}
          onRefresh={refreshWatchlist}
          isRefreshing={isRefreshing}
          lastUpdate={lastUpdate}
        />

        <div className="mb-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
            <StockSearch 
              onAddStock={handleAddStock}
              isInWatchlist={isInWatchlist}
              disabled={loading || currentSize >= maxSize}
            />
            
            {currentSize >= maxSize && (
              <p className="text-sm text-muted-foreground">
                Watchlist full ({maxSize}/{maxSize})
              </p>
            )}
          </div>
        </div>

        {loading && watchlist.length === 0 ? (
          <div className="flex items-center justify-center py-16">
            <div className="text-center">
              <Loader2 className="h-8 w-8 animate-spin text-primary mx-auto mb-4" />
              <p className="text-muted-foreground">Loading stock data...</p>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {watchlist.map((stock) => (
              <StockCard
                key={stock.symbol}
                stock={stock}
                onRemove={handleRemoveStock}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Index;
