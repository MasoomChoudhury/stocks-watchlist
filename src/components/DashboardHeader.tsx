import { TrendingUp, RefreshCw, BarChart3 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

interface DashboardHeaderProps {
  watchlistCount: number;
  maxSize: number;
  onRefresh: () => void;
  isRefreshing: boolean;
  lastUpdate?: Date;
}

export const DashboardHeader = ({ 
  watchlistCount, 
  maxSize, 
  onRefresh, 
  isRefreshing,
  lastUpdate 
}: DashboardHeaderProps) => {
  return (
    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2">
          <div className="p-2 bg-gradient-to-br from-primary to-primary/80 rounded-lg">
            <BarChart3 className="h-6 w-6 text-primary-foreground" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-foreground">
              Stocks Watchlist
            </h1>
            <p className="text-muted-foreground">
              Real-time market analytics dashboard
            </p>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <div className="flex flex-col items-end gap-1">
          <Badge 
            variant="outline" 
            className="text-xs border-border bg-card/50"
          >
            <TrendingUp className="h-3 w-3 mr-1" />
            {watchlistCount}/{maxSize} stocks tracked
          </Badge>
          {lastUpdate && (
            <span className="text-xs text-muted-foreground">
              Last updated: {lastUpdate.toLocaleTimeString()}
            </span>
          )}
        </div>
        
        <Button
          onClick={onRefresh}
          disabled={isRefreshing}
          variant="outline"
          size="sm"
          className="border-border hover:bg-primary/10 hover:border-primary/50"
        >
          <RefreshCw className={`h-4 w-4 mr-2 ${isRefreshing ? 'animate-spin' : ''}`} />
          {isRefreshing ? 'Updating...' : 'Refresh'}
        </Button>
      </div>
    </div>
  );
};