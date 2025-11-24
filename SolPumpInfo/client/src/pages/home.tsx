import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Coins, Dices, Hand, TrendingUp, Users, Trophy, Zap } from "lucide-react";
import { Link } from "wouter";
import { Skeleton } from "@/components/ui/skeleton";
import type { Match } from "@shared/schema";

const GAME_ICONS = {
  coinflip: Coins,
  dice_duel: Dices,
  rock_paper_scissors: Hand,
  high_low: TrendingUp,
};

const GAME_COLORS = {
  coinflip: "text-cyan-400",
  dice_duel: "text-blue-400",
  rock_paper_scissors: "text-purple-400",
  high_low: "text-green-400",
};

const GAME_NAMES: Record<string, string> = {
  coinflip: "Coinflip",
  dice_duel: "Dice Duel",
  rock_paper_scissors: "Rock Paper Scissors",
  high_low: "High-Low",
};

export default function Home() {
  const { data: matches, isLoading } = useQuery<Match[]>({
    queryKey: ["/api/matches"],
  });

  const waitingMatches = matches?.filter((m) => m.status === "waiting") || [];

  return (
    <div className="flex flex-col h-full overflow-auto">
      {/* Hero Section */}
      <div className="relative bg-gradient-to-br from-blue-950 via-blue-900 to-cyan-900 overflow-hidden">
        <div className="absolute inset-0 bg-black/40"></div>
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGRlZnM+PHBhdHRlcm4gaWQ9ImdyaWQiIHdpZHRoPSI2MCIgaGVpZ2h0PSI2MCIgcGF0dGVyblVuaXRzPSJ1c2VyU3BhY2VPblVzZSI+PHBhdGggZD0iTSAxMCAwIEwgMCAwIDAgMTAiIGZpbGw9Im5vbmUiIHN0cm9rZT0icmdiYSgyNTUsMjU1LDI1NSwwLjAzKSIgc3Ryb2tlLXdpZHRoPSIxIi8+PC9wYXR0ZXJuPjwvZGVmcz48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSJ1cmwoI2dyaWQpIi8+PC9zdmc+')] opacity-30"></div>
        
        <div className="relative max-w-7xl mx-auto px-6 py-20 text-center">
          <Badge variant="outline" className="mb-4 text-cyan-400 border-cyan-400/50">
            <Zap className="w-3 h-3 mr-1" />
            Provably Fair Gaming
          </Badge>
          <h1 className="text-5xl md:text-6xl font-bold text-white mb-4">
            Peer-to-Peer Solana Casino
          </h1>
          <p className="text-xl text-blue-100 mb-8 max-w-2xl mx-auto">
            Compete against real players in skill-based games. Winner takes all. Zero house edge.
          </p>
          <div className="flex flex-wrap gap-4 justify-center">
            <Link href="/game/coinflip">
              <Button 
                size="lg" 
                className="bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700"
                data-testid="button-browse-games"
              >
                <Trophy className="w-5 h-5 mr-2" />
                Browse Games
              </Button>
            </Link>
            <Button 
              size="lg" 
              variant="outline" 
              className="bg-white/10 backdrop-blur-sm border-white/20 text-white hover:bg-white/20"
              onClick={() => {
                const element = document.getElementById("game-types");
                element?.scrollIntoView({ behavior: "smooth" });
              }}
              data-testid="button-how-it-works"
            >
              How It Works
            </Button>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-12">
            {[
              { label: "Active Players", value: "1,247", icon: Users },
              { label: "Games Played", value: "12.4K", icon: Trophy },
              { label: "Total Volume", value: "2,847 SOL", icon: Coins },
            ].map((stat) => (
              <div key={stat.label} className="bg-white/5 backdrop-blur-sm rounded-lg p-4 border border-white/10">
                <stat.icon className="w-6 h-6 text-cyan-400 mx-auto mb-2" />
                <div className="text-2xl font-bold text-white">{stat.value}</div>
                <div className="text-sm text-blue-200">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Game Lobby */}
      <div className="flex-1 max-w-7xl mx-auto w-full px-6 py-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-3xl font-bold">Active Games</h2>
            <p className="text-muted-foreground">Join a match or create your own</p>
          </div>
          <Badge variant="secondary" className="text-sm">
            {waitingMatches.length} waiting
          </Badge>
        </div>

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
        ) : waitingMatches.length === 0 ? (
          <Card className="border-dashed">
            <CardContent className="flex flex-col items-center justify-center py-12">
              <Trophy className="w-16 h-16 text-muted-foreground mb-4" />
              <h3 className="text-xl font-semibold mb-2">No active games</h3>
              <p className="text-muted-foreground mb-4">Be the first to create a match!</p>
              <Button data-testid="button-create-match">Create Match</Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {waitingMatches.map((match) => {
              const Icon = GAME_ICONS[match.gameType as keyof typeof GAME_ICONS] || Coins;
              const iconColor = GAME_COLORS[match.gameType as keyof typeof GAME_COLORS];
              const gameName = GAME_NAMES[match.gameType] || match.gameType;

              return (
                <Card key={match.id} className="hover-elevate" data-testid={`card-match-${match.id}`}>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium flex items-center gap-2">
                      <Icon className={`w-4 h-4 ${iconColor}`} />
                      {gameName}
                    </CardTitle>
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
                        <span className="font-mono text-sm">{match.player1Wallet.slice(0, 4)}...{match.player1Wallet.slice(-4)}</span>
                      </div>
                      <Button className="w-full" size="sm" data-testid={`button-join-${match.id}`}>
                        Join Game
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}

        {/* Game Types Section */}
        <div className="mt-12" id="game-types">
          <h2 className="text-2xl font-bold mb-6">Available Games</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { name: "Coinflip", icon: Coins, color: "from-cyan-500 to-blue-600", url: "/game/coinflip" },
              { name: "Dice Duel", icon: Dices, color: "from-blue-500 to-indigo-600", url: "/game/dice" },
              { name: "Rock Paper Scissors", icon: Hand, color: "from-purple-500 to-pink-600", url: "/game/rps" },
              { name: "High-Low", icon: TrendingUp, color: "from-green-500 to-teal-600", url: "/game/highlow" },
            ].map((game) => (
              <Link key={game.name} href={game.url}>
                <Card className="hover-elevate active-elevate-2 cursor-pointer" data-testid={`card-game-${game.name.toLowerCase().replace(/\s+/g, '-')}`}>
                  <CardContent className="pt-6">
                    <div className={`w-16 h-16 rounded-lg bg-gradient-to-br ${game.color} flex items-center justify-center mx-auto mb-4`}>
                      <game.icon className="w-8 h-8 text-white" />
                    </div>
                    <h3 className="text-center font-semibold">{game.name}</h3>
                    <p className="text-center text-sm text-muted-foreground mt-1">PvP Betting</p>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
