import * as SQLite from 'expo-sqlite';
import { Platform } from 'react-native';

const DB_NAME = 'my_gym_trainer.db';

export interface UserMetrics {
  id?: number;
  height: number;
  weight: number;
  age: number;
  bmi: number;
  updated_at?: string;
}

export interface CompletedDayRecord {
  date: string;
  workout_name?: string;
  completed_at: string;
}

export interface UserProfile {
  id?: number;
  name: string | null;
  avatar_uri: string | null;
  updated_at?: string;
}

// Database instance reference
let dbInstance: SQLite.SQLiteDatabase | null = null;

/**
 * Get or open the SQLite database connection
 */
export function getDatabase(): SQLite.SQLiteDatabase | null {
  if (Platform.OS === 'web') {
    // In web environment, expo-sqlite uses wasm/worker
    try {
      if (!dbInstance) {
        dbInstance = SQLite.openDatabaseSync(DB_NAME);
      }
      return dbInstance;
    } catch (e) {
      console.warn('SQLite on web fallback:', e);
      return null;
    }
  }

  if (!dbInstance) {
    dbInstance = SQLite.openDatabaseSync(DB_NAME);
  }
  return dbInstance;
}

/**
 * Initialize SQLite database and create required tables
 */
export async function initDatabase(): Promise<void> {
  const db = getDatabase();
  if (!db) return;

  try {
    await db.execAsync(`
      PRAGMA journal_mode = WAL;

      CREATE TABLE IF NOT EXISTS user_metrics (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        height REAL NOT NULL,
        weight REAL NOT NULL,
        age INTEGER NOT NULL,
        bmi REAL NOT NULL,
        updated_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS completed_days (
        date TEXT PRIMARY KEY,
        workout_name TEXT,
        completed_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS user_profile (
        id INTEGER PRIMARY KEY CHECK (id = 1),
        name TEXT,
        avatar_uri TEXT,
        updated_at TEXT NOT NULL
      );
    `);
    console.log('SQLite database initialized successfully');
  } catch (error) {
    console.error('Failed to initialize SQLite database:', error);
  }
}

/**
 * Get the latest saved user metrics (Height, Weight, Age, BMI)
 */
export async function getLatestUserMetrics(): Promise<UserMetrics | null> {
  const db = getDatabase();
  if (!db) {
    // Web fallback using localStorage if available
    if (typeof localStorage !== 'undefined') {
      const stored = localStorage.getItem('user_metrics');
      if (stored) {
        try {
          return JSON.parse(stored);
        } catch {}
      }
    }
    return null;
  }

  try {
    const result = await db.getFirstAsync<UserMetrics>(
      'SELECT * FROM user_metrics ORDER BY id DESC LIMIT 1'
    );
    return result || null;
  } catch (error) {
    console.error('Error fetching latest user metrics:', error);
    return null;
  }
}

/**
 * Save new user metrics (Height, Weight, Age, BMI)
 */
export async function saveUserMetrics(
  height: number,
  weight: number,
  age: number,
  bmi: number
): Promise<boolean> {
  const now = new Date().toISOString();
  const db = getDatabase();

  if (!db) {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(
        'user_metrics',
        JSON.stringify({ height, weight, age, bmi, updated_at: now })
      );
    }
    return true;
  }

  try {
    await db.runAsync(
      'INSERT INTO user_metrics (height, weight, age, bmi, updated_at) VALUES (?, ?, ?, ?, ?)',
      [height, weight, age, bmi, now]
    );
    return true;
  } catch (error) {
    console.error('Error saving user metrics to SQLite:', error);
    return false;
  }
}

/**
 * Get all marked completed days
 * @returns Array of date strings in YYYY-MM-DD format
 */
export async function getCompletedDays(): Promise<string[]> {
  const db = getDatabase();

  if (!db) {
    if (typeof localStorage !== 'undefined') {
      const stored = localStorage.getItem('completed_days');
      if (stored) {
        try {
          return JSON.parse(stored);
        } catch {}
      }
    }
    return [];
  }

  try {
    const rows = await db.getAllAsync<{ date: string }>(
      'SELECT date FROM completed_days ORDER BY date ASC'
    );
    return rows.map((r) => r.date);
  } catch (error) {
    console.error('Error fetching completed days from SQLite:', error);
    return [];
  }
}

