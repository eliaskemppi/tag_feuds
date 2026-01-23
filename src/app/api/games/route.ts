import { NextResponse } from "next/server";
import { MongoClient, ObjectId } from "mongodb";

const client = new MongoClient(process.env.MONGODB_URI!);

export async function GET() {
  try {
    await client.connect();
    const db = client.db(process.env.DB_NAME_S9);
    const gamesCol = db.collection("games");
    const playersCol = db.collection("players");

    const now = Date.now();
    const FIFTEEN_SECONDS = 15 * 1000;

const TWO_HOURS = 2 * 60 * 60 * 1000;

// Get games that are still active or just finished (within 15s), but only if they started less than 2h ago
const games = await gamesCol
  .find({
    $and: [
      {
        $or: [
          { status: "PLAYING" },
          { status: "FINISHED", finishTime: { $gte: now - FIFTEEN_SECONDS } },
        ],
      },
      { startTime: { $gte: now - TWO_HOURS } },
    ],
  })
  .toArray();
    // Collect all player IDs
    const playerIds = new Set<string>();
    games.forEach((game) => {
      ["player1", "player2", "player3", "player4"].forEach((key) => {
        if (game[key]) {
          playerIds.add(game[key].replace("players.", ""));
        }
      });
    });

    const playerIdsArray = Array.from(playerIds).map((id) => new ObjectId(id));

    // Fetch player usernames + stats
    const players = await playersCol
      .find({ _id: { $in: playerIdsArray } })
      .toArray();

    // Map _id -> username
    const playerMap: Record<string, string> = {};
    players.forEach((p) => {
      playerMap[p._id.toString()] = p.minecraftName || "Unknown";
    });

    const getPlayerInfo = (playerStr: string, vote?: string) => {
      const id = playerStr.replace("players.", "");
      const name = playerMap[id] || "Unknown";
      const playerDoc = players.find((p) => p._id.toString() === id);
      const elo = playerDoc?.overallStats?.elo?.current ?? 0;

      return {
        username: name,
        elo,
        result:
          vote === "I_WON" ? "WIN" : vote === "I_LOST" ? "LOSS" : null,
      };
    };

    // Transform games
    const gamesWithUsernames = games.map((game) => {
      if (game.type === "SOLO") {
        return {
          ...game,
          players: [
            getPlayerInfo(game.player1, game.player1Vote),
            getPlayerInfo(game.player2, game.player2Vote),
          ],
        };
      } else if (game.type === "DUO") {
        return {
          ...game,
          players: [
            [
              getPlayerInfo(game.player1, game.player1Vote),
              getPlayerInfo(game.player2, game.player2Vote),
            ],
            [
              getPlayerInfo(game.player3, game.player3Vote),
              getPlayerInfo(game.player4, game.player4Vote),
            ],
          ],
        };
      } else {
        return { ...game, players: [] };
      }
    });

    return NextResponse.json(gamesWithUsernames);
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { error: "Failed to load active games" },
      { status: 500 }
    );
  } finally {
    await client.close();
  }
}
