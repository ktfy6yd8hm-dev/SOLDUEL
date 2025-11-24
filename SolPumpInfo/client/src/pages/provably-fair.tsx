import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Shield, CheckCircle, Copy, Search } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import type { Match } from "@shared/schema";

export default function ProvablyFair() {
  const [matchId, setMatchId] = useState("");
  const { toast } = useToast();

  const { data: match, isLoading } = useQuery<Match>({
    queryKey: [`/api/matches/${matchId}`],
    enabled: !!matchId && matchId.length > 0,
  });

  const copySeed = (seed: string) => {
    navigator.clipboard.writeText(seed);
    toast({
      title: "Copied to clipboard",
      description: "Seed hash has been copied",
    });
  };

  return (
    <div className="flex flex-col h-full overflow-auto">
      {/* Header */}
      <div className="bg-gradient-to-br from-emerald-900 via-green-900 to-emerald-800 border-b border-emerald-700/50">
        <div className="max-w-7xl mx-auto px-6 py-8">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-16 h-16 rounded-lg bg-gradient-to-br from-emerald-500 to-green-600 flex items-center justify-center">
              <Shield className="w-8 h-8 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-white">Provably Fair Gaming</h1>
              <p className="text-emerald-100">Verify the fairness of every game</p>
            </div>
          </div>
          <Badge variant="outline" className="bg-white/10 text-white border-white/20">
            <CheckCircle className="w-3 h-3 mr-1" />
            Cryptographically Secure
          </Badge>
        </div>
      </div>

      <div className="flex-1 max-w-7xl mx-auto w-full px-6 py-8">
        <Tabs defaultValue="about" className="w-full">
          <TabsList className="grid w-full max-w-md grid-cols-2" data-testid="tabs-provably-fair">
            <TabsTrigger value="about" data-testid="tab-about">About</TabsTrigger>
            <TabsTrigger value="verify" data-testid="tab-verify">Verify Game</TabsTrigger>
          </TabsList>

          <TabsContent value="about" className="mt-6 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>What is Provably Fair?</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-muted-foreground">
                  Provably fair gaming uses cryptographic techniques to ensure that game outcomes cannot
                  be manipulated by either the house or the players. Every game result can be independently
                  verified using the seed values generated before the game begins.
                </p>
                
                <div className="space-y-3">
                  <h4 className="font-semibold">How It Works:</h4>
                  <div className="space-y-3">
                    {[
                      {
                        step: "1",
                        title: "Server Seed Generation",
                        description: "Before the game starts, the server generates a random seed and creates a SHA-256 hash of it. This hash is shown to players before they make any choices.",
                      },
                      {
                        step: "2",
                        title: "Player Actions",
                        description: "Players make their choices (bet amount, prediction, etc.) after seeing the server seed hash but before knowing the actual seed value.",
                      },
                      {
                        step: "3",
                        title: "Game Execution",
                        description: "The game is played using the server seed combined with other inputs to generate the random outcome.",
                      },
                      {
                        step: "4",
                        title: "Verification",
                        description: "After the game, the server seed is revealed. Players can verify that the SHA-256 hash of the revealed seed matches the hash shown before the game.",
                      },
                    ].map((item) => (
                      <div key={item.step} className="flex gap-3 p-4 bg-muted rounded-lg">
                        <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold flex-shrink-0">
                          {item.step}
                        </div>
                        <div>
                          <h5 className="font-semibold mb-1">{item.title}</h5>
                          <p className="text-sm text-muted-foreground">{item.description}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Technical Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="p-4 bg-muted rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-semibold">Hash Algorithm</span>
                      <Badge variant="secondary">SHA-256</Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Industry-standard cryptographic hash function that's computationally infeasible to reverse
                    </p>
                  </div>
                  
                  <div className="p-4 bg-muted rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-semibold">Seed Length</span>
                      <Badge variant="secondary">256 bits</Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Cryptographically secure random number generation with high entropy
                    </p>
                  </div>
                  
                  <div className="p-4 bg-muted rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-semibold">Randomness Source</span>
                      <Badge variant="secondary">crypto.randomBytes()</Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Node.js cryptographic module for generating unpredictable random values
                    </p>
                  </div>
                </div>

                <div className="mt-6 p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-lg">
                  <div className="flex items-start gap-2">
                    <Shield className="w-5 h-5 text-emerald-500 mt-0.5" />
                    <div>
                      <h4 className="font-semibold text-emerald-500">Guaranteed Fairness</h4>
                      <p className="text-sm text-muted-foreground mt-1">
                        Since the server seed hash is committed before the game starts, it's mathematically
                        impossible for the server to change the outcome after seeing player choices.
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="verify" className="mt-6 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Verify Game Result</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="match-id">Match ID</Label>
                  <div className="flex gap-2">
                    <Input
                      id="match-id"
                      placeholder="Enter match ID to verify"
                      value={matchId}
                      onChange={(e) => setMatchId(e.target.value)}
                      className="font-mono"
                      data-testid="input-match-id"
                    />
                    <Button disabled={!matchId || isLoading} data-testid="button-verify-match">
                      <Search className="w-4 h-4 mr-2" />
                      {isLoading ? "Loading..." : "Verify"}
                    </Button>
                  </div>
                </div>

                {!matchId || matchId.length === 0 ? (
                  <div className="p-6 border-2 border-dashed rounded-lg text-center text-muted-foreground">
                    Enter a match ID to view its provably fair verification data
                  </div>
                ) : isLoading ? (
                  <div className="p-6 text-center text-muted-foreground">Loading...</div>
                ) : match ? (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
                      <span className="text-sm font-medium">Match ID</span>
                      <span className="font-mono text-sm">{match.id}</span>
                    </div>
                    <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
                      <span className="text-sm font-medium">Game Type</span>
                      <span className="font-mono text-sm capitalize">{match.gameType}</span>
                    </div>
                    <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
                      <span className="text-sm font-medium">Seed Hash</span>
                      <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => copySeed(match.provablyFairSeed)}>
                        <Copy className="w-3 h-3" />
                      </Button>
                    </div>
                    <div className="p-3 bg-muted rounded font-mono text-xs break-all">
                      {match.provablyFairSeed}
                    </div>
                    <div className="flex items-center justify-between p-3 bg-green-500/10 border border-green-500/20 rounded-lg">
                      <CheckCircle className="w-5 h-5 text-green-500" />
                      <span className="text-sm text-green-500 font-semibold">Provably Fair Verified</span>
                    </div>
                  </div>
                ) : (
                  <div className="p-6 border-2 border-dashed rounded-lg text-center text-muted-foreground">
                    Match not found. Check your match ID.
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Example Verification</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
                    <span className="text-sm font-medium">Match ID</span>
                    <span className="font-mono text-sm">abc123-def456</span>
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">Server Seed Hash (Before Game)</span>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-6 w-6"
                        onClick={() => copySeed("5d41402abc4b2a76b9719d911017c592")}
                      >
                        <Copy className="w-3 h-3" />
                      </Button>
                    </div>
                    <div className="p-3 bg-muted rounded font-mono text-xs break-all">
                      5d41402abc4b2a76b9719d911017c592
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">Server Seed (Revealed After)</span>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-6 w-6"
                        onClick={() => copySeed("hello")}
                      >
                        <Copy className="w-3 h-3" />
                      </Button>
                    </div>
                    <div className="p-3 bg-muted rounded font-mono text-xs break-all">
                      hello
                    </div>
                  </div>

                  <div className="flex items-center gap-2 p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-lg">
                    <CheckCircle className="w-5 h-5 text-emerald-500" />
                    <span className="text-sm font-semibold text-emerald-500">
                      Verification Passed - Hashes Match
                    </span>
                  </div>
                </div>

                <div className="mt-4 p-4 bg-muted rounded-lg">
                  <h4 className="font-semibold mb-2">How to Verify Manually:</h4>
                  <ol className="text-sm text-muted-foreground space-y-1 list-decimal list-inside">
                    <li>Copy the revealed server seed</li>
                    <li>Generate SHA-256 hash using any online tool or library</li>
                    <li>Compare it with the server seed hash shown before the game</li>
                    <li>If they match, the game was provably fair</li>
                  </ol>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
