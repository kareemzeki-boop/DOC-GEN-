import { int, mysqlEnum, mysqlTable, text, timestamp, varchar } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: int("id").autoincrement().primaryKey(),
  /** Manus OAuth identifier (openId) returned from the OAuth callback. Unique per user. */
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

// ─── GFRC Standards Tables ───────────────────────────────────────────────────

export const gfrcStandards = mysqlTable("gfrc_standards", {
  id: int("id").autoincrement().primaryKey(),
  code: varchar("code", { length: 50 }).notNull().unique(),
  name: varchar("name", { length: 255 }).notNull(),
  category: mysqlEnum("category", ["uae", "international"]).notNull(),
  region: varchar("region", { length: 100 }),
  description: text("description"),
  requirements: text("requirements"),
  testMethods: text("testMethods"),
  limits: text("limits"),
  checklistItems: text("checklistItems"),
  applicableDocuments: varchar("applicableDocuments", { length: 255 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type GfrcStandard = typeof gfrcStandards.$inferSelect;
export type InsertGfrcStandard = typeof gfrcStandards.$inferInsert;

// ─── Project Standards Selection ─────────────────────────────────────────────

export const projectStandards = mysqlTable("project_standards", {
  id: int("id").autoincrement().primaryKey(),
  projectId: varchar("projectId", { length: 255 }).notNull(),
  standardId: int("standardId").notNull(),
  selected: int("selected").default(1).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type ProjectStandard = typeof projectStandards.$inferSelect;
export type InsertProjectStandard = typeof projectStandards.$inferInsert;
