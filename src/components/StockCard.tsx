import { useState } from 'react';
import { Stock, HistoricalDataPoint } from '@/types/stock';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { X, TrendingUp, TrendingDown, AreaChart } from 'lucide-react';
import { cn } from '@/lib/utils';
import { StockChart } from './StockChart';
import { useStockData } from '@/hooks/useStockData';

interface StockCardProps {
  stock: Stock;
  onRemove: (symbol: string) => void;
}

export const StockCard = ({ stock, onRemove }: StockCardProps) => {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [historicalData, setHistoricalData] = useState<HistoricalDataPoint[]>([]);
  const { fetchHistoricalData, loading } = useStockData();

  const handleOpenChart = async () => {
    if (historicalData.length === 0) {
      const data = await fetchHistoricalData(stock.symbol);
      setHistoricalData(data);
    }
  };

  const isPositive = stock.change >= 0;
  const formatNumber = (num: number) => {
    if (num >= 1e9) return `${(num / 1e9).toFixed(1)}B`;
    if (num >= 1e6) return `${(num / 1e6).toFixed(1)}M`;
    if (num >= 1e3) return `${(num / 1e3).toFixed(1)}K`;
    return num.toLocaleString();
  };

  return (
    <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
      <Card className="relative group hover:shadow-lg transition-all duration-300 bg-gradient-to-br from-card to-card/90 border-border/50">
        <CardContent className="p-6">
          <div className="flex items-start justify-between mb-4">
            <div>
              <h3 className="text-xl font-bold text-foreground">{stock.symbol}</h3>
              <p className="text-sm text-muted-foreground truncate max-w-[200px]">
                {stock.name}
              </p>
            </div>
            <div className="flex items-center">
              <DialogTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleOpenChart}
                  className="opacity-0 group-hover:opacity-100 transition-opacity h-8 w-8 p-0 mr-2"
                >
                  <AreaChart className="h-4 w-4" />
                </Button>
              </DialogTrigger>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onRemove(stock.symbol)}
                className="opacity-0 group-hover:opacity-100 transition-opacity h-8 w-8 p-0 hover:bg-destructive/20 hover:text-destructive"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-2xl font-bold text-foreground">
                ${stock.price.toFixed(2)}
              </span>
              <div className={cn(
                "flex items-center gap-1 px-2 py-1 rounded text-sm font-medium",
                isPositive 
                  ? "bg-success/20 text-success" 
                  : "bg-destructive/20 text-destructive"
              )}>
                {isPositive ? (
                  <TrendingUp className="h-3 w-3" />
                ) : (
                  <TrendingDown className="h-3 w-3" />
                )}
                <span>{isPositive ? '+' : ''}{stock.change.toFixed(2)}</span>
                <span>({isPositive ? '+' : ''}{stock.changePercent.toFixed(2)}%)</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 text-sm">
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Open</span>
                  <span className="text-foreground font-medium">${stock.open.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">High</span>
                  <span className="text-success font-medium">${stock.high.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Low</span>
                  <span className="text-destructive font-medium">${stock.low.toFixed(2)}</span>
                </div>
              </div>
              
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Prev Close</span>
                  <span className="text-foreground font-medium">${stock.previousClose.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Volume</span>
                  <span className="text-foreground font-medium">{formatNumber(stock.volume)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Updated</span>
                  <span className="text-foreground font-medium text-xs">
                    {new Date(stock.lastUpdate).toLocaleDateString()}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
      <DialogContent className="max-w-3xl">
        <DialogHeader>
          <DialogTitle>{stock.name} ({stock.symbol})</DialogTitle>
        </DialogHeader>
        {loading ? (
          <div className="flex items-center justify-center h-64">
            <p>Loading chart...</p>
          </div>
        ) : (
          <StockChart data={historicalData} symbol={stock.symbol} />
        )}
      </DialogContent>
    </Dialog>
  );
};
