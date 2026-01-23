"use client";

import { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
} from "recharts";

interface PlayerStats {
  username: string;
  uuid: string; // add this
  elo: number;
  peakElo: number;
  wins: number;
  losses: number;
  bestWinstreak: number;
  currentWinStreak: number;
  banned: boolean;
  elos?: number[];
}

const DEFAULT_SEASON = "9";
const SEASONS = ["9", "7", "4", "3"];

export default function SearchStats() {
  const searchParams = useSearchParams();
  const [username, setUsername] = useState("");
  const [season, setSeason] = useState(DEFAULT_SEASON); // Default season
  const [player, setPlayer] = useState<PlayerStats | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const fetchStats = async (name: string, seasonVal: string) => {
    if (!name.trim()) return;

    setLoading(true);
    setError("");
    setPlayer(null);

    try {
      // 1. Get UUID from Mojang API
      const mojangRes = await fetch(
        `/api/mojang-uuid?username=${encodeURIComponent(name)}`
      );

      if (!mojangRes.ok) {
        setError("Player not found.");
        return;
      }

      const mojangData = await mojangRes.json();
      const uuid = mojangData.id;

      // 2. Use UUID in the stats API request
      const res = await fetch(
        `/api/stats?uuid=${encodeURIComponent(uuid)}&season=${seasonVal}`
      );

      if (!res.ok) {
        const data = await res.json();
        setError(data?.error || "Player not found or server error.");
        return;
      }

      const json: Omit<PlayerStats, "uuid"> = await res.json();
      setPlayer({ ...json, uuid });

    } catch (err) {
      console.error(err);
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (username.trim()) {
      window.history.replaceState(
        {},
        "",
        `/stats?username=${encodeURIComponent(username)}&season=${season}`
      );
      fetchStats(username, season);
    }
  };

  // Load query params on first load or when they change
  useEffect(() => {
    const queryUsername = searchParams.get("username");
    const querySeason = searchParams.get("season");
    if (querySeason) setSeason(querySeason);
    if (queryUsername) {
      setUsername(queryUsername);
      fetchStats(queryUsername, querySeason || DEFAULT_SEASON);
    }
  }, [searchParams]);

  useEffect(() => {
    if (username.trim()) {
      fetchStats(username, season);
      window.history.replaceState(
        {},
        "",
        `/stats?username=${encodeURIComponent(username)}&season=${season}`
      );
    }
  }, [season]);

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
    <div className="max-w-2xl mx-auto mt-6 p-4 bg-black/60 rounded-lg shadow-md">
      <h1 className="text-white text-xl font-bold mb-4 text-center">
        Search Player Stats
      </h1>

      <form onSubmit={handleSubmit} className="flex gap-2 mb-6" noValidate>
        {/* Username input */}
        <input
          type="text"
          name="username"
          value={username}
          autoComplete="new-password"
          onChange={(e) => setUsername(e.target.value)}
          placeholder="Enter player username..."
          className="flex-1 p-2 text-gray-300 border rounded-md focus:ring-2 focus:ring-purple-500 focus:outline-none"
        />

        {/* Season selector */}
        <select
          value={season}
          onChange={(e) => setSeason(e.target.value)}
          className="p-2 text-gray-300 border rounded-md bg-black/50"
        >
          {SEASONS.map((s) => (
            <option key={s} value={s}>
              Season {s}
            </option>
          ))}
        </select>

        {/* Search button */}
        <button
          type="submit"
          disabled={loading}
          className="px-3 py-2 text-white bg-gray-600 rounded-md hover:bg-purple-700 transition"
        >
          {loading ? "Searching..." : "Search"}
        </button>
      </form>

      {error && <p className="text-red-500 text-center">{error}</p>}

      {/* Player stats display */}
      {player && (
        <div className="border bg-gray-700/5 border-gray-200 rounded-lg p-4 shadow-sm">
          <div className="flex justify-center items-center gap-20 mb-6">
            <div className="flex items-center justify-center">
              <Image
                src={`https://mc-heads.net/body/${player.uuid}/500`}
                alt={player.username}
                width={80}
                height={80}
                className="w-30 h-auto"
              />
            </div>

            <div className="text-left">
              <div className="flex items-center gap-2 mb-2">
                <h2 className="text-white text-xl font-bold">
                  {player.username}
                </h2>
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
              </div>
              <ul className="text-white space-y-2">
                <li>
                  <strong>Current Elo:</strong> {player.elo}
                </li>
                <li>
                  <strong>Peak Elo:</strong> {player.peakElo}
                </li>
                <li>
                  <strong>Games Played:</strong> {player.wins + player.losses}
                </li>
                <li>
                  <strong>Win record:</strong> {player.wins}-{player.losses}
                </li>
                <li>
                  <strong>Win rate:</strong>{" "}
                  {(
                    (player.wins / (player.wins + player.losses || 1)) *
                    100
                  ).toFixed(1)}
                  %
                </li>
                <li>
                  <strong>Winstreak:</strong> {player.currentWinStreak}
                </li>
                <li>
                  <strong>Best Winstreak:</strong> {player.bestWinstreak}
                </li>
                <li>
                  <strong>Banned:</strong>{" "}
                  {player.banned ? (
                    <span className="font-bold text-red-500">Yes</span>
                  ) : (
                    <span>No</span>
                  )}
                </li>
              </ul>
            </div>
          </div>

          {/* Elo Chart */}
          {player.elos && player.elos.length > 0 && (
            <div className="mt-8">
              <h3 className="text-white text-lg font-semibold mb-3">
                Elo Over Time
              </h3>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart
                    data={player.elos.map((Elo, idx) => ({ match: idx, Elo }))}
                    margin={{ top: 5, right: 20, bottom: 5, left: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#444" />
                    <XAxis dataKey="match" stroke="#fff" tick={false} />
                    <YAxis
                      stroke="#fff"
                      domain={[
                        Math.min(...player.elos),
                        Math.max(...player.elos),
                      ]}
                    />
                    <Tooltip
                      contentStyle={{ backgroundColor: "#222", borderColor: "#555" }}
                      labelStyle={{ color: "#fff" }}
                      labelFormatter={(label) => `Game ${label}`}
                    />
                    <Line
                      type="monotone"
                      dataKey="Elo"
                      stroke="#8b5cf6"
                      strokeWidth={2}
                      dot={false}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          {/* Link to view games */}
          <div className="mt-4 flex justify-center">
            <Link
              href={`/games/search?username=${encodeURIComponent(
                username
              )}&season=${season}`}
              className="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition-all"
            >
              View Games
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
