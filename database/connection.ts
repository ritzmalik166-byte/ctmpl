import "server-only";
import dns from "node:dns";
import mongoose from "mongoose";

/**
 * Cached MongoDB connection.
 *
 * Next.js (dev hot-reload + serverless route handlers) can evaluate this module
 * many times, so the connection promise is stored on `globalThis` to avoid
 * opening a new connection pool on every request.
 */

type MongooseCache = {
    conn: typeof mongoose | null;
    promise: Promise<typeof mongoose> | null;
};

const globalForMongoose = globalThis as typeof globalThis & {
    __mongooseCache?: MongooseCache;
};

const cache: MongooseCache =
    globalForMongoose.__mongooseCache ?? (globalForMongoose.__mongooseCache = { conn: null, promise: null });

function getMongoUri(): string {
    const uri = process.env.MONGODB_URI;
    if (!uri) {
        throw new Error("MONGODB_URI is not set. Add it to .env.local (see .env.example).");
    }
    if (!uri.startsWith("mongodb://") && !uri.startsWith("mongodb+srv://")) {
        throw new Error("MONGODB_URI must start with mongodb:// or mongodb+srv://");
    }
    return uri;
}

/**
 * Atlas `mongodb+srv://` URIs need an SRV DNS lookup. On some Windows setups Node
 * picks up only a loopback resolver (127.0.0.1) with nothing listening, so the
 * lookup fails with `querySrv ECONNREFUSED` even though the OS resolves fine.
 * Only in that case, fall back to public resolvers.
 */
function ensureSrvResolver(uri: string) {
    if (!uri.startsWith("mongodb+srv://")) return;
    const servers = dns.getServers();
    const loopbackOnly = servers.length === 0 || servers.every((s) => /^(127\.|::1$|\[::1\])/.test(s));
    if (loopbackOnly) dns.setServers(["8.8.8.8", "1.1.1.1"]);
}

export async function connectDB(): Promise<typeof mongoose> {
    if (cache.conn && mongoose.connection.readyState === 1) {
        return cache.conn;
    }

    if (!cache.promise) {
        const uri = getMongoUri();
        ensureSrvResolver(uri);
        cache.promise = mongoose.connect(uri, {
            dbName: process.env.MONGODB_DB_NAME || undefined,
            // Fail fast instead of silently queueing queries while disconnected.
            bufferCommands: false,
            maxPoolSize: Number(process.env.MONGODB_MAX_POOL_SIZE) || 10,
            serverSelectionTimeoutMS: 10_000,
            socketTimeoutMS: 45_000,
            // Never build indexes automatically in production; do it via migrations / Atlas.
            autoIndex: process.env.NODE_ENV !== "production",
        });
    }

    try {
        cache.conn = await cache.promise;
    } catch (error) {
        // Reset so the next request can retry instead of reusing a rejected promise.
        cache.promise = null;
        // Never log the URI itself — it contains credentials.
        console.error("[db] MongoDB connection failed:", (error as Error).message);
        throw new Error("Database connection failed");
    }

    return cache.conn;
}
