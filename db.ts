import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users, gfrcStandards, projectStandards } from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// ─── GFRC Standards Queries ──────────────────────────────────────────────────

export async function getAllStandards() {
  const db = await getDb();
  if (!db) return [];
  try {
    return await db.select().from(gfrcStandards);
  } catch (error) {
    console.error("[Database] Failed to get standards:", error);
    return [];
  }
}

export async function getStandardsByCategory(category: 'uae' | 'international') {
  const db = await getDb();
  if (!db) return [];
  try {
    return await db.select().from(gfrcStandards).where(eq(gfrcStandards.category, category));
  } catch (error) {
    console.error("[Database] Failed to get standards by category:", error);
    return [];
  }
}

export async function getStandardById(id: number) {
  const db = await getDb();
  if (!db) return null;
  try {
    const result = await db.select().from(gfrcStandards).where(eq(gfrcStandards.id, id)).limit(1);
    return result.length > 0 ? result[0] : null;
  } catch (error) {
    console.error("[Database] Failed to get standard:", error);
    return null;
  }
}

export async function getProjectStandards(projectId: string) {
  const db = await getDb();
  if (!db) return [];
  try {
    const projectStds = await db.select().from(projectStandards).where(eq(projectStandards.projectId, projectId));
    const standards = [];
    for (const ps of projectStds) {
      const std = await getStandardById(ps.standardId);
      if (std) {
        standards.push({ ...std, selected: ps.selected === 1 });
      }
    }
    return standards;
  } catch (error) {
    console.error("[Database] Failed to get project standards:", error);
    return [];
  }
}

export async function saveProjectStandards(projectId: string, standardIds: number[]) {
  const db = await getDb();
  if (!db) return;
  try {
    await db.delete(projectStandards).where(eq(projectStandards.projectId, projectId));
    for (const standardId of standardIds) {
      await db.insert(projectStandards).values({ projectId, standardId, selected: 1 });
    }
  } catch (error) {
    console.error("[Database] Failed to save project standards:", error);
    throw error;
  }
}
