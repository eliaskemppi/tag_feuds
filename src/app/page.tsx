"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";

const DEFAULT_SEASON = "9";
const SEASONS = ["9", "7", "4", "3"];

export default function Home() {
  const [stats, setStats] = useState<{ players: number; games: number; gameTime: number } | null>(null);
  const [selectedSeason, setSelectedSeason] = useState(DEFAULT_SEASON);

  const fetchStats = (season: string) => {
    fetch(`/api/home-stats?season=${season}`)
      .then((res) => res.json())
      .then((data) => setStats(data))
      .catch((err) => {
        console.error("Failed to fetch stats:", err);
        setStats(null);
      });
  };

  useEffect(() => {
    fetchStats(selectedSeason);
  }, [selectedSeason]);

  const formatGameTime = (ms: number) => {
    const hours = Math.floor(ms / (1000 * 60 * 60));
    const minutes = Math.floor((ms % (1000 * 60 * 60)) / (1000 * 60));
    return `${hours}h ${minutes}m`;
  };

  return (
    <div className="flex flex-col items-center justify-center h-full text-white p-6">
      {/* --- SEASON DROPDOWN --- */}
      <div className="absolute top-6 right-6">
        <select
          value={selectedSeason}
          onChange={(e) => setSelectedSeason(e.target.value)}
          className="bg-gray-800 text-white border border-gray-600 rounded-lg px-3 py-2 shadow-md focus:outline-none focus:ring-2 focus:ring-purple-500"
        >
          {SEASONS.map((season) => (
            <option key={season} value={season}>
              Season {season}
            </option>
          ))}
        </select>
      </div>

      {/* --- BIG IMAGE --- */}
      <div className="mb-6">
        <Image
          src="/menu-icon.png"
          alt="Tag Feuds Logo"
          width={150}
          height={150}
          priority
        />
      </div>

      <div className="text-center max-w-2xl mb-8">
        <h1 className="text-white text-5xl font-extrabold mb-6 text-blue-500">
          Welcome to Ranked Tag Feuds
        </h1>
        <p className="text-white text-lg text-gray-600 mb-8">
          Track your progress in Tag Feuds Ranked with leaderboards, detailed player stats, and match history.
        </p>
        <div className="flex justify-center gap-4">
          <Link href="/leaderboard">
            <button className="px-6 py-3 bg-gray-600 hover:bg-purple-700 text-white font-semibold rounded-lg shadow-lg transition">
              View Leaderboard
            </button>
          </Link>
          <Link href="/games">
            <button className="px-6 py-3 bg-gray-600 hover:bg-purple-700 text-white font-semibold rounded-lg shadow-lg transition">
              View Live Games
            </button>
          </Link>
        </div>
      </div>
      
      {stats ? (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 text-center">
          <div className="bg-gray-800 p-4 rounded-xl shadow-lg">
            <h2 className="text-2xl font-bold text-purple-400">{stats.players}</h2>
            <p className="text-gray-400">Registered Players</p>
          </div>
          <div className="bg-gray-800 p-4 rounded-xl shadow-lg">
            <h2 className="text-2xl font-bold text-purple-400">{stats.games}</h2>
            <p className="text-gray-400">Games Played</p>
          </div>
          <div className="bg-gray-800 p-4 rounded-xl shadow-lg">
            <h2 className="text-2xl font-bold text-purple-400">
              {formatGameTime(stats.gameTime)}
            </h2>
            <p className="text-gray-400">Total Game Time</p>
          </div>
        </div>
      ) : (
        <p className="text-gray-400">Loading stats...</p>
      )}
    </div>
  );
}
