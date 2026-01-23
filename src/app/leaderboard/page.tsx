"use client";

import { Suspense } from "react";
import LeaderboardInner from "./leaderboard";

export default function LeaderboardPage() {
  return (
    <Suspense fallback={<div>Loading leaderboard...</div>}>
      <LeaderboardInner />
    </Suspense>
  );
}