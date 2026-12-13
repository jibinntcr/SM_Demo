import { Db, MongoClient } from 'mongodb';

const DB_NAME = process.env.MONGODB_DB || 'infinio_gitex_2026';

declare global {
  // eslint-disable-next-line no-var
  var _mongoClientPromise: Promise<MongoClient> | undefined;
}

export function getMongoUri(): string | null {
  return process.env.MONGODB_URI || process.env.MONGO_URL || null;
}

export async function getDb(): Promise<Db | null> {
  const uri = getMongoUri();
  if (!uri) return null;

  if (!global._mongoClientPromise) {
    const client = new MongoClient(uri, {
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 5000,
    });
    global._mongoClientPromise = client.connect();
  }

  try {
    const client = await global._mongoClientPromise;
    return client.db(DB_NAME);
  } catch (err) {
    console.error('[MongoDB] Connection error:', err);
    global._mongoClientPromise = undefined;
    return null;
  }
}
