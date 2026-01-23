"use client";

import { Suspense } from "react";
import SearchGames from "./search-games";

export default function SearchGamesPage() {
  return (
    <Suspense fallback={<div className="text-white p-4">Loading search...</div>}>
      <SearchGames />
    </Suspense>
  );
}
