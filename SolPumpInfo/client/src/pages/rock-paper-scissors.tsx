import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Hand, Users, Trophy } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { Match } from "@shared/schema";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { createMatch, joinMatch } from "@/lib/game-api";

const MOCK_WALLET = "5Q544fKrFoe6tsEbD7S8EmxGTJjY4aCcj123456789";

const choices = [
  { id: "rock", label: "Rock", emoji: "✊", color: "from-gray-500 to-gray-700" },
  { id: "paper", label: "Paper", emoji: "✋", color: "from-blue-500 to-blue-700" },
  { id: "scissors", label: "Scissors", emoji: "✌️", color: "from-purple-500 to-purple-700" },
];

export default function RockPaperScissors() {
  const [betAmount, setBetAmount] = useState("");
  const [selectedChoice, setSelectedChoice] = useState<string>("");
  const { toast } = useToast();
  
  const { data: matches, isLoading } = useQuery<Match[]>({
    queryKey: ["/api/matches"],
  });

  const createMatchMutation = useMutation({
    mutationFn: () => createMatch("rock_paper_scissors", betAmount, MOCK_WALLET),
    onSuccess: () => {
      toast({
        title: "Match Created!",
        description: `Waiting for opponent to join your ${betAmount} SOL RPS match`,
      });
      setBetAmount("");
      setSelectedChoice("");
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
        description: "Make your choice!",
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

  const rpsMatches = matches?.filter((m) => m.gameType === "rock_paper_scissors" && m.status === "waiting") || [];

  return (
    <div className="flex flex-col h-full overflow-auto">
      {/* Game Header */}
      <div className="bg-gradient-to-br from-purple-900 via-pink-900 to-purple-800 border-b border-purple-700/50">
        <div className="max-w-7xl mx-auto px-6 py-8">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-16 h-16 rounded-lg bg-gradient-to-br from-purple-500 to-pink-600 flex items-center justify-center">
              <Hand className="w-8 h-8 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-white">Rock Paper Scissors</h1>
              <p className="text-purple-100">Classic game with crypto stakes</p>
            </div>
          </div>
          <div className="flex gap-4">
            <Badge variant="outline" className="bg-white/10 text-white border-white/20">
              <Users className="w-3 h-3 mr-1" />
              {rpsMatches.length} active
            </Badge>
            <Badge variant="outline" className="bg-white/10 text-white border-white/20">
              House Fee: 2%
            </Badge>
          </div>
        </div>
      </div>

      <div className="flex-1 max-w-7xl mx-auto w-full px-6 py-8">
        <Tabs defaultValue="create" className="w-full">
          <TabsList className="grid w-full max-w-md grid-cols-2" data-testid="tabs-rps">
            <TabsTrigger value="create" data-testid="tab-create">Create Game</TabsTrigger>
            <TabsTrigger value="join" data-testid="tab-join">Join Game</TabsTrigger>
          </TabsList>

          <TabsContent value="create" className="mt-6">
            <div className="grid gap-6 md:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle>Create New RPS Match</CardTitle>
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
                    <Label>Make Your Choice</Label>
                    <div className="grid grid-cols-3 gap-3">
                      {choices.map((choice) => (
                        <Button
                          key={choice.id}
                          variant={selectedChoice === choice.id ? "default" : "outline"}
                          className="h-24 flex-col"
                          onClick={() => setSelectedChoice(choice.id)}
                          data-testid={`button-select-${choice.id}`}
                        >
                          <div className="text-4xl mb-2">{choice.emoji}</div>
                          <span className="text-sm">{choice.label}</span>
                        </Button>
                      ))}
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Your choice is hidden until both players submit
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
                    disabled={!betAmount || !selectedChoice || parseFloat(betAmount) <= 0 || createMatchMutation.isPending}
                    data-testid="button-create-game"
                  >
                    <Hand className="w-4 h-4 mr-2" />
                    {createMatchMutation.isPending ? "Creating..." : "Create Match"}
                  </Button>
                </CardContent>
              </Card>

              <Card className="bg-gradient-to-br from-card to-card/50">
                <CardHeader>
                  <CardTitle>Game Rules</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
                      <div className="flex items-center gap-2">
                        <span className="text-2xl">✊</span>
                        <span className="font-semibold">Rock</span>
                      </div>
                      <span className="text-sm text-muted-foreground">beats Scissors</span>
                    </div>
                    <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
                      <div className="flex items-center gap-2">
                        <span className="text-2xl">✋</span>
                        <span className="font-semibold">Paper</span>
                      </div>
                      <span className="text-sm text-muted-foreground">beats Rock</span>
                    </div>
                    <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
                      <div className="flex items-center gap-2">
                        <span className="text-2xl">✌️</span>
                        <span className="font-semibold">Scissors</span>
                      </div>
                      <span className="text-sm text-muted-foreground">beats Paper</span>
                    </div>
                  </div>

                  <div className="mt-6 space-y-3">
                    <h4 className="font-semibold">How It Works</h4>
                    <div className="text-sm text-muted-foreground space-y-2">
                      <p>1. Both players secretly choose Rock, Paper, or Scissors</p>
                      <p>2. Choices are revealed simultaneously</p>
                      <p>3. Winner is determined by classic rules</p>
                      <p>4. In case of a tie, bets are returned</p>
                    </div>
                  </div>

                  <div className="mt-6 p-4 bg-purple-500/10 border border-purple-500/20 rounded-lg">
                    <div className="flex items-start gap-2">
                      <Trophy className="w-5 h-5 text-purple-500 mt-0.5" />
                      <div>
                        <h4 className="font-semibold text-purple-500">Commitment Scheme</h4>
                        <p className="text-xs text-muted-foreground mt-1">
                          Choices are cryptographically committed before reveal to prevent cheating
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
            ) : rpsMatches.length === 0 ? (
              <Card className="border-dashed">
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <Hand className="w-16 h-16 text-muted-foreground mb-4" />
                  <h3 className="text-xl font-semibold mb-2">No active RPS games</h3>
                  <p className="text-muted-foreground mb-4">Create a new match to get started!</p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {rpsMatches.map((match) => (
                  <Card key={match.id} className="hover-elevate" data-testid={`card-match-${match.id}`}>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                      <CardTitle className="text-sm font-medium">RPS Match</CardTitle>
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
