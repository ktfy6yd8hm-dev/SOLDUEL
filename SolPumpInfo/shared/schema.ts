import { sql } from "drizzle-orm";
import { pgTable, text, varchar, decimal, timestamp, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Game types enum
export const GameType = {
  COINFLIP: "coinflip",
  DICE_DUEL: "dice_duel",
  ROCK_PAPER_SCISSORS: "rock_paper_scissors",
  HIGH_LOW: "high_low",
} as const;

export type GameTypeValue = typeof GameType[keyof typeof GameType];

// Match status enum
export const MatchStatus = {
  WAITING: "waiting",
  IN_PROGRESS: "in_progress",
  COMPLETED: "completed",
  CANCELLED: "cancelled",
} as const;

export type MatchStatusValue = typeof MatchStatus[keyof typeof MatchStatus];

// Game matches table
export const matches = pgTable("matches", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  gameType: varchar("game_type").notNull(),
  betAmount: decimal("bet_amount", { precision: 18, scale: 9 }).notNull(),
  status: varchar("status").notNull().default("waiting"),
  player1Wallet: varchar("player1_wallet").notNull(),
  player2Wallet: varchar("player2_wallet"),
  player1Choice: varchar("player1_choice"),
  player2Choice: varchar("player2_choice"),
  winnerWallet: varchar("winner_wallet"),
  houseFeePercent: decimal("house_fee_percent", { precision: 5, scale: 2 }).notNull().default("2.00"),
  provablyFairSeed: varchar("provably_fair_seed").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  completedAt: timestamp("completed_at"),
});

export const insertMatchSchema = createInsertSchema(matches).omit({
  id: true,
  createdAt: true,
  completedAt: true,
});

export type InsertMatch = z.infer<typeof insertMatchSchema>;
export type Match = typeof matches.$inferSelect;

// Transactions table
export const transactions = pgTable("transactions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  matchId: varchar("match_id").notNull(),
  walletAddress: varchar("wallet_address").notNull(),
  amount: decimal("amount", { precision: 18, scale: 9 }).notNull(),
  type: varchar("type").notNull(), // "bet" | "win" | "house_fee"
  txHash: varchar("tx_hash"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertTransactionSchema = createInsertSchema(transactions).omit({
  id: true,
  createdAt: true,
});

export type InsertTransaction = z.infer<typeof insertTransactionSchema>;
export type Transaction = typeof transactions.$inferSelect;

// Frontend-only types for runtime data
export interface Player {
  wallet: string;
  choice?: string;
  isReady: boolean;
}

export interface GameState {
  matchId: string;
  gameType: GameTypeValue;
  betAmount: string;
  status: MatchStatusValue;
  player1: Player;
  player2?: Player;
  winner?: string;
  provablyFairSeed: string;
  houseFeePercent: string;
  result?: {
    player1Result?: number | string;
    player2Result?: number | string;
    description: string;
  };
}

// WebSocket message types
export interface WSMessage {
  type: 
    | "match_created" 
    | "player_joined" 
    | "choice_made" 
    | "game_complete" 
    | "error" 
    | "match_list_update";
  payload: any;
}

// Validation schemas
export const createMatchSchema = z.object({
  gameType: z.enum([
    GameType.COINFLIP,
    GameType.DICE_DUEL,
    GameType.ROCK_PAPER_SCISSORS,
    GameType.HIGH_LOW,
  ]),
  betAmount: z.string().refine((val) => {
    const num = parseFloat(val);
    return !isNaN(num) && num > 0 && num <= 100;
  }, "Bet amount must be between 0 and 100 SOL"),
  walletAddress: z.string().min(32, "Valid Solana wallet address required"),
});

export const joinMatchSchema = z.object({
  matchId: z.string().uuid(),
  walletAddress: z.string().min(32, "Valid Solana wallet address required"),
});

export const makeChoiceSchema = z.object({
  matchId: z.string().uuid(),
  walletAddress: z.string().min(32),
  choice: z.string(),
});
