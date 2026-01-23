// api/stats/route.ts
import { NextRequest, NextResponse } from "next/server";
import { MongoClient } from "mongodb";

interface Player {
  minecraftName?: string;
  minecraftUUID?: string;
  overallStats?: {
    elo?: { current?: number; highest?: number };
    wins?: number;
    losses?: number;
    winstreak?: { highest?: number; current?: number };
  };
  blacklisted?: boolean;
  _id?: unknown;
}

interface PlayerStats {
  username: string;
  minecraftUUID: string;
  elo: number;
  peakElo: number;
  wins: number;
  losses: number;
  bestWinstreak: number;
  currentWinStreak: number;
  banned: boolean;
  elos?: number[]; // only for single player (Elo history)
}

interface EloRecord {
  newElo: number;
}

const uri = process.env.MONGODB_URI!;
let client: MongoClient | null = null;

async function getClient() {
  if (!client) {
    client = new MongoClient(uri);
    await client.connect();
  }
  return client;
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const uuid = searchParams.get("uuid")?.toLowerCase();
  const season = searchParams.get("season") ?? "9";

  try {
    const client = await getClient();
    const dbName = process.env[`DB_NAME_S${season}`];

    if (!dbName) {
      return NextResponse.json(
        { error: `Database for season ${season} not found.` },
        { status: 400 }
      );
    }

    const db = client.db(dbName);
    const playersCol = db.collection<Player>("players");
    const elorecordsCol = db.collection<EloRecord>("elorecords");

    // Single player stats lookup
    if (uuid) {
      const doc = await playersCol.findOne({
        minecraftUUID: uuid,
      });

      if (!doc) {
        return NextResponse.json(
          { error: "This player did not register this season" },
          { status: 404 }
        );
      }

      const playerRef = `players.${String(doc._id)}`;

      // Elo history for this player
      const records = await elorecordsCol
        .find({ player: playerRef })
        .project({ _id: 0, newElo: 1 })
        .toArray();

      const newElos = records.map((r) => r.newElo);

      const result: PlayerStats = {
        username: doc.minecraftName || "Unknown",
        minecraftUUID: doc.minecraftUUID || "",
        elo: doc.overallStats?.elo?.current ?? 0,
        peakElo: doc.overallStats?.elo?.highest ?? 0,
        wins: doc.overallStats?.wins ?? 0,
        losses: doc.overallStats?.losses ?? 0,
        bestWinstreak: doc.overallStats?.winstreak?.highest ?? 0,
        currentWinStreak: doc.overallStats?.winstreak?.current ?? 0,
        banned: doc.blacklisted || false,
        elos: [1000, ...newElos],
      };

      return NextResponse.json(result);
    }

    // Leaderboard (no Elo history)
    const docs = await playersCol.find({}).toArray();
    const leaderboard: PlayerStats[] = docs.map((d) => ({
      username: d.minecraftName || "Unknown",
      minecraftUUID: d.minecraftUUID || "",
      elo: d.overallStats?.elo?.current ?? 0,
      peakElo: d.overallStats?.elo?.highest ?? 0,
      wins: d.overallStats?.wins ?? 0,
      losses: d.overallStats?.losses ?? 0,
      bestWinstreak: d.overallStats?.winstreak?.highest ?? 0,
      currentWinStreak: d.overallStats?.winstreak?.current ?? 0,
      banned: d.blacklisted || false,
    }));

    return NextResponse.json(leaderboard);
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}
