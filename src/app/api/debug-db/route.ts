import { NextResponse } from "next/server";
import { MongoClient, Document } from "mongodb";

const client = new MongoClient(process.env.MONGODB_URI!);

export async function GET() {
  try {
    await client.connect();
    const db = client.db(process.env.DB_NAME_S9);

    // List all collections
    const collections = await db.listCollections().toArray();

    const data: Record<string, Document[]> = {};

    for (const coll of collections) {
      if (coll.name === "games") {
        const playingGames = await db
          .collection("games")
          .find({ status: "PLAYING" })
          .toArray();

        const otherGames = await db
          .collection("games")
          .find({ status: { $ne: "PLAYING" } })
          .sort({ _id: -1 })
          .limit(10)
          .toArray();

        data[coll.name] = [...playingGames, ...otherGames];
      } else {
        data[coll.name] = await db
          .collection(coll.name)
          .find({})
          .sort({ _id: -1 })
          .limit(10)
          .toArray();
      }
    }

    return NextResponse.json(data);
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: String(err) }, { status: 500 });
  } finally {
    await client.close();
  }
}
