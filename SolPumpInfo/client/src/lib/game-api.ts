import { apiRequest, queryClient } from "./queryClient";
import type { Match } from "@shared/schema";

export async function createMatch(
  gameType: string,
  betAmount: string,
  walletAddress: string
): Promise<Match> {
  const match = await apiRequest("POST", "/api/matches", {
    gameType,
    betAmount,
    walletAddress,
  });
  
  queryClient.invalidateQueries({ queryKey: ["/api/matches"] });
  return match;
}

export async function joinMatch(
  matchId: string,
  walletAddress: string
): Promise<Match> {
  const match = await apiRequest("POST", `/api/matches/${matchId}/join`, {
    matchId,
    walletAddress,
  });
  
  queryClient.invalidateQueries({ queryKey: ["/api/matches"] });
  return match;
}

export async function makeChoice(
  matchId: string,
  walletAddress: string,
  choice: string
): Promise<Match> {
  const match = await apiRequest("POST", `/api/matches/${matchId}/choice`, {
    matchId,
    walletAddress,
    choice,
  });
  
  queryClient.invalidateQueries({ queryKey: ["/api/matches"] });
  return match;
}
