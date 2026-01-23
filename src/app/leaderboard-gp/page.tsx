"use client";

import { useState, useEffect, useCallback } from "react";
import Image from "next/image";

interface LeaderboardEntry {
  rank: number;
  discordID: string;
  username: string;
  minecraftUUID: string;
  money: number;
  betsWon: number;
  betsLost: number;
  winRate: number;
}

// Extended type with displayRank
interface LeaderboardDisplayEntry extends LeaderboardEntry {
  displayRank: number;
}

const DEFAULT_SEASON = "9";
const SEASONS = ["9", "7", "4", "3"];

export default function Leaderboard() {
  const [data, setData] = useState<LeaderboardEntry[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [type, setType] = useState<"GP" | "bets" | "winrate">("GP");

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/leaderboard-gp?type=${type}`);
      const result = await res.json();
      setData(result.entries || []);
    } catch (err) {
      console.error(err);
      setData([]);
    } finally {
      setLoading(false);
    }
  }, [type]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Filter + winrate condition
  const filteredData = data
    .filter((p) => p.username.toLowerCase().includes(search.toLowerCase()))
    .filter((p) => (type === "winrate" ? p.betsWon + p.betsLost >= 10 : true));

  // Add displayRank
  const displayData: LeaderboardDisplayEntry[] = filteredData.map((p, idx) => ({
    ...p,
    displayRank: idx + 1,
  }));

  const getColumnHeader = () => {
    switch (type) {
      case "bets":
        return "Bets Won";
      case "winrate":
        return "Win Rate";
      default:
        return "Current GP";
    }
  };

  const formatValue = (player: LeaderboardEntry) => {
    switch (type) {
      case "bets":
        return player.betsWon;
      case "winrate":
        return `${(player.winRate * 100).toFixed(1)}%`;
      default:
        return `${player.money.toLocaleString()} GP`;
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-4">
      <h1 className="text-3xl font-extrabold mb-6 text-center text-gray-200">
        GP Leaderboard
      </h1>

      <div className="flex flex-col sm:flex-row gap-4 mb-6 items-center">
        <input
          type="text"
          placeholder="Search username..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="bg-black/60 backdrop-blur-md text-white placeholder-white/70 border border-white/20 p-3 rounded-lg shadow-sm focus:ring-2 focus:ring-purple-500 focus:outline-none w-full sm:w-1/2"
        />
        <select
          value={type}
          onChange={(e) =>
            setType(e.target.value as "GP" | "bets" | "winrate")
          }
          className="bg-black/60 text-white border border-white/20 p-3 rounded-lg shadow-sm focus:ring-2 focus:ring-purple-500 focus:outline-none w-full sm:w-1/3"
        >
          <option value="GP">GP</option>
          <option value="bets">Bets Won</option>
          <option value="winrate">Win Rate</option>
        </select>
        <button
          onClick={fetchData}
          className="bg-gray-600 text-white px-5 py-3 rounded-lg shadow hover:bg-purple-700 transition-all w-full sm:w-auto"
          disabled={loading}
        >
          Refresh
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full table-auto bg-black/40 rounded-lg shadow-md overflow-hidden backdrop-blur-sm">
          <thead className="bg-black/80 text-white text-left">
            <tr>
              <th className="p-3">Rank</th>
              <th className="p-3">Username</th>
              <th className="p-3 text-right">{getColumnHeader()}</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={3} className="text-gray-300 p-4 text-center">
                  Loading...
                </td>
              </tr>
            ) : displayData.length === 0 ? (
              <tr>
                <td colSpan={3} className="p-4 text-center text-gray-500">
                  {type === "winrate"
                    ? "No players found (min 10 total bets required)."
                    : "No players found."}
                </td>
              </tr>
            ) : (
              displayData.map((player, idx) => (
                <tr
                  key={player.discordID}
                  className={
                    (idx + 1) % 2 === 0
                      ? "bg-black/20 hover:bg-purple-700 transition"
                      : "bg-black/30 hover:bg-purple-700 transition"
                  }
                >
                  <td className="text-white p-3 font-medium">
                    {player.displayRank}
                  </td>
                  <td className="text-white p-3">
                    <div className="flex items-center gap-2">
                      <Image
                        src={`https://mc-heads.net/avatar/${player.username}/100`}
                        alt={player.username}
                        width={40}
                        height={40}
                        className="w-8 h-8 rounded-full"
                      />
                      <span>{player.username}</span>
                    </div>
                  </td>
                  <td className="text-white p-3 text-right font-semibold">
                    {formatValue(player)}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {type === "winrate" && (
        <p className="text-xs text-gray-400 mt-2">
          Only players with at least 10 total bets (wins + losses) are shown.
        </p>
      )}
    </div>
  );
}

