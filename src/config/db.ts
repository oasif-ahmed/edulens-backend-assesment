import { Db, MongoClient } from "mongodb";
import config from "./index.js";

let client: MongoClient | null = null;
let db: Db | null = null;

export async function connectDB(): Promise<Db> {
  if (db) return db;

  if (!config.mongodb_uri) {
    throw new Error("MONGODB_URI is not defined in environment variables");
  }

  client = new MongoClient(config.mongodb_uri);
  await client.connect();
  db = client.db(config.mongodb_db_name);
  await db.command({ ping: 1 });
  console.log(`MongoDB connected successfully (db: ${config.mongodb_db_name})`);
  return db;
}

export function getDB(): Db {
  if (!db) {
    throw new Error("Database not initialized. Call connectDB() first.");
  }
  return db;
}

export async function disconnectDB(): Promise<void> {
  if (client) {
    await client.close();
    client = null;
    db = null;
  }
}
