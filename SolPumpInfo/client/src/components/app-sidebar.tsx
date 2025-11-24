import { Home, Coins, Dices, Hand, TrendingUp, History, Shield, Wallet } from "lucide-react";
import { Link, useLocation } from "wouter";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarFooter,
} from "@/components/ui/sidebar";
import { Badge } from "@/components/ui/badge";

const gameItems = [
  {
    title: "Home",
    url: "/",
    icon: Home,
  },
  {
    title: "Coinflip",
    url: "/game/coinflip",
    icon: Coins,
    color: "text-cyan-400",
  },
  {
    title: "Dice Duel",
    url: "/game/dice",
    icon: Dices,
    color: "text-blue-400",
  },
  {
    title: "Rock Paper Scissors",
    url: "/game/rps",
    icon: Hand,
    color: "text-purple-400",
  },
  {
    title: "High-Low",
    url: "/game/highlow",
    icon: TrendingUp,
    color: "text-green-400",
  },
];

const otherItems = [
  {
    title: "Transaction History",
    url: "/history",
    icon: History,
  },
  {
    title: "Provably Fair",
    url: "/provably-fair",
    icon: Shield,
  },
];

export function AppSidebar() {
  const [location] = useLocation();

  return (
    <Sidebar>
      <SidebarHeader className="p-4 border-b border-sidebar-border">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-md bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center">
            <Wallet className="w-5 h-5 text-white" />
          </div>
          <div className="flex flex-col">
            <span className="font-bold text-lg">SolDuel</span>
            <span className="text-xs text-muted-foreground">PvP Casino</span>
          </div>
        </div>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Games</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {gameItems.map((item) => {
                const isActive = location === item.url;
                return (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton asChild isActive={isActive}>
                      <Link href={item.url} data-testid={`link-${item.title.toLowerCase().replace(/\s+/g, '-')}`}>
                        <item.icon className={item.color || ""} />
                        <span>{item.title}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel>Account</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {otherItems.map((item) => {
                const isActive = location === item.url;
                return (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton asChild isActive={isActive}>
                      <Link href={item.url} data-testid={`link-${item.title.toLowerCase().replace(/\s+/g, '-')}`}>
                        <item.icon />
                        <span>{item.title}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="p-4 border-t border-sidebar-border">
        <div className="text-xs text-muted-foreground space-y-1">
          <div className="flex items-center justify-between">
            <span>House Fee:</span>
            <Badge variant="secondary" className="text-xs">2%</Badge>
          </div>
          <div className="flex items-center justify-between">
            <span>Network:</span>
            <Badge variant="outline" className="text-xs">Solana</Badge>
          </div>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
