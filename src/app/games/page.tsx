"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";

interface PlayerInfo {
  username: string;
  elo: number;
  result?: "WIN" | "LOSS" | null;
}

interface Game {
  _id: string;
  gameNumber: number;
  type: "SOLO" | "DUO";
  players: PlayerInfo[] | PlayerInfo[][]; // SOLO = PlayerInfo[], DUO = PlayerInfo[][]
  status: "PLAYING" | "FINISHED";
}

export default function GamesPage() {
  const [games, setGames] = useState<Game[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchGames = async () => {
      try {
        const res = await fetch("/api/games");
        if (!res.ok) throw new Error("Failed to fetch games");
        const data = await res.json();
        setGames(data);
      } catch (err) {
        console.error(err);
        setError("Could not load active games.");
      } finally {
        setLoading(false);
      }
    };

    fetchGames();

    const intervalId = window.setInterval(fetchGames, 10000);
    return () => clearInterval(intervalId);
  }, []);

  if (loading)
    return <p className="text-center text-white">Loading live games...</p>;
  if (error) return <p className="text-center text-red-500">{error}</p>;

  // Helper: check if game should be gold tinted
  const isGoldGame = (game: Game) => {
    if (game.type === "SOLO") {
      const [p1, p2] = game.players as PlayerInfo[];
      return (p1.elo >= 1250 && p2.elo >= 1250);
    } else {
      const [team1, team2] = game.players as PlayerInfo[][];

      const avgElo = (team: PlayerInfo[]) =>
        team.reduce((sum, p) => sum + p.elo, 0) / team.length;

      const team1Avg = avgElo(team1);
      const team2Avg = avgElo(team2);

      return (team1Avg >= 1250 && team2Avg >= 1250)
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-4 bg-black/60 rounded-xl shadow-md">
      <h1 className="text-white text-2xl font-bold text-center">
        Live Games
      </h1>
      <div className="flex justify-center mb-6">
      </div>
      {games.length === 0 ? (
        <p className="text-center text-gray-400">No live games right now.</p>
      ) : (
        <ul className="space-y-6">
          {games.map((game) => {
            const gold = isGoldGame(game);

            return (
              <li
                key={game._id}
                className={`border p-4 rounded-lg ${
                  gold
                    ? "border-gray-500 bg-gray-500/10 shadow-gray-300/40"
                    : "border-gray-700 bg-black/30"
                }`}
              >
              <p className="text-center text-gray-600 font-medium mb-2">
                Game #{game.gameNumber}
              </p>

              {gold && (
                <p className="text-center text-gray-200 font-bold mb-3">
                  ⚔️ High Elo Game ⚔️
                </p>
              )}
                {game.type === "SOLO" ? (
                  <div className="flex items-center justify-center gap-6 text-white">
                    {/* Player 1 */}
                    <Link
                      href={`/games/search?username=${(game.players as PlayerInfo[])[0].username}`}
                      className="flex flex-col items-center gap-1 w-32 hover:opacity-80 transition"
                    >
                      <Image
                        src={`https://mc-heads.net/avatar/${(game.players as PlayerInfo[])[0].username}/60`}
                        alt={(game.players as PlayerInfo[])[0].username}
                        width={40}
                        height={40}
                        className="w-8 h-8 rounded-full"
                      />
                      <span
                        className={`font-semibold ${
                          (game.players as PlayerInfo[])[0].result === "WIN"
                            ? "text-green-400"
                            : (game.players as PlayerInfo[])[0].result === "LOSS"
                            ? "text-red-400"
                            : ""
                        }`}
                      >
                        {(game.players as PlayerInfo[])[0].username}
                      </span>
                      <span className="text-sm text-gray-300">
                        {(game.players as PlayerInfo[])[0].elo} Elo
                      </span>
                    </Link>

                    {/* VS */}
                    <div className="flex flex-col items-center">
                      <span className="text-purple-400 font-bold text-xl">VS</span>
                    </div>

                    {/* Player 2 */}
                    <Link
                      href={`/games/search?username=${(game.players as PlayerInfo[])[1].username}`}
                      className="flex flex-col items-center gap-1 w-32 hover:opacity-80 transition"
                    >
                      <Image
                        src={`https://mc-heads.net/avatar/${(game.players as PlayerInfo[])[1].username}/60`}
                        alt={(game.players as PlayerInfo[])[1].username}
                        width={40}
                        height={40}
                        className="w-8 h-8 rounded-full"
                      />
                      <span
                        className={`font-semibold ${
                          (game.players as PlayerInfo[])[1].result === "WIN"
                            ? "text-green-400"
                            : (game.players as PlayerInfo[])[1].result === "LOSS"
                            ? "text-red-400"
                            : ""
                        }`}
                      >
                        {(game.players as PlayerInfo[])[1].username}
                      </span>
                      <span className="text-sm text-gray-300">
                        {(game.players as PlayerInfo[])[1].elo} Elo
                      </span>
                    </Link>
                  </div>
                ) : (
                  <div className="flex flex-row items-center justify-center gap-6 text-white">
                    {/* Team 1 */}
                    <div className="flex flex-col gap-2 items-end md:flex-row md:gap-4 md:items-center">
                      {(game.players as PlayerInfo[][])[0].map((player, i) => (
                        <Link
                          key={i}
                          href={`/games/search?username=${player.username}`}
                          className="flex flex-col items-center gap-1 w-20 md:w-32 hover:opacity-80 transition"
                        >
                          <Image
                            src={`https://mc-heads.net/avatar/${player.username}/60`}
                            alt={player.username}
                            width={40}
                            height={40}
                            className="hidden md:block w-8 h-8 rounded-full"
                          />
                          <span
                            className={`font-semibold text-center ${
                              player.result === "WIN"
                                ? "text-green-400"
                                : player.result === "LOSS"
                                ? "text-red-400"
                                : ""
                            }`}
                          >
                            {player.username}
                          </span>
                          <span className="text-sm text-gray-300 text-center">
                            {player.elo} Elo
                          </span>
                        </Link>
                      ))}
                    </div>

                    {/* VS */}
                    <div className="flex flex-col items-center mx-2 md:mx-6">
                      <span className="text-purple-400 font-bold text-xl">
                        VS
                      </span>
                    </div>

                    {/* Team 2 */}
                    <div className="flex flex-col gap-2 items-start md:flex-row md:gap-4 md:items-center">
                      {(game.players as PlayerInfo[][])[1].map((player, i) => (
                        <Link
                          key={i}
                          href={`/games/search?username=${player.username}`}
                          className="flex flex-col items-center gap-1 w-20 md:w-32 hover:opacity-80 transition"
                        >
                          <Image
                            src={`https://mc-heads.net/avatar/${player.username}/60`}
                            alt={player.username}
                            width={40}
                            height={40}
                            className="hidden md:block w-8 h-8 rounded-full"
                          />
                          <span
                            className={`font-semibold text-center ${
                              player.result === "WIN"
                                ? "text-green-400"
                                : player.result === "LOSS"
                                ? "text-red-400"
                                : ""
                            }`}
                          >
                            {player.username}
                          </span>
                          <span className="text-sm text-gray-300 text-center">
                            {player.elo} Elo
                          </span>
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
