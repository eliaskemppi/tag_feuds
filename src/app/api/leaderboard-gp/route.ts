import { NextResponse } from "next/server";
import { MongoClient } from "mongodb";

const client = new MongoClient(process.env.MONGODB_URI!);

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const type = searchParams.get("type") || "money";

  try {
    await client.connect();
    const db = client.db(process.env.DB_NAME_S9);
    const gamblersCol = db.collection("gamblers");
    const playersCol = db.collection("players");

    const gamblers = await gamblersCol.find({}).toArray();
    const playerDocs = await playersCol.find({}).toArray();

    const playerMap: Record<string, { minecraftName: string; minecraftUUID: string }> = {};
    playerDocs.forEach((p) => {
      playerMap[p.discordID] = {
        minecraftName: p.minecraftName,
        minecraftUUID: p.minecraftUUID,
      };
    });

    // Enrich gamblers with win rate
    const enriched = gamblers.map((g) => {
      const totalBets = (g.betsWon || 0) + (g.betsLost || 0);
      const winRate = totalBets > 0 ? g.betsWon / totalBets : 0;
      
      return {
        discordID: g.discordID,
        money: g.money,
        betsWon: g.betsWon || 0,
        betsLost: g.betsLost || 0,
        winRate,
      };
    });

    // Sort based on leaderboard type
    let sorted;
    if (type === "bets") {
      sorted = enriched.sort((a, b) => b.betsWon - a.betsWon);
    } else if (type === "winrate") {
      sorted = enriched.sort((a, b) => b.winRate - a.winRate);
    } else {
      // default = money
      sorted = enriched.sort((a, b) => b.money - a.money);
    }

    const entries = sorted.map((g, idx) => {
      const player = playerMap[g.discordID];
      return {
        rank: idx + 1,
        discordID: g.discordID,
        username: player?.minecraftName || "<" + g.discordID + ">",
        minecraftUUID: player?.minecraftUUID || "",
        money: g.money,
        betsWon: g.betsWon,
        betsLost: g.betsLost,
        winRate: g.winRate,
      };
    });

    return NextResponse.json({ entries });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Failed to fetch leaderboard" }, { status: 500 });
  } finally {
    await client.close();
  }
}
