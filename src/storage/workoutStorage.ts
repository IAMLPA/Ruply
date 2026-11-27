import AsyncStorage from '@react-native-async-storage/async-storage';
import type { WorkoutRecord } from '../types/workout';

const STORAGE_KEY = '@ruply/workout-records/v1';

export async function getWorkoutRecords(): Promise<WorkoutRecord[]> {
  const stored = await AsyncStorage.getItem(STORAGE_KEY);

  if (!stored) {
    return [];
  }

  const parsed: unknown = JSON.parse(stored);

  if (!Array.isArray(parsed)) {
    throw new Error('운동 기록 데이터 형식이 올바르지 않습니다.');
  }

  return parsed as WorkoutRecord[];
}

export async function saveWorkoutRecords(
  records: WorkoutRecord[],
): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(records));
}
