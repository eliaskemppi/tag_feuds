"use client";

import { useEffect, useState } from "react";
import { usePathname, useSearchParams, useRouter } from "next/navigation";
import Image from "next/image";

interface Player {
  username: string;
  elo: number;
  peakElo: number;
  wins: number;
  losses: number;
  bestWinstreak: number;
  currentWinStreak: number;
  banned: boolean;
  minecraftUUID: string;
}

// SEASON CONSTANTS
const DEFAULT_SEASON = "9";
const SEASONS = ["9", "7", "4", "3"];

export default function Leaderboard() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const router = useRouter();

  const initialSeason = searchParams.get("season") ?? DEFAULT_SEASON;
  const [season, setSeason] = useState(initialSeason);
  const [search, setSearch] = useState("");
  const [data, setData] = useState<Player[]>([]);
  const [loading, setLoading] = useState(true);
  const [sortBy, setSortBy] = useState<
    | "currentElo"
    | "peakElo"
    | "wins"
    | "winrate"
    | "currentWinstreak"
    | "bestWinstreak"
    | "totalGames"
  >("currentElo");

  useEffect(() => {
    if (!searchParams.get("season")) {
      router.replace(`?season=${season}`);
    }
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/leaderboard?season=${season}`);
      if (!res.ok) {
        setData([]);
        return;
      }
      const json: Player[] = await res.json();
      const activePlayers = json.filter((p) => !p.banned && p.elo > 0);
      setData(activePlayers);
    } catch (err) {
      console.error(err);
      setData([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [pathname, season]);

  const handlePlayerClick = async (player: Player) => {
    try {
      const res = await fetch(`/api/mojang-uuid?uuid=${player.minecraftUUID}`);
      if (!res.ok) throw new Error("Failed to fetch current name");
      const json = await res.json();
      const currentName = json.name;
      router.push(`/stats?username=${encodeURIComponent(currentName)}&season=${season}`);
    } catch (err) {
      console.error("Error fetching current name:", err);
    }
  };

  // Sorting & filtering
  const sortedData = [...data]
    .filter((p) => {
      if (sortBy === "currentElo" || sortBy === "peakElo") return p.wins + p.losses > 0;
      if (sortBy === "winrate") return p.wins + p.losses >= 10;
      if (sortBy === "wins") return p.wins > 0;
      if (sortBy === "currentWinstreak") return p.currentWinStreak > 0;
      if (sortBy === "bestWinstreak") return p.bestWinstreak > 0;
      if (sortBy === "totalGames") return p.wins + p.losses > 0;
      return true;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case "currentElo": return b.elo - a.elo;
        case "peakElo": return b.peakElo - a.peakElo;
        case "wins": return b.wins - a.wins;
        case "winrate": return b.wins / (b.wins + b.losses || 1) - a.wins / (a.wins + a.losses || 1);
        case "currentWinstreak": return b.currentWinStreak - a.currentWinStreak;
        case "bestWinstreak": return b.bestWinstreak - a.bestWinstreak;
        case "totalGames": return b.wins + b.losses - (a.wins + a.losses);
        default: return 0;
      }
    })
    .map((player, index) => ({ ...player, rank: index + 1 }));

  const filteredData = sortedData.filter((p) =>
    p.username.toLowerCase().includes(search.toLowerCase())
  );

  const getDisplayValue = (player: Player) => {
    switch (sortBy) {
      case "currentElo": return player.elo;
      case "peakElo": return player.peakElo;
      case "wins": return player.wins;
      case "winrate": return ((player.wins / (player.wins + player.losses)) * 100).toFixed(1) + "%";
      case "currentWinstreak": return player.currentWinStreak;
      case "bestWinstreak": return player.bestWinstreak;
      case "totalGames": return player.wins + player.losses;
    }
  };

  const getRankInfo = (elo: number) => {
    if (elo <= 999) return { src: "/Bronze.png", name: "Bronze" };
    if (elo <= 1099) return { src: "/Silver.png", name: "Silver" };
    if (elo <= 1199) return { src: "/Gold.png", name: "Gold" };
    if (elo <= 1299) return { src: "/Platinum.png", name: "Platinum" };
    if (elo <= 1399) return { src: "/Diamond.png", name: "Diamond" };
    if (elo <= 1499) return { src: "/Emerald.png", name: "Emerald" };
    return { src: "/Champion.png", name: "Champion" };
  };

  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="text-3xl font-extrabold mb-6 text-center text-gray-200">
        Ranked Leaderboard
      </h1>

      {/* Search, sort, and season controls */}
      <div className="flex flex-col sm:flex-row gap-4 mb-6 items-center">
        <input
          type="text"
          placeholder="Search username..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="bg-black/60 backdrop-blur-md text-white placeholder-white/70 border border-white/20 p-3 rounded-lg shadow-sm focus:ring-2 focus:ring-purple-500 focus:outline-none w-full sm:w-1/2"
        />
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
          className="bg-black/60 backdrop-blur-md text-white border border-white/20 p-3 rounded-lg shadow-sm focus:ring-2 focus:ring-purple-500 focus:outline-none"
        >
          <option value="currentElo">Current Elo</option>
          <option value="peakElo">Best Elo</option>
          <option value="wins">Wins</option>
          <option value="winrate">Win Rate</option>
          <option value="currentWinstreak">Current Winstreak</option>
          <option value="bestWinstreak">Best Winstreak</option>
          <option value="totalGames">Total Games</option>
        </select>

        <select
          value={season}
          onChange={(e) => {
            const newSeason = e.target.value;
            setSeason(newSeason);
            router.replace(`?season=${newSeason}`);
          }}
          className="bg-black/60 backdrop-blur-md text-white border border-white/20 p-3 rounded-lg shadow-sm focus:ring-2 focus:ring-purple-500 focus:outline-none"
        >
          {SEASONS.map((s) => (
            <option key={s} value={s}>
              Season {s}
            </option>
          ))}
        </select>
      </div>

      {/* Leaderboard table */}
      <div className="overflow-x-auto">
        <table className="w-full table-auto bg-black/40 rounded-lg shadow-md overflow-hidden backdrop-blur-sm">
          <thead className="bg-black/80 text-white text-left">
            <tr>
              <th className="p-3">Rank</th>
              <th className="p-3">Username</th>
              <th className="p-3 text-right">
                {sortBy === "currentElo"
                  ? "Current Elo"
                  : sortBy === "peakElo"
                  ? "Best Elo"
                  : sortBy === "wins"
                  ? "Wins"
                  : sortBy === "winrate"
                  ? "Win Rate"
                  : sortBy === "currentWinstreak"
                  ? "Current Winstreak"
                  : sortBy === "bestWinstreak"
                  ? "Best Winstreak"
                  : "Total Games"}
              </th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={3} className="text-gray-300 p-4 text-center">
                  Loading...
                </td>
              </tr>
            ) : filteredData.length === 0 ? (
              <tr>
                <td colSpan={3} className="p-4 text-center text-gray-500">
                  No players found.
                </td>
              </tr>
            ) : (
              filteredData.map((player, idx) => (
                <tr
                  key={player.minecraftUUID}
                  className={
                    idx % 2 === 0
                      ? "bg-black/20 hover:bg-purple-700 transition cursor-pointer"
                      : "bg-black/30 hover:bg-purple-700 transition cursor-pointer"
                  }
                  onClick={() => handlePlayerClick(player)}
                >
                  <td className="text-white p-3 font-medium">{player.rank}</td>
                  <td className="text-white p-3 flex items-center gap-2">
                    <Image
                      src={`https://mc-heads.net/avatar/${player.minecraftUUID}/100`}
                      alt={player.username}
                      width={40}
                      height={40}
                      className="w-8 h-8 rounded-full"
                    />
                    <span className="text-purple-300 hover:underline">{player.username}</span>
                    {(() => {
                      const rank = getRankInfo(player.elo);
                      return (
                        <Image
                          src={rank.src}
                          alt={rank.name}
                          width={40}
                          height={40}
                          title={rank.name}
                          className="w-4 h-4 object-contain"
                        />
                      );
                    })()}
                  </td>
                  <td className="text-white p-3 text-right font-semibold">
                    {getDisplayValue(player)}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      {sortBy === "winrate" && (
        <p className="text-xs text-gray-400 mt-2">
          Only players with at least 10 total games played (wins + losses) are shown.
        </p>
      )}
    </div>
  );
}
