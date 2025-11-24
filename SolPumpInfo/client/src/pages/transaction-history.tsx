import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { History, ExternalLink, TrendingUp, TrendingDown, ArrowUpDown } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import type { Transaction } from "@shared/schema";

export default function TransactionHistory() {
  const { data: transactions, isLoading } = useQuery<Transaction[]>({
    queryKey: ["/api/transactions"],
  });

  const stats = {
    totalWagered: transactions?.filter(t => t.type === "bet").reduce((sum, t) => sum + parseFloat(t.amount), 0) || 0,
    totalWon: transactions?.filter(t => t.type === "win").reduce((sum, t) => sum + parseFloat(t.amount), 0) || 0,
    winCount: transactions?.filter(t => t.type === "win").length || 0,
    betCount: transactions?.filter(t => t.type === "bet").length || 0,
  };

  const netProfit = stats.totalWon - stats.totalWagered;
  const winRate = stats.betCount > 0 ? ((stats.winCount / stats.betCount) * 100).toFixed(0) : 0;

  return (
    <div className="flex flex-col h-full overflow-auto">
      {/* Header */}
      <div className="bg-gradient-to-br from-blue-900 via-indigo-900 to-blue-800 border-b border-blue-700/50">
        <div className="max-w-7xl mx-auto px-6 py-8">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-16 h-16 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center">
              <History className="w-8 h-8 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-white">Transaction History</h1>
              <p className="text-blue-100">View all your bets, wins, and payouts</p>
            </div>
          </div>
        </div>
      </div>

      <div className="flex-1 max-w-7xl mx-auto w-full px-6 py-8">
        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Wagered</CardTitle>
              <ArrowUpDown className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold font-mono">{stats.totalWagered.toFixed(2)} SOL</div>
              <p className="text-xs text-muted-foreground mt-1">Across {stats.betCount} games</p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Won</CardTitle>
              <TrendingUp className="h-4 w-4 text-green-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold font-mono text-green-500">+{stats.totalWon.toFixed(2)} SOL</div>
              <p className="text-xs text-muted-foreground mt-1">{stats.winCount} wins</p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Net Profit</CardTitle>
              <TrendingDown className={`h-4 w-4 ${netProfit >= 0 ? "text-green-500" : "text-red-500"}`} />
            </CardHeader>
            <CardContent>
              <div className={`text-2xl font-bold font-mono ${netProfit >= 0 ? "text-green-500" : "text-red-500"}`}>{netProfit >= 0 ? "+" : ""}{netProfit.toFixed(2)} SOL</div>
              <p className="text-xs text-muted-foreground mt-1">{winRate}% win rate</p>
            </CardContent>
          </Card>
        </div>

        {/* Transaction List */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Transactions</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-3">
                {[...Array(5)].map((_, i) => (
                  <div key={i} className="flex items-center justify-between p-4 border rounded-lg">
                    <Skeleton className="h-12 w-full" />
                  </div>
                ))}
              </div>
            ) : !transactions || transactions.length === 0 ? (
              <div className="text-center py-12">
                <History className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-xl font-semibold mb-2">No transactions yet</h3>
                <p className="text-muted-foreground">Start playing to see your transaction history</p>
              </div>
            ) : (
              <div className="space-y-3">
                {transactions.map((tx) => {
                  const isWin = tx.type === "win";
                  const isBet = tx.type === "bet";
                  const isFee = tx.type === "house_fee";
                  
                  return (
                    <div
                      key={tx.id}
                      className="flex items-center justify-between p-4 border rounded-lg hover-elevate"
                      data-testid={`transaction-${tx.id}`}
                    >
                      <div className="flex items-center gap-4">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                          isWin ? "bg-green-500/20" : isFee ? "bg-orange-500/20" : "bg-blue-500/20"
                        }`}>
                          {isWin ? (
                            <TrendingUp className="w-5 h-5 text-green-500" />
                          ) : isFee ? (
                            <History className="w-5 h-5 text-orange-500" />
                          ) : (
                            <TrendingDown className="w-5 h-5 text-blue-500" />
                          )}
                        </div>
                        <div>
                          <div className="font-semibold">
                            {isWin ? "Win" : isFee ? "House Fee" : "Bet"}
                          </div>
                          <div className="text-sm text-muted-foreground font-mono">
                            {tx.walletAddress.slice(0, 8)}...{tx.walletAddress.slice(-6)}
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-4">
                        <div className="text-right">
                          <div className={`font-mono font-semibold ${
                            isWin ? "text-green-500" : isFee ? "text-orange-500" : ""
                          }`}>
                            {isWin ? "+" : isFee ? "-" : ""}{tx.amount} SOL
                          </div>
                          <div className="text-xs text-muted-foreground">
                            {new Date(tx.createdAt).toLocaleDateString()}
                          </div>
                        </div>
                        
                        {tx.txHash && (
                          <Button
                            variant="ghost"
                            size="icon"
                            className="flex-shrink-0"
                            data-testid={`button-view-explorer-${tx.id}`}
                          >
                            <ExternalLink className="w-4 h-4" />
                          </Button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