/**
 * Toggle completed status of a specific day
 * @param date YYYY-MM-DD date key
 * @param workoutName Optional workout label
 * @returns true if marked, false if unmarked
 */
export async function toggleCompletedDay(
  date: string,
  workoutName?: string
): Promise<boolean> {
  const db = getDatabase();
  const now = new Date().toISOString();

  if (!db) {
    if (typeof localStorage !== 'undefined') {
      const stored = localStorage.getItem('completed_days');
      const list: string[] = stored ? JSON.parse(stored) : [];
      let isDone = false;
      if (list.includes(date)) {
        const nextList = list.filter((d) => d !== date);
        localStorage.setItem('completed_days', JSON.stringify(nextList));
        isDone = false;
      } else {
        list.push(date);
        localStorage.setItem('completed_days', JSON.stringify(list));
        isDone = true;
      }
      return isDone;
    }
    return false;
  }

  try {
    const existing = await db.getFirstAsync<{ date: string }>(
      'SELECT date FROM completed_days WHERE date = ?',
      [date]
    );

    if (existing) {
      await db.runAsync('DELETE FROM completed_days WHERE date = ?', [date]);
      return false; // Now unmarked
    } else {
      await db.runAsync(
        'INSERT INTO completed_days (date, workout_name, completed_at) VALUES (?, ?, ?)',
        [date, workoutName || '', now]
      );
      return true; // Now marked
    }
  } catch (error) {
    console.error('Error toggling completed day in SQLite:', error);
    return false;
  }
}

/**
 * Check if a specific date is marked as completed
 */
export async function isDayCompleted(date: string): Promise<boolean> {
  const db = getDatabase();
  if (!db) return false;

  try {
    const record = await db.getFirstAsync<{ date: string }>(
      'SELECT date FROM completed_days WHERE date = ?',
      [date]
    );
    return !!record;
  } catch {
    return false;
  }
}

/**
 * Get the stored user profile (name and account image)
 */
export async function getUserProfile(): Promise<UserProfile | null> {
  const db = getDatabase();
  if (!db) {
    if (typeof localStorage !== 'undefined') {
      const stored = localStorage.getItem('my_gym_trainer_user_profile');
      if (stored) {
        try {
          return JSON.parse(stored);
        } catch {}
      }
    }
    return null;
  }

  try {
    const row = await db.getFirstAsync<UserProfile>(
      'SELECT * FROM user_profile WHERE id = 1'
    );
    return row || null;
  } catch (error) {
    console.error('Error fetching user profile from SQLite:', error);
    return null;
  }
}

/**
 * Save or update the user profile (name and/or account image).
 * Passing null removes the respective field from the database.
 */
export async function saveUserProfile(
  name: string | null,
  avatarUri: string | null
): Promise<UserProfile | null> {
  const cleanName = name && name.trim().length > 0 ? name.trim() : null;
  const cleanAvatar = avatarUri && avatarUri.trim().length > 0 ? avatarUri : null;
  const now = new Date().toISOString();
  const profile: UserProfile = {
    id: 1,
    name: cleanName,
    avatar_uri: cleanAvatar,
    updated_at: now,
  };

  const db = getDatabase();
  if (!db) {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem('my_gym_trainer_user_profile', JSON.stringify(profile));
    }
    return profile;
  }

  try {
    await db.runAsync(
      'INSERT OR REPLACE INTO user_profile (id, name, avatar_uri, updated_at) VALUES (1, ?, ?, ?)',
      [cleanName, cleanAvatar, now]
    );
    return profile;
  } catch (error) {
    console.error('Error saving user profile to SQLite:', error);
    return null;
  }
}

/**
 * Delete the stored user profile completely
 */
export async function deleteUserProfile(): Promise<boolean> {
  const db = getDatabase();
  if (!db) {
    if (typeof localStorage !== 'undefined') {
      localStorage.removeItem('my_gym_trainer_user_profile');
    }
    return true;
  }

  try {
    await db.runAsync('DELETE FROM user_profile WHERE id = 1');
    return true;
  } catch (error) {
    console.error('Error deleting user profile from SQLite:', error);
    return false;
  }
}
