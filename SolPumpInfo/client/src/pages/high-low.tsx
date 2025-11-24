import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { TrendingUp, TrendingDown, Users, Trophy } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { Match } from "@shared/schema";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { createMatch, joinMatch } from "@/lib/game-api";

const MOCK_WALLET = "5Q544fKrFoe6tsEbD7S8EmxGTJjY4aCcj123456789";
const cardSuits = ["♠️", "♥️", "♣️", "♦️"];
const cardValues = ["A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K"];

export default function HighLow() {
  const [betAmount, setBetAmount] = useState("");
  const [prediction, setPrediction] = useState<"higher" | "lower" | "">("");
  const { toast } = useToast();
  
  const { data: matches, isLoading } = useQuery<Match[]>({
    queryKey: ["/api/matches"],
  });

  const createMatchMutation = useMutation({
    mutationFn: () => createMatch("high_low", betAmount, MOCK_WALLET),
    onSuccess: () => {
      toast({
        title: "Match Created!",
        description: `Waiting for opponent to join your ${betAmount} SOL high-low match`,
      });
      setBetAmount("");
      setPrediction("");
    },
    onError: (error: any) => {
      toast({
        variant: "destructive",
        title: "Failed to Create Match",
        description: error.message || "Please try again",
      });
    },
  });

  const joinMatchMutation = useMutation({
    mutationFn: (matchId: string) => joinMatch(matchId, MOCK_WALLET),
    onSuccess: () => {
      toast({
        title: "Joined Match!",
        description: "Game starting!",
      });
    },
    onError: (error: any) => {
      toast({
        variant: "destructive",
        title: "Failed to Join Match",
        description: error.message || "Please try again",
      });
    },
  });

  const highlowMatches = matches?.filter((m) => m.gameType === "high_low" && m.status === "waiting") || [];

  return (
    <div className="flex flex-col h-full overflow-auto">
      {/* Game Header */}
      <div className="bg-gradient-to-br from-green-900 via-teal-900 to-green-800 border-b border-green-700/50">
        <div className="max-w-7xl mx-auto px-6 py-8">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-16 h-16 rounded-lg bg-gradient-to-br from-green-500 to-teal-600 flex items-center justify-center">
              <TrendingUp className="w-8 h-8 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-white">High-Low</h1>
              <p className="text-green-100">Predict if the next card is higher or lower</p>
            </div>
          </div>
          <div className="flex gap-4">
            <Badge variant="outline" className="bg-white/10 text-white border-white/20">
              <Users className="w-3 h-3 mr-1" />
              {highlowMatches.length} active
            </Badge>
            <Badge variant="outline" className="bg-white/10 text-white border-white/20">
              House Fee: 2%
            </Badge>
          </div>
        </div>
      </div>

      <div className="flex-1 max-w-7xl mx-auto w-full px-6 py-8">
        <Tabs defaultValue="create" className="w-full">
          <TabsList className="grid w-full max-w-md grid-cols-2" data-testid="tabs-highlow">
            <TabsTrigger value="create" data-testid="tab-create">Create Game</TabsTrigger>
            <TabsTrigger value="join" data-testid="tab-join">Join Game</TabsTrigger>
          </TabsList>

          <TabsContent value="create" className="mt-6">
            <div className="grid gap-6 md:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle>Create New High-Low Match</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-2">
                    <Label htmlFor="bet-amount">Bet Amount (SOL)</Label>
                    <Input
                      id="bet-amount"
                      type="number"
                      placeholder="0.1"
                      value={betAmount}
                      onChange={(e) => setBetAmount(e.target.value)}
                      className="font-mono text-lg"
                      data-testid="input-bet-amount"
                    />
                    <p className="text-xs text-muted-foreground">
                      Minimum: 0.01 SOL • Maximum: 100 SOL
                    </p>
                  </div>

                  <div className="space-y-3">
                    <Label>Current Card</Label>
                    <div className="w-32 h-44 mx-auto bg-card border-2 border-border rounded-lg flex items-center justify-center">
                      <div className="text-center">
                        <div className="text-5xl mb-2">7</div>
                        <div className="text-3xl">♠️</div>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>Your Prediction</Label>
                    <div className="grid grid-cols-2 gap-3">
                      <Button
                        variant={prediction === "higher" ? "default" : "outline"}
                        className="h-20 flex-col"
                        onClick={() => setPrediction("higher")}
                        data-testid="button-select-higher"
                      >
                        <TrendingUp className="w-6 h-6 mb-1" />
                        <span>Higher</span>
                      </Button>
                      <Button
                        variant={prediction === "lower" ? "default" : "outline"}
                        className="h-20 flex-col"
                        onClick={() => setPrediction("lower")}
                        data-testid="button-select-lower"
                      >
                        <TrendingDown className="w-6 h-6 mb-1" />
                        <span>Lower</span>
                      </Button>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Both players predict - most correct predictions win
                    </p>
                  </div>

                  <div className="space-y-2 p-4 bg-muted rounded-lg">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Your Bet</span>
                      <span className="font-mono">{betAmount || "0"} SOL</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Potential Win</span>
                      <span className="font-mono text-green-500">
                        {betAmount ? (parseFloat(betAmount) * 1.98).toFixed(4) : "0"} SOL
                      </span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">House Fee (2%)</span>
                      <span className="font-mono text-muted-foreground">
                        {betAmount ? (parseFloat(betAmount) * 0.02).toFixed(4) : "0"} SOL
                      </span>
                    </div>
                  </div>

                  <Button 
                    className="w-full" 
                    size="lg"
                    onClick={() => createMatchMutation.mutate()}
                    disabled={!betAmount || !prediction || parseFloat(betAmount) <= 0 || createMatchMutation.isPending}
                    data-testid="button-create-game"
                  >
                    <TrendingUp className="w-4 h-4 mr-2" />
                    {createMatchMutation.isPending ? "Creating..." : "Create Match"}
                  </Button>
                </CardContent>
              </Card>

              <Card className="bg-gradient-to-br from-card to-card/50">
                <CardHeader>
                  <CardTitle>How to Play</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex gap-3">
                    <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold flex-shrink-0">
                      1
                    </div>
                    <div>
                      <h4 className="font-semibold mb-1">View Starting Card</h4>
                      <p className="text-sm text-muted-foreground">A random card is revealed to both players</p>
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold flex-shrink-0">
                      2
                    </div>
                    <div>
                      <h4 className="font-semibold mb-1">Make Your Prediction</h4>
                      <p className="text-sm text-muted-foreground">Predict if the next card will be higher or lower</p>
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold flex-shrink-0">
                      3
                    </div>
                    <div>
                      <h4 className="font-semibold mb-1">Reveal Next Card</h4>
                      <p className="text-sm text-muted-foreground">The next card is drawn and revealed</p>
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold flex-shrink-0">
                      4
                    </div>
                    <div>
                      <h4 className="font-semibold mb-1">Determine Winner</h4>
                      <p className="text-sm text-muted-foreground">Correct prediction wins the pot</p>
                    </div>
                  </div>

                  <div className="mt-6 space-y-2">
                    <h4 className="font-semibold">Card Values</h4>
                    <div className="grid grid-cols-7 gap-1 text-xs text-center">
                      {cardValues.map((value) => (
                        <div key={value} className="p-2 bg-muted rounded">
                          {value}
                        </div>
                      ))}
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Ace is low (1), King is high (13)
                    </p>
                  </div>

                  <div className="mt-6 p-4 bg-green-500/10 border border-green-500/20 rounded-lg">
                    <div className="flex items-start gap-2">
                      <Trophy className="w-5 h-5 text-green-500 mt-0.5" />
                      <div>
                        <h4 className="font-semibold text-green-500">Random Draw</h4>
                        <p className="text-xs text-muted-foreground mt-1">
                          Cards are drawn from a shuffled deck using provably fair randomness
                        </p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="join" className="mt-6">
            {isLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {[...Array(6)].map((_, i) => (
                  <Card key={i}>
                    <CardHeader>
                      <Skeleton className="h-6 w-32" />
                    </CardHeader>
                    <CardContent>
                      <Skeleton className="h-20 w-full" />
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : highlowMatches.length === 0 ? (
              <Card className="border-dashed">
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <TrendingUp className="w-16 h-16 text-muted-foreground mb-4" />
                  <h3 className="text-xl font-semibold mb-2">No active High-Low games</h3>
                  <p className="text-muted-foreground mb-4">Create a new match to get started!</p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {highlowMatches.map((match) => (
                  <Card key={match.id} className="hover-elevate" data-testid={`card-match-${match.id}`}>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                      <CardTitle className="text-sm font-medium">High-Low Match</CardTitle>
                      <Badge variant="outline">Waiting</Badge>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-muted-foreground">Bet Amount</span>
                          <span className="font-mono font-semibold">{match.betAmount} SOL</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-muted-foreground">Creator</span>
                          <span className="font-mono text-sm">
                            {match.player1Wallet.slice(0, 4)}...{match.player1Wallet.slice(-4)}
                          </span>
                        </div>
                        <Button 
                          className="w-full" 
                          size="sm"
                          onClick={() => joinMatchMutation.mutate(match.id)}
                          disabled={joinMatchMutation.isPending}
                          data-testid={`button-join-${match.id}`}
                        >
                          {joinMatchMutation.isPending ? "Joining..." : `Join for ${match.betAmount} SOL`}
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
