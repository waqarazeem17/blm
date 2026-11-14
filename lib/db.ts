import { DatabaseSync } from 'node:sqlite';
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { PrismaClient } from '@prisma/client';

const dataDirectory = path.join(process.cwd(), 'data');
mkdirSync(dataDirectory, { recursive: true });
const databasePath = path.join(dataDirectory, 'blm.db');

type GlobalWithDatabase = typeof globalThis & { blmSqlite?: DatabaseSync; prisma?: PrismaClient };
const globalDatabase = globalThis as GlobalWithDatabase;

export const sqlite = globalDatabase.blmSqlite ?? new DatabaseSync(databasePath);
globalDatabase.blmSqlite = sqlite;
sqlite.exec('PRAGMA foreign_keys = ON; PRAGMA journal_mode = WAL;');

// Keep the local schema available on first launch, before the user runs a seed command.
sqlite.exec(`
CREATE TABLE IF NOT EXISTS "User" (
  id TEXT PRIMARY KEY NOT NULL, email TEXT NOT NULL UNIQUE, passwordHash TEXT NOT NULL,
  fullName TEXT NOT NULL, alias TEXT, role TEXT NOT NULL DEFAULT 'TRADER', gender TEXT,
  country TEXT, language TEXT DEFAULT 'English', timezone TEXT, emailVerified INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'Active', createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS "Mt5Account" (
  id TEXT PRIMARY KEY NOT NULL, userId TEXT NOT NULL UNIQUE, login TEXT NOT NULL, server TEXT NOT NULL,
  name TEXT, currency TEXT NOT NULL DEFAULT 'USD', balance REAL NOT NULL DEFAULT 0, equity REAL NOT NULL DEFAULT 0,
  leverage INTEGER, syncToken TEXT NOT NULL UNIQUE, connected INTEGER NOT NULL DEFAULT 0, lastSyncAt DATETIME,
  createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP, updatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY(userId) REFERENCES "User"(id) ON DELETE CASCADE
);
CREATE TABLE IF NOT EXISTS "Trade" (
  id TEXT PRIMARY KEY NOT NULL, userId TEXT NOT NULL, symbol TEXT NOT NULL, timeframe TEXT,
  direction TEXT NOT NULL DEFAULT 'BUY', entryPrice REAL NOT NULL, exitPrice REAL, stopLoss REAL, takeProfit REAL,
  riskReward REAL, netPnl REAL, profitAmount REAL, result TEXT, session TEXT, ictModel TEXT, lotSize REAL,
  riskPercent REAL, screenshotUrl TEXT, analysis TEXT, psychology TEXT, notes TEXT,
  source TEXT NOT NULL DEFAULT 'MANUAL', externalId TEXT, executedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP, updatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY(userId) REFERENCES "User"(id) ON DELETE CASCADE
);
CREATE UNIQUE INDEX IF NOT EXISTS "Trade_userId_externalId_key" ON "Trade"(userId, externalId);
CREATE INDEX IF NOT EXISTS "Trade_userId_idx" ON "Trade"(userId);
CREATE INDEX IF NOT EXISTS "Trade_userId_executedAt_idx" ON "Trade"(userId, executedAt);
CREATE TABLE IF NOT EXISTS "Post" (
  id TEXT PRIMARY KEY NOT NULL, userId TEXT NOT NULL, title TEXT NOT NULL, content TEXT NOT NULL,
  createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP, updatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY(userId) REFERENCES "User"(id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS "Post_userId_idx" ON "Post"(userId);
CREATE INDEX IF NOT EXISTS "Post_createdAt_idx" ON "Post"(createdAt);
CREATE TABLE IF NOT EXISTS "Reply" (
  id TEXT PRIMARY KEY NOT NULL, postId TEXT NOT NULL, userId TEXT NOT NULL, content TEXT NOT NULL,
  createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY(postId) REFERENCES "Post"(id) ON DELETE CASCADE,
  FOREIGN KEY(userId) REFERENCES "User"(id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS "Reply_postId_idx" ON "Reply"(postId);
CREATE INDEX IF NOT EXISTS "Reply_userId_idx" ON "Reply"(userId);
CREATE TABLE IF NOT EXISTS "PostLike" (
  id TEXT PRIMARY KEY NOT NULL, postId TEXT NOT NULL, userId TEXT NOT NULL, UNIQUE(postId,userId),
  FOREIGN KEY(postId) REFERENCES "Post"(id) ON DELETE CASCADE,
  FOREIGN KEY(userId) REFERENCES "User"(id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS "PostLike_userId_idx" ON "PostLike"(userId);
CREATE TABLE IF NOT EXISTS "PostSave" (
  id TEXT PRIMARY KEY NOT NULL, postId TEXT NOT NULL, userId TEXT NOT NULL, UNIQUE(postId,userId),
  FOREIGN KEY(postId) REFERENCES "Post"(id) ON DELETE CASCADE,
  FOREIGN KEY(userId) REFERENCES "User"(id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS "PostSave_userId_idx" ON "PostSave"(userId);
CREATE TABLE IF NOT EXISTS "Lesson" (
  id TEXT PRIMARY KEY NOT NULL, title TEXT NOT NULL, description TEXT, category TEXT NOT NULL,
  youtubeUrl TEXT NOT NULL, playlist TEXT, authorId TEXT, createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY(authorId) REFERENCES "User"(id) ON DELETE SET NULL
);
CREATE INDEX IF NOT EXISTS "Lesson_category_idx" ON "Lesson"(category);

CREATE TABLE IF NOT EXISTS admin_users (
  id TEXT PRIMARY KEY, ordinal INTEGER NOT NULL, name TEXT NOT NULL, email TEXT NOT NULL,
  role TEXT NOT NULL, status TEXT NOT NULL, trades INTEGER NOT NULL, netPnl REAL NOT NULL,
  joined TEXT NOT NULL, avatarInitials TEXT NOT NULL, deleted INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS admin_trades (
  id TEXT PRIMARY KEY, userId TEXT NOT NULL, symbol TEXT NOT NULL, direction TEXT NOT NULL,
  result TEXT NOT NULL, netPnl REAL NOT NULL, riskReward REAL NOT NULL, executedAt TEXT NOT NULL,
  entryPrice REAL NOT NULL, exitPrice REAL, lotSize REAL NOT NULL
);
CREATE INDEX IF NOT EXISTS admin_trades_user_idx ON admin_trades(userId);
CREATE TABLE IF NOT EXISTS admin_audit_log (id TEXT PRIMARY KEY, userId TEXT NOT NULL, action TEXT NOT NULL, detail TEXT NOT NULL, at INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS prototype_meta (key TEXT PRIMARY KEY, value TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS health_checks (id INTEGER PRIMARY KEY AUTOINCREMENT, checkedAt TEXT NOT NULL, overall TEXT NOT NULL, services TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS study_sessions (id TEXT PRIMARY KEY, participantCode TEXT NOT NULL, completedAt TEXT NOT NULL, data TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS study_events (id TEXT PRIMARY KEY, sessionId TEXT NOT NULL, eventIndex INTEGER NOT NULL, timestamp INTEGER NOT NULL, data TEXT NOT NULL, FOREIGN KEY(sessionId) REFERENCES study_sessions(id) ON DELETE CASCADE);
CREATE TABLE IF NOT EXISTS heuristic_evaluators (id TEXT PRIMARY KEY, data TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS heuristic_issues (id TEXT PRIMARY KEY, data TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS heuristic_changes (id TEXT PRIMARY KEY, data TEXT NOT NULL);
`);

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };
export const prisma = globalForPrisma.prisma ?? new PrismaClient();
if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;
