"use client";

import { useState, useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";

interface Player {
  name: string;
  elo: number;
  uuid: string;
}

interface Game {
  _id: string;
  type: string;
  finishTime: number | null;
  players: Player[] | Player[][];
  won: boolean;
  status: string;
}

const DEFAULT_SEASON = "9";
const SEASONS = ["9", "7", "4", "3"];

export default function SearchGamesPage() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [username, setUsername] = useState("");
  const [query, setQuery] = useState("");
  const [season, setSeason] = useState(DEFAULT_SEASON); // <-- default season
  const [allGames, setAllGames] = useState<Game[]>([]);
  const [searchedPlayerId, setSearchedPlayerId] = useState<string | null>(null);

  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const itemsPerPage = 10;

  // Sync state from URL
  useEffect(() => {
    const usernameParam = searchParams.get("username") || "";
    const seasonParam = searchParams.get("season") || DEFAULT_SEASON;
    const pageParam = parseInt(searchParams.get("page") || "1");
    setUsername(usernameParam);
    setQuery(usernameParam);
    setSeason(seasonParam);
    setPage(pageParam);
  }, [searchParams]);

  // Fetch all games and auto-update
useEffect(() => {
  if (!query) {
    setAllGames([]);
    return;
  }

  const fetchGames = async () => {
    setLoading(true);
    try {
      // Step 1: Get UUID from username
      const uuidRes = await fetch(
        `/api/mojang-uuid?username=${encodeURIComponent(query)}`,
        { cache: "no-store" }
      );
      const uuidData = await uuidRes.json();
      const uuid = uuidData.id;

      setSearchedPlayerId(uuid);

      if (!uuid) {
        setAllGames([]);
        setLoading(false);
        return;
      }

      // Step 2: Fetch games using UUID
      const gamesRes = await fetch(
        `/api/games/by-player?uuid=${uuid}&season=${season}`,
        { cache: "no-store" }
      );
      const gamesData = await gamesRes.json();
      setAllGames(gamesData.games || []);
    } catch (err) {
      console.error(err);
      setAllGames([]);
    } finally {
      setLoading(false);
    }
  };

  fetchGames();
  const intervalId = setInterval(fetchGames, 15000); // auto-update every 15s
  return () => clearInterval(intervalId);
}, [query, season]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = username.trim();
    setPage(1);

    if (trimmed === "") {
      setQuery("");
      router.replace(`/games/search?season=${season}`);
    } else {
      setQuery(trimmed);
      router.replace(
        `/games/search?username=${encodeURIComponent(trimmed)}&season=${season}`
      );
    }
  };

  const totalPages = Math.ceil(allGames.length / itemsPerPage);
  const pagedGames = allGames.slice(
    (page - 1) * itemsPerPage,
    page * itemsPerPage
  );

const highlightPlayer = (
  players: Player[] | Player[][],
  isSolo: boolean,
  searchedUuid: string | null
) => {
  if (!searchedUuid) return isSolo ? (players as Player[]) : (players as Player[][]);

  if (isSolo) {
    const [p1, p2] = players as Player[];
    return p1.uuid === searchedUuid ? [p1, p2] : [p2, p1];
  } else {
    const [team1, team2] = players as Player[][];
    const team1Has = team1.some((p) => p.uuid === searchedUuid);
    return team1Has ? [team1, team2] : [team2, team1];
  }
};

  const formatDate12h = (ts: number) => {
    const d = new Date(ts);
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const dd = String(d.getDate()).padStart(2, "0");
    const yy = String(d.getFullYear()).slice(-2);

    let hours = d.getHours();
    const ampm = hours >= 12 ? "PM" : "AM";
    hours = hours % 12 || 12;
    const hh = String(hours).padStart(2, "0");

    const min = String(d.getMinutes()).padStart(2, "0");
    return `${mm}/${dd}/${yy} ${hh}:${min} ${ampm}`;
  };

  const goToPage = (newPage: number) => {
    setPage(newPage);
  };

  return (
    <div className="max-w-2xl mx-auto mt-6 p-4 bg-black/60 rounded-lg shadow-md">
      <h1 className="text-white text-xl font-bold mb-4 text-center">
        Search Player Games
      </h1>

      <form onSubmit={handleSubmit} className="flex gap-2 mb-4" noValidate>
        {/* Username input */}
        <input
          type="text"
          name="username"
          value={username}
          autoComplete="new-password"
          autoCorrect="off"
          autoCapitalize="off"
          spellCheck="false"
          inputMode="text"
          onChange={(e) => setUsername(e.target.value)}
          placeholder="Enter player username..."
          className="flex-1 p-2 text-gray-300 border rounded-md focus:ring-2 focus:ring-purple-500 focus:outline-none"
        />

        {/* Season dropdown */}
        <select
          value={season}
          onChange={(e) => {
            const newSeason = e.target.value;
            setSeason(newSeason);

            // Build the base URL with or without username
            if (query.trim()) {
              router.replace(
                `/games/search?username=${encodeURIComponent(query)}&season=${newSeason}`
              );
            } else {
              router.replace(`/games/search?season=${newSeason}`);
            }
          }}
          className="p-2 text-gray-300 border rounded-md bg-black/50 focus:ring-2 focus:ring-purple-500 focus:outline-none"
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

      {/* No games message */}
      {pagedGames.length === 0 && query && !loading && (
        <p className="text-gray-400 text-sm">
          No games found for &quot;{query}&quot;.
        </p>
      )}

      {/* Games list */}
      <div className="space-y-2">
        {pagedGames.map((game) => {
          const isSolo = game.type === "SOLO";

          const [left, right] = highlightPlayer(game.players, isSolo, searchedPlayerId);

          return (
            <div
              key={game._id}
              className={`relative flex justify-between items-center p-2 border rounded-lg bg-black/30 ${
                game.status === "PLAYING"
                  ? "border-white"
                  : game.won
                  ? "border-green-600"
                  : "border-red-600"
              }`}
            >
              {game.status === "PLAYING" && (
                <span className="absolute top-1 right-1 px-1.5 py-0.5 text-[10px] font-bold text-white bg-red-600 rounded animate-pulse">
                  LIVE
                </span>
              )}

              {isSolo ? (
                <div className="flex items-center space-x-2">
                  <Link
                    href={`/stats?username=${encodeURIComponent(
                      (left as Player).name
                    )}`}
                    className="text-gray-100 font-medium text-sm hover:underline"
                  >
                    {(left as Player).name}
                  </Link>
                  <span className="text-purple-700 font-bold text-xs">VS</span>
                  <Link
                    href={`/stats?username=${encodeURIComponent(
                      (right as Player).name
                    )}`}
                    className="text-gray-100 font-medium text-sm hover:underline"
                  >
                    {(right as Player).name}
                  </Link>
                </div>
              ) : (
                <div className="flex items-center space-x-2">
                  <p className="text-gray-100 font-medium text-sm">
                    {(left as Player[]).map((p) => (
                      <Link
                        key={p.name}
                        href={`/stats?username=${encodeURIComponent(p.name)}`}
                        className="hover:underline mr-1"
                      >
                        {p.name}
                      </Link>
                    ))}
                  </p>
                  <span className="text-purple-700 font-bold text-xs">VS</span>
                  <p className="text-gray-100 font-medium text-sm">
                    {(right as Player[]).map((p) => (
                      <Link
                        key={p.name}
                        href={`/stats?username=${encodeURIComponent(p.name)}`}
                        className="hover:underline mr-1"
                      >
                        {p.name}
                      </Link>
                    ))}
                  </p>
                </div>
              )}

              {game.finishTime && (
                <span className="text-xs text-gray-400 ml-2 whitespace-nowrap">
                  {formatDate12h(game.finishTime)}
                </span>
              )}
            </div>
          );
        })}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center items-center space-x-2 mt-4 text-sm">
          <button
            disabled={page === 1 || loading}
            onClick={() => goToPage(1)}
            className="px-2 py-1 text-white bg-gray-700 rounded disabled:opacity-50"
          >
            First
          </button>
          <button
            disabled={page === 1 || loading}
            onClick={() => goToPage(page - 1)}
            className="px-2 py-1 text-white bg-gray-700 rounded disabled:opacity-50"
          >
            Prev
          </button>
          <span className="text-white">
            Page {page} of {totalPages}
          </span>
          <button
            disabled={page === totalPages || loading}
            onClick={() => goToPage(page + 1)}
            className="px-2 py-1 text-white bg-gray-700 rounded disabled:opacity-50"
          >
            Next
          </button>
          <button
            disabled={page === totalPages || loading}
            onClick={() => goToPage(totalPages)}
            className="px-2 py-1 text-white bg-gray-700 rounded disabled:opacity-50"
          >
            Last
          </button>
        </div>
      )}
    </div>
  );
}
