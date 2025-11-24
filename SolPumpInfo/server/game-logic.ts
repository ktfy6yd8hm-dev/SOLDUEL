import { randomBytes, createHash } from "crypto";

// Generate provably fair seed
export function generateProvablyFairSeed(): { seed: string; hash: string } {
  const seed = randomBytes(32).toString("hex");
  const hash = createHash("sha256").update(seed).digest("hex");
  return { seed, hash };
}

// Coinflip game logic
export function playCoinflip(
  seed: string,
  player1Choice: string,
  player2Choice: string
): { result: string; winner: 1 | 2 | null } {
  const hash = createHash("sha256").update(seed).digest("hex");
  const numericValue = parseInt(hash.substring(0, 8), 16);
  const result = numericValue % 2 === 0 ? "heads" : "tails";
  
  let winner: 1 | 2 | null = null;
  if (player1Choice === result) winner = 1;
  else if (player2Choice === result) winner = 2;
  
  return { result, winner };
}

// Dice duel game logic
export function playDiceDuel(seed: string): {
  player1Roll: number;
  player2Roll: number;
  winner: 1 | 2 | null;
} {
  const hash = createHash("sha256").update(seed).digest("hex");
  
  // Use different parts of the hash for each player
  const player1Roll = (parseInt(hash.substring(0, 8), 16) % 6) + 1;
  const player2Roll = (parseInt(hash.substring(8, 16), 16) % 6) + 1;
  
  let winner: 1 | 2 | null = null;
  if (player1Roll > player2Roll) winner = 1;
  else if (player2Roll > player1Roll) winner = 2;
  
  return { player1Roll, player2Roll, winner };
}

// Rock Paper Scissors game logic
export function playRockPaperScissors(
  player1Choice: string,
  player2Choice: string
): { winner: 1 | 2 | null; result: string } {
  const choices = ["rock", "paper", "scissors"];
  
  if (!choices.includes(player1Choice) || !choices.includes(player2Choice)) {
    return { winner: null, result: "invalid" };
  }
  
  if (player1Choice === player2Choice) {
    return { winner: null, result: "tie" };
  }
  
  const winConditions: Record<string, string> = {
    rock: "scissors",
    paper: "rock",
    scissors: "paper",
  };
  
  let winner: 1 | 2 | null = null;
  let result = "";
  
  if (winConditions[player1Choice] === player2Choice) {
    winner = 1;
    result = `${player1Choice} beats ${player2Choice}`;
  } else {
    winner = 2;
    result = `${player2Choice} beats ${player1Choice}`;
  }
  
  return { winner, result };
}

// High-Low game logic
export function playHighLow(
  seed: string,
  player1Prediction: string,
  player2Prediction: string
): {
  currentCard: number;
  nextCard: number;
  winner: 1 | 2 | null;
  result: string;
} {
  const hash = createHash("sha256").update(seed).digest("hex");
  
  // Generate two cards (1-13, where 1=Ace, 11=Jack, 12=Queen, 13=King)
  const currentCard = (parseInt(hash.substring(0, 8), 16) % 13) + 1;
  const nextCard = (parseInt(hash.substring(8, 16), 16) % 13) + 1;
  
  const actualResult = nextCard > currentCard ? "higher" : nextCard < currentCard ? "lower" : "same";
  
  let winner: 1 | 2 | null = null;
  let result = `Current: ${currentCard}, Next: ${nextCard} (${actualResult})`;
  
  if (actualResult === "same") {
    // Tie if cards are the same
    winner = null;
    result += " - Tie (same cards)";
  } else {
    const player1Correct = player1Prediction === actualResult;
    const player2Correct = player2Prediction === actualResult;
    
    if (player1Correct && !player2Correct) {
      winner = 1;
    } else if (player2Correct && !player1Correct) {
      winner = 2;
    } else {
      winner = null;
      result += " - Tie (both correct or both wrong)";
    }
  }
  
  return { currentCard, nextCard, winner, result };
}

// Calculate payout with house fee
export function calculatePayout(betAmount: string, houseFeePercent: string): {
  totalPot: number;
  houseFee: number;
  winnerPayout: number;
} {
  const bet = parseFloat(betAmount);
  const feePercent = parseFloat(houseFeePercent);
  
  const totalPot = bet * 2;
  const houseFee = totalPot * (feePercent / 100);
  const winnerPayout = totalPot - houseFee;
  
  return { totalPot, houseFee, winnerPayout };
}
