import { useState } from "react";
import { Wallet, ChevronDown, Copy, ExternalLink, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useToast } from "@/hooks/use-toast";
import { Badge } from "@/components/ui/badge";

// Mock wallet providers
const WALLET_PROVIDERS = [
  { name: "Phantom", icon: "👻", color: "from-purple-500 to-purple-700" },
  { name: "Solflare", icon: "🔥", color: "from-orange-500 to-red-600" },
  { name: "Backpack", icon: "🎒", color: "from-blue-500 to-cyan-600" },
];

export function WalletButton() {
  const [isOpen, setIsOpen] = useState(false);
  const [connected, setConnected] = useState(false);
  const [walletAddress, setWalletAddress] = useState("");
  const [balance, setBalance] = useState(0);
  const { toast } = useToast();

  const connectWallet = (provider: string) => {
    // Mock wallet connection
    const mockAddress = `${provider.slice(0, 4)}...${Math.random().toString(36).slice(2, 6)}`;
    const mockBalance = (Math.random() * 10).toFixed(4);
    
    setWalletAddress(mockAddress);
    setBalance(parseFloat(mockBalance));
    setConnected(true);
    setIsOpen(false);
    
    toast({
      title: "Wallet Connected",
      description: `Connected to ${provider}`,
    });
  };

  const disconnectWallet = () => {
    setConnected(false);
    setWalletAddress("");
    setBalance(0);
    toast({
      title: "Wallet Disconnected",
      description: "Successfully disconnected from wallet",
    });
  };

  const copyAddress = () => {
    navigator.clipboard.writeText(walletAddress);
    toast({
      title: "Address Copied",
      description: "Wallet address copied to clipboard",
    });
  };

  if (connected) {
    return (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" className="gap-2" data-testid="button-wallet-dropdown">
            <Wallet className="h-4 w-4" />
            <span className="font-mono text-sm">{walletAddress}</span>
            <Badge variant="secondary" className="ml-1">
              {balance} SOL
            </Badge>
            <ChevronDown className="h-4 w-4 opacity-50" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56">
          <div className="px-2 py-2">
            <div className="text-sm font-medium">Wallet</div>
            <div className="text-xs text-muted-foreground font-mono mt-1">{walletAddress}</div>
            <div className="text-sm font-semibold mt-2">{balance} SOL</div>
          </div>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={copyAddress} data-testid="button-copy-address">
            <Copy className="h-4 w-4 mr-2" />
            Copy Address
          </DropdownMenuItem>
          <DropdownMenuItem data-testid="link-view-explorer">
            <ExternalLink className="h-4 w-4 mr-2" />
            View on Explorer
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={disconnectWallet} className="text-destructive" data-testid="button-disconnect">
            <LogOut className="h-4 w-4 mr-2" />
            Disconnect
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    );
  }

  return (
    <>
      <Button 
        onClick={() => setIsOpen(true)} 
        className="bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700"
        data-testid="button-connect-wallet"
      >
        <Wallet className="h-4 w-4 mr-2" />
        Connect Wallet
      </Button>

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="sm:max-w-md" data-testid="dialog-connect-wallet">
          <DialogHeader>
            <DialogTitle>Connect Wallet</DialogTitle>
            <DialogDescription>
              Choose your preferred Solana wallet to get started
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-3 py-4">
            {WALLET_PROVIDERS.map((provider) => (
              <Button
                key={provider.name}
                variant="outline"
                className="h-16 justify-start hover-elevate active-elevate-2"
                onClick={() => connectWallet(provider.name)}
                data-testid={`button-wallet-${provider.name.toLowerCase()}`}
              >
                <div className={`w-10 h-10 rounded-md bg-gradient-to-br ${provider.color} flex items-center justify-center text-2xl mr-3`}>
                  {provider.icon}
                </div>
                <div className="text-left">
                  <div className="font-semibold">{provider.name}</div>
                  <div className="text-xs text-muted-foreground">Connect to {provider.name}</div>
                </div>
              </Button>
            ))}
          </div>

          <div className="text-xs text-muted-foreground text-center">
            By connecting, you agree to our Terms of Service
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
