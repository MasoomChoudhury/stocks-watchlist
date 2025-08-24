import { useState, useEffect } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Search, Plus, Loader2 } from 'lucide-react';
import { useStockData } from '@/hooks/useStockData';
import { StockSearch as StockSearchType } from '@/types/stock';
import { cn } from '@/lib/utils';

interface StockSearchProps {
  onAddStock: (symbol: string) => Promise<void>;
  isInWatchlist: (symbol: string) => boolean;
  disabled?: boolean;
}

export const StockSearch = ({ onAddStock, isInWatchlist, disabled }: StockSearchProps) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<StockSearchType['bestMatches']>([]);
  const [addingStock, setAddingStock] = useState<string | null>(null);
  const { searchStocks, loading: isSearching, error } = useStockData();

  useEffect(() => {
    const timeoutId = setTimeout(async () => {
      if (query.trim().length > 1) {
        const searchResults = await searchStocks(query);
        setResults(searchResults.slice(0, 5)); // Show top 5 results
      } else {
        setResults([]);
      }
    }, 300);

    return () => clearTimeout(timeoutId);
  }, [query, searchStocks]);

  const handleAddStock = async (symbol: string) => {
    setAddingStock(symbol);
    try {
      await onAddStock(symbol);
      setQuery('');
      setResults([]);
    } catch (error) {
      console.error('Error adding stock:', error);
    } finally {
      setAddingStock(null);
    }
  };

  return (
    <div className="relative w-full max-w-md">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
        <Input
          placeholder="Search stocks (e.g., AAPL, TSLA, MSFT)"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="pl-10 bg-card border-border"
          disabled={disabled}
        />
        {isSearching && (
          <Loader2 className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 animate-spin text-muted-foreground" />
        )}
      </div>

      {results.length > 0 && (
        <Card className="absolute top-full mt-2 w-full z-50 bg-card border-border shadow-lg">
          <CardContent className="p-2">
            <div className="space-y-1">
              {results.map((result) => {
                const symbol = result['1. symbol'];
                const name = result['2. name'];
                const region = result['4. region'];
                const inWatchlist = isInWatchlist(symbol);
                const isAdding = addingStock === symbol;

                return (
                  <div
                    key={symbol}
                    className="flex items-center justify-between p-3 rounded-lg hover:bg-muted/50 transition-colors"
                  >
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-foreground">{symbol}</span>
                        <span className="text-xs text-muted-foreground px-1.5 py-0.5 bg-muted rounded">
                          {region}
                        </span>
                      </div>
                      <p className="text-sm text-muted-foreground truncate">{name}</p>
                    </div>
                    
                    <Button
                      size="sm"
                      variant={inWatchlist ? "secondary" : "default"}
                      onClick={() => handleAddStock(symbol)}
                      disabled={inWatchlist || isAdding || disabled}
                      className={cn(
                        "ml-2 shrink-0",
                        inWatchlist && "opacity-50 cursor-not-allowed"
                      )}
                    >
                      {isAdding ? (
                        <Loader2 className="h-3 w-3 animate-spin" />
                      ) : inWatchlist ? (
                        "Added"
                      ) : (
                        <>
                          <Plus className="h-3 w-3 mr-1" />
                          Add
                        </>
                      )}
                    </Button>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};
