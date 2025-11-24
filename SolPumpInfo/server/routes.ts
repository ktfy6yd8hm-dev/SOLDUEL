import type { Express } from "express";
import { createServer, type Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import { storage } from "./storage";
import { 
  createMatchSchema, 
  joinMatchSchema, 
  makeChoiceSchema,
  MatchStatus,
  type WSMessage 
} from "@shared/schema";
import {
  generateProvablyFairSeed,
  playCoinflip,
  playDiceDuel,
  playRockPaperScissors,
  playHighLow,
  calculatePayout,
} from "./game-logic";

export async function registerRoutes(app: Express): Promise<Server> {
  const httpServer = createServer(app);

  // Set up WebSocket server on a distinct path
  const wss = new WebSocketServer({ server: httpServer, path: '/ws' });
  const clients = new Set<WebSocket>();

  // Broadcast to all connected clients
  function broadcast(message: WSMessage) {
    clients.forEach((client) => {
      if (client.readyState === WebSocket.OPEN) {
        client.send(JSON.stringify(message));
      }
    });
  }

  wss.on('connection', (ws) => {
    clients.add(ws);
    console.log('WebSocket client connected');

    ws.on('close', () => {
      clients.delete(ws);
      console.log('WebSocket client disconnected');
    });

    ws.on('error', (error) => {
      console.error('WebSocket error:', error);
      clients.delete(ws);
    });
  });

  // Get all matches
  app.get("/api/matches", async (req, res) => {
    try {
      const matches = await storage.getAllMatches();
      res.json(matches);
    } catch (error) {
      console.error("Error fetching matches:", error);
      res.status(500).json({ error: "Failed to fetch matches" });
    }
  });

  // Get matches by status
  app.get("/api/matches/status/:status", async (req, res) => {
    try {
      const { status } = req.params;
      const matches = await storage.getMatchesByStatus(status);
      res.json(matches);
    } catch (error) {
      console.error("Error fetching matches by status:", error);
      res.status(500).json({ error: "Failed to fetch matches" });
    }
  });

  // Create new match
  app.post("/api/matches", async (req, res) => {
    try {
      const validatedData = createMatchSchema.parse(req.body);
      const { seed, hash } = generateProvablyFairSeed();

      const match = await storage.createMatch({
        gameType: validatedData.gameType,
        betAmount: validatedData.betAmount,
        status: MatchStatus.WAITING,
        player1Wallet: validatedData.walletAddress,
        player2Wallet: null,
        player1Choice: null,
        player2Choice: null,
        winnerWallet: null,
        houseFeePercent: "2.00",
        provablyFairSeed: hash, // Store hash initially, reveal seed later
      });

      // Store the actual seed separately (in a real app, this would be encrypted)
      (storage as any).setMatchSeed(match.id, seed);

      // Create bet transaction
      await storage.createTransaction({
        matchId: match.id,
        walletAddress: validatedData.walletAddress,
        amount: validatedData.betAmount,
        type: "bet",
        txHash: null,
      });

      // Log house fee for this match
      const houseFee = (parseFloat(validatedData.betAmount) * 0.02).toFixed(2);
      console.log(`House fee for match ${match.id}: ${houseFee} SOL → ${process.env.HOUSE_WALLET}`);

      broadcast({
        type: "match_created",
        payload: match,
      });

      res.json(match);
    } catch (error: any) {
      console.error("Error creating match:", error);
      res.status(400).json({ error: error.message || "Failed to create match" });
    }
  });

  // Join existing match
  app.post("/api/matches/:id/join", async (req, res) => {
    try {
      const { id } = req.params;
      const validatedData = joinMatchSchema.parse(req.body);

      const match = await storage.getMatch(id);
      if (!match) {
        return res.status(404).json({ error: "Match not found" });
      }

      if (match.status !== MatchStatus.WAITING) {
        return res.status(400).json({ error: "Match is not available to join" });
      }

      if (match.player1Wallet === validatedData.walletAddress) {
        return res.status(400).json({ error: "Cannot join your own match" });
      }

      const updatedMatch = await storage.updateMatch(id, {
        player2Wallet: validatedData.walletAddress,
        status: MatchStatus.IN_PROGRESS,
      });

      // Create bet transaction for player 2
      await storage.createTransaction({
        matchId: id,
        walletAddress: validatedData.walletAddress,
        amount: match.betAmount,
        type: "bet",
        txHash: null,
      });

      broadcast({
        type: "player_joined",
        payload: updatedMatch,
      });

      res.json(updatedMatch);
    } catch (error: any) {
      console.error("Error joining match:", error);
      res.status(400).json({ error: error.message || "Failed to join match" });
    }
  });

  // Make a choice in a game
  app.post("/api/matches/:id/choice", async (req, res) => {
    try {
      const { id } = req.params;
      const validatedData = makeChoiceSchema.parse(req.body);

      const match = await storage.getMatch(id);
      if (!match) {
        return res.status(404).json({ error: "Match not found" });
      }

      if (match.status !== MatchStatus.IN_PROGRESS) {
        return res.status(400).json({ error: "Match is not in progress" });
      }

      // Determine which player is making the choice
      const isPlayer1 = match.player1Wallet === validatedData.walletAddress;
      const isPlayer2 = match.player2Wallet === validatedData.walletAddress;

      if (!isPlayer1 && !isPlayer2) {
        return res.status(403).json({ error: "You are not a player in this match" });
      }

      // Update the match with the player's choice
      const updates: Partial<typeof match> = isPlayer1
        ? { player1Choice: validatedData.choice }
        : { player2Choice: validatedData.choice };

      const updatedMatch = await storage.updateMatch(id, updates);

      if (!updatedMatch) {
        return res.status(500).json({ error: "Failed to update match" });
      }

      broadcast({
        type: "choice_made",
        payload: updatedMatch,
      });

      // If both players have made their choices, execute the game
      if (updatedMatch.player1Choice && updatedMatch.player2Choice) {
        await executeGame(updatedMatch);
      }

      res.json(updatedMatch);
    } catch (error: any) {
      console.error("Error making choice:", error);
      res.status(400).json({ error: error.message || "Failed to make choice" });
    }
  });

  // Execute game logic and determine winner
  async function executeGame(match: any) {
    const seed = (storage as any).getMatchSeed(match.id) || match.provablyFairSeed;
    let winnerNumber: 1 | 2 | null = null;
    let resultDescription = "";

    // Execute game based on type
    switch (match.gameType) {
      case "coinflip": {
        const result = playCoinflip(seed, match.player1Choice!, match.player2Choice!);
        winnerNumber = result.winner;
        resultDescription = `Result: ${result.result}`;
        break;
      }
      case "dice_duel": {
        const result = playDiceDuel(seed);
        winnerNumber = result.winner;
        resultDescription = `Player 1: ${result.player1Roll}, Player 2: ${result.player2Roll}`;
        break;
      }
      case "rock_paper_scissors": {
        const result = playRockPaperScissors(match.player1Choice!, match.player2Choice!);
        winnerNumber = result.winner;
        resultDescription = result.result;
        break;
      }
      case "high_low": {
        const result = playHighLow(seed, match.player1Choice!, match.player2Choice!);
        winnerNumber = result.winner;
        resultDescription = result.result;
        break;
      }
    }

    // Determine winner wallet
    const winnerWallet = winnerNumber === 1 
      ? match.player1Wallet 
      : winnerNumber === 2 
      ? match.player2Wallet 
      : null;

    // Calculate payouts
    const { houseFee, winnerPayout } = calculatePayout(
      match.betAmount,
      match.houseFeePercent
    );

    // Update match with results
    const finalMatch = await storage.updateMatch(match.id, {
      status: MatchStatus.COMPLETED,
      winnerWallet,
      completedAt: new Date(),
      provablyFairSeed: seed, // Reveal the actual seed
    });

    // Create transactions for winner and house fee
    if (winnerWallet) {
      await storage.createTransaction({
        matchId: match.id,
        walletAddress: winnerWallet,
        amount: winnerPayout.toString(),
        type: "win",
        txHash: null,
      });
    }

    await storage.createTransaction({
      matchId: match.id,
      walletAddress: "HOUSE",
      amount: houseFee.toString(),
      type: "house_fee",
      txHash: null,
    });

    // Broadcast game completion
    broadcast({
      type: "game_complete",
      payload: {
        match: finalMatch,
        result: {
          winner: winnerNumber,
          description: resultDescription,
          payout: winnerWallet ? winnerPayout : 0,
        },
      },
    });
  }

  // Get all transactions
  app.get("/api/transactions", async (req, res) => {
    try {
      const transactions = await storage.getAllTransactions();
      res.json(transactions);
    } catch (error) {
      console.error("Error fetching transactions:", error);
      res.status(500).json({ error: "Failed to fetch transactions" });
    }
  });

  // Get transactions by wallet
  app.get("/api/transactions/wallet/:address", async (req, res) => {
    try {
      const { address } = req.params;
      const transactions = await storage.getTransactionsByWallet(address);
      res.json(transactions);
    } catch (error) {
      console.error("Error fetching wallet transactions:", error);
      res.status(500).json({ error: "Failed to fetch transactions" });
    }
  });

  return httpServer;
}
