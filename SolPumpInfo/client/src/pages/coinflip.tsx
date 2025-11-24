import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Coins, Users, Trophy } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { Match } from "@shared/schema";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { createMatch, joinMatch } from "@/lib/game-api";

// Mock wallet address - in a real app, this would come from the wallet provider (must be 32+ chars for Solana)
const MOCK_WALLET = "5Q544fKrFoe6tsEbD7S8EmxGTJjY4aCcj123456789";

export default function Coinflip() {
  const [betAmount, setBetAmount] = useState("");
  const [selectedSide, setSelectedSide] = useState<"heads" | "tails">("heads");
  const { toast } = useToast();
  
  const { data: matches, isLoading } = useQuery<Match[]>({
    queryKey: ["/api/matches"],
  });

  const createMatchMutation = useMutation({
    mutationFn: () => createMatch("coinflip", betAmount, MOCK_WALLET),
    onSuccess: () => {
      toast({
        title: "Match Created!",
        description: `Waiting for opponent to join your ${betAmount} SOL coinflip match`,
      });
      setBetAmount("");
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
        description: "Get ready to play!",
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

  const coinflipMatches = matches?.filter((m) => m.gameType === "coinflip" && m.status === "waiting") || [];

  return (
    <div className="flex flex-col h-full overflow-auto">
      {/* Game Header */}
      <div className="bg-gradient-to-br from-cyan-900 via-blue-900 to-cyan-800 border-b border-cyan-700/50">
        <div className="max-w-7xl mx-auto px-6 py-8">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-16 h-16 rounded-lg bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center">
              <Coins className="w-8 h-8 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-white">Coinflip</h1>
              <p className="text-cyan-100">Heads or Tails - Winner takes all</p>
            </div>
          </div>
          <div className="flex gap-4">
            <Badge variant="outline" className="bg-white/10 text-white border-white/20">
              <Users className="w-3 h-3 mr-1" />
              {coinflipMatches.length} active
            </Badge>
            <Badge variant="outline" className="bg-white/10 text-white border-white/20">
              House Fee: 2%
            </Badge>
          </div>
        </div>
      </div>

      <div className="flex-1 max-w-7xl mx-auto w-full px-6 py-8">
        <Tabs defaultValue="create" className="w-full">
          <TabsList className="grid w-full max-w-md grid-cols-2" data-testid="tabs-coinflip">
            <TabsTrigger value="create" data-testid="tab-create">Create Game</TabsTrigger>
            <TabsTrigger value="join" data-testid="tab-join">Join Game</TabsTrigger>
          </TabsList>

          <TabsContent value="create" className="mt-6">
            <div className="grid gap-6 md:grid-cols-2">
              {/* Create Game Form */}
              <Card>
                <CardHeader>
                  <CardTitle>Create New Match</CardTitle>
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

                  <div className="space-y-2">
                    <Label>Choose Your Side</Label>
                    <div className="grid grid-cols-2 gap-3">
                      <Button
                        variant={selectedSide === "heads" ? "default" : "outline"}
                        className="h-20 flex-col"
                        onClick={() => setSelectedSide("heads")}
                        data-testid="button-select-heads"
                      >
                        <div className="text-3xl mb-1">🪙</div>
                        <span>Heads</span>
                      </Button>
                      <Button
                        variant={selectedSide === "tails" ? "default" : "outline"}
                        className="h-20 flex-col"
                        onClick={() => setSelectedSide("tails")}
                        data-testid="button-select-tails"
                      >
                        <div className="text-3xl mb-1">🎯</div>
                        <span>Tails</span>
                      </Button>
                    </div>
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
                    disabled={!betAmount || parseFloat(betAmount) <= 0 || createMatchMutation.isPending}
                    data-testid="button-create-game"
                  >
                    <Coins className="w-4 h-4 mr-2" />
                    {createMatchMutation.isPending ? "Creating..." : "Create Match"}
                  </Button>
                </CardContent>
              </Card>

              {/* Game Preview */}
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
                      <h4 className="font-semibold mb-1">Choose Your Side</h4>
                      <p className="text-sm text-muted-foreground">Select heads or tails and set your bet amount</p>
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold flex-shrink-0">
                      2
                    </div>
                    <div>
                      <h4 className="font-semibold mb-1">Wait for Opponent</h4>
                      <p className="text-sm text-muted-foreground">Another player will join with the same bet amount</p>
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold flex-shrink-0">
                      3
                    </div>
                    <div>
                      <h4 className="font-semibold mb-1">Flip the Coin</h4>
                      <p className="text-sm text-muted-foreground">Provably fair randomness determines the winner</p>
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold flex-shrink-0">
                      4
                    </div>
                    <div>
                      <h4 className="font-semibold mb-1">Winner Takes All</h4>
                      <p className="text-sm text-muted-foreground">Instant payout to winner's wallet (minus 2% house fee)</p>
                    </div>
                  </div>

                  <div className="mt-6 p-4 bg-cyan-500/10 border border-cyan-500/20 rounded-lg">
                    <div className="flex items-start gap-2">
                      <Trophy className="w-5 h-5 text-cyan-500 mt-0.5" />
                      <div>
                        <h4 className="font-semibold text-cyan-500">Provably Fair</h4>
                        <p className="text-xs text-muted-foreground mt-1">
                          Every game uses cryptographic seeds that can be verified after completion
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
            ) : coinflipMatches.length === 0 ? (
              <Card className="border-dashed">
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <Coins className="w-16 h-16 text-muted-foreground mb-4" />
                  <h3 className="text-xl font-semibold mb-2">No active coinflip games</h3>
                  <p className="text-muted-foreground mb-4">Create a new match to get started!</p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {coinflipMatches.map((match) => (
                  <Card key={match.id} className="hover-elevate" data-testid={`card-match-${match.id}`}>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                      <CardTitle className="text-sm font-medium">Coinflip Match</CardTitle>
                      <Badge variant="outline">Waiting</Badge>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-muted-foreground">Bet Amount</span>
                          <span className="font-mono font-semibold">{match.betAmount} SOL</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-muted-foreground">Creator's Choice</span>
                          <Badge variant="secondary">{match.player1Choice}</Badge>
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
