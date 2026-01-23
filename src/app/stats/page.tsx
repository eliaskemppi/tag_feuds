"use client";

import { Suspense } from "react";
import StatsClient from "./stats-client";

export default function StatsPage() {
  return (
    <Suspense fallback={<div className="text-white p-4">Loading stats...</div>}>
      <StatsClient />
    </Suspense>
  );
}