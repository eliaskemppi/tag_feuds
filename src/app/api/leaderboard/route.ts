import { NextRequest, NextResponse } from "next/server";
import { MongoClient } from "mongodb";

interface Player {
  minecraftName?: string;
  overallStats?: {
    elo?: { current?: number; highest?: number };
    wins?: number;
    losses?: number;
    winstreak?: { highest?: number; current?: number };
  };
  blacklisted?: boolean;
  minecraftUUID?: string;
}

interface LeaderboardEntry {
  username: string;
  elo: number;
  peakElo: number;
  wins: number;
  losses: number;
  bestWinstreak: number;
  currentWinStreak: number;
  banned: boolean;
  minecraftUUID?: string;
}

const client = new MongoClient(process.env.MONGODB_URI!);

export async function GET(req: NextRequest) {
  const season = req.nextUrl.searchParams.get("season") ?? "9";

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
    const col = db.collection<Player>("players");

    const docs = await col.find({}).toArray();

    const leaderboard: LeaderboardEntry[] = docs.map((doc) => ({
      username: doc.minecraftName || "Unknown",
      elo: doc.overallStats?.elo?.current ?? 0,
      peakElo: doc.overallStats?.elo?.highest ?? 0,
      wins: doc.overallStats?.wins ?? 0,
      losses: doc.overallStats?.losses ?? 0,
      bestWinstreak: doc.overallStats?.winstreak?.highest ?? 0,
      currentWinStreak: doc.overallStats?.winstreak?.current ?? 0,
      banned: doc.blacklisted || false,
      minecraftUUID: doc.minecraftUUID,
    }));

    return NextResponse.json(leaderboard);
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: String(err) }, { status: 500 });
  } finally {
    await client.close();
  }
}
