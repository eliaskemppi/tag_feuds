import { NextResponse } from "next/server";
import { MongoClient } from "mongodb";

const client = new MongoClient(process.env.MONGODB_URI!);

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const season = searchParams.get("season");

    if (!season) {
      return NextResponse.json({ error: "Season is required" }, { status: 400 });
    }

    const dbNameEnvKey = `DB_NAME_S${season}`;
    const dbName = process.env[dbNameEnvKey];

    if (!dbName) {
      return NextResponse.json({ error: `No database found for season ${season}` }, { status: 400 });
    }

    await client.connect();
    const db = client.db(dbName);

    const playersCount = await db.collection("players").countDocuments();

    // Aggregate finished games for total count and duration
    const gameStats = await db.collection("games").aggregate([
      {
        $match: {
          status: "FINISHED",
          startTime: { $exists: true, $ne: null },
          finishTime: { $exists: true, $ne: null },
        },
      },
      {
        $group: {
          _id: null,
          totalGames: { $sum: 1 },
          totalDuration: {
            $sum: {
              $subtract: ["$finishTime", "$startTime"],
            },
          },
        },
      },
    ]).toArray();

    const totalGames = gameStats[0]?.totalGames || 0;
    const totalGameTime = gameStats[0]?.totalDuration || 0;

    return NextResponse.json({
      players: playersCount,
      games: totalGames,
      gameTime: totalGameTime,
    });
  } catch (error) {
    console.error("Error fetching stats:", error);
    return NextResponse.json({ error: "Failed to fetch stats" }, { status: 500 });
  }
}
