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

const STORAGE_KEYS = {
  USER_METRICS: 'my_gym_trainer_user_metrics',
  COMPLETED_DAYS: 'my_gym_trainer_completed_days',
};

/**
 * Web storage database implementation using localStorage
 */
export function getDatabase(): null {
  return null;
}

export async function initDatabase(): Promise<void> {
  // Web localStorage needs no schema initialization
  console.log('Web database (localStorage) initialized');
}

export async function getLatestUserMetrics(): Promise<UserMetrics | null> {
  try {
    if (typeof localStorage !== 'undefined') {
      const data = localStorage.getItem(STORAGE_KEYS.USER_METRICS);
      if (data) {
        return JSON.parse(data);
      }
    }
  } catch (e) {
    console.error('Error reading user metrics on web:', e);
  }
  return null;
}

export async function saveUserMetrics(
  height: number,
  weight: number,
  age: number,
  bmi: number
): Promise<boolean> {
  try {
    if (typeof localStorage !== 'undefined') {
      const record: UserMetrics = {
        height,
        weight,
        age,
        bmi,
        updated_at: new Date().toISOString(),
      };
      localStorage.setItem(STORAGE_KEYS.USER_METRICS, JSON.stringify(record));
      return true;
    }
  } catch (e) {
    console.error('Error saving user metrics on web:', e);
  }
  return false;
}

export async function getCompletedDays(): Promise<string[]> {
  try {
    if (typeof localStorage !== 'undefined') {
      const data = localStorage.getItem(STORAGE_KEYS.COMPLETED_DAYS);
      if (data) {
        return JSON.parse(data);
      }
    }
  } catch (e) {
    console.error('Error reading completed days on web:', e);
  }
  return [];
}

export async function toggleCompletedDay(
  date: string,
  _workoutName?: string
): Promise<boolean> {
  try {
    if (typeof localStorage !== 'undefined') {
      const days = await getCompletedDays();
      let isDone = false;
      let updated: string[];

      if (days.includes(date)) {
        updated = days.filter((d) => d !== date);
        isDone = false;
      } else {
        updated = [...days, date];
        isDone = true;
      }

      localStorage.setItem(STORAGE_KEYS.COMPLETED_DAYS, JSON.stringify(updated));
      return isDone;
    }
  } catch (e) {
    console.error('Error toggling completed day on web:', e);
  }
  return false;
}

export async function isDayCompleted(date: string): Promise<boolean> {
  const days = await getCompletedDays();
  return days.includes(date);
}
