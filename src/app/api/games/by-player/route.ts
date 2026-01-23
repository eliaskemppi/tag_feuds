import { NextRequest, NextResponse } from "next/server";
import { MongoClient, ObjectId } from "mongodb";

const client = new MongoClient(process.env.MONGODB_URI!);

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const uuid = searchParams.get("uuid");
  const season = searchParams.get("season") ?? "9";

  if (!uuid) {
    return NextResponse.json({ error: "Missing uuid" }, { status: 400 });
  }

  try {
    await client.connect();

    const dbName = process.env[`DB_NAME_S${season}`];
    if (!dbName) {
      return NextResponse.json(
        { error: `Database for season ${season} not found.` },
        { status: 400 }
      );
    }

    const db = client.db(dbName);
    const playersCol = db.collection("players");
    const gamesCol = db.collection("games");

    // Find player by minecraftUUID
    const player = await playersCol.findOne({ minecraftUUID: uuid });

    if (!player) {
      return NextResponse.json({ games: [] });
    }

    const playerId = `players.${player._id.toString()}`;

    // Query all non-aborted games for this player
    const query = {
      status: { $ne: "ABORTED" },
      $or: [
        { player1: playerId },
        { player2: playerId },
        { player3: playerId },
        { player4: playerId },
      ],
    };

    const games = await gamesCol
      .find(query)
      .sort({ status: -1, finishTime: -1 }) // PLAYING first, then recent games
      .toArray();

    // Collect all player IDs to fetch their info
    const allPlayerIds = new Set<string>();
    games.forEach((game) => {
      ["player1", "player2", "player3", "player4"].forEach((key) => {
        if (game[key]) allPlayerIds.add(game[key].replace("players.", ""));
      });
    });

    const playerDocs = await playersCol
      .find({ _id: { $in: Array.from(allPlayerIds).map((id) => new ObjectId(id)) } })
      .toArray();

    const playerMap: Record<string, { name: string; elo: number; uuid: string }> = {};
    playerDocs.forEach((p) => {
      playerMap[p._id.toString()] = {
        name: p.minecraftName,
        elo: p.overallStats?.elo?.value || 0,
        uuid: p.minecraftUUID,
      };
    });

    const gamesWithUsernames = games.map((game) => {
      const getPlayer = (id: string) => {
        const cleanId = id.replace("players.", "");
        return playerMap[cleanId] || { name: "Unknown", elo: 0 };
      };

      const searchedPlayerId = player._id.toString();
      let won = false;

      if (game.type === "SOLO") {
        if (game.player1 === `players.${searchedPlayerId}`) {
          won = game.player1Vote === "I_WON";
        } else if (game.player2 === `players.${searchedPlayerId}`) {
          won = game.player1Vote !== "I_WON";
        }
      } else if (game.type === "DUO") {
        const team1 = [game.player1, game.player2];
        const team2 = [game.player3, game.player4];

        if (team1.includes(`players.${searchedPlayerId}`)) {
          won = game.player1Vote === "I_WON";
        } else if (team2.includes(`players.${searchedPlayerId}`)) {
          won = game.player1Vote !== "I_WON";
        }
      }

return {
  _id: game._id,
  type: game.type,
  finishTime: game.finishTime || null,
  won,
  status: game.status,
  players:
    game.type === "SOLO"
      ? [getPlayer(game.player1), getPlayer(game.player2)]
      : [
          [getPlayer(game.player1), getPlayer(game.player2)],
          [getPlayer(game.player3), getPlayer(game.player4)],
        ],
};
    });

    return NextResponse.json({ games: gamesWithUsernames });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Failed to fetch games" }, { status: 500 });
  } finally {
    await client.close();
  }
}
