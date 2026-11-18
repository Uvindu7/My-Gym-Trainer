import { ImageSourcePropType } from 'react-native';

export interface Exercise {
  id: number;
  name: string;
  sets: number;
  reps: string;
  imageKey?: string;
}

export const exerciseImages: Record<string, ImageSourcePropType> = {
  'dumbbell-bench-press': require('@/assets/images/exercises/m1.webp'),
  'incline-dumbbell-press': require('@/assets/images/exercises/m2.jpg'),
  'dumbbell-shoulder-press': require('@/assets/images/exercises/m3.jpg'),
  'dumbbell-lateral-raises': require('@/assets/images/exercises/m4.jpg'),
  'goblet-squats': require('@/assets/images/exercises/m5.jpg'),
  'dumbbell-triceps-extension': require('@/assets/images/exercises/m6.jpg'),
  'reverse-crunch': require('@/assets/images/exercises/m7.jpg'),
  'plank': require('@/assets/images/exercises/m8.jpg'),
};

export const mondayExercises: Exercise[] = [
  { id: 1, name: 'Dumbbell Bench Press', sets: 3, reps: '8–12', imageKey: 'dumbbell-bench-press' },
  { id: 2, name: 'Incline Dumbbell Press', sets: 2, reps: '10–12', imageKey: 'incline-dumbbell-press' },
  { id: 3, name: 'Dumbbell Shoulder Press', sets: 3, reps: '10–12', imageKey: 'dumbbell-shoulder-press' },
  { id: 4, name: 'Dumbbell Lateral Raises', sets: 3, reps: '12–15', imageKey: 'dumbbell-lateral-raises' },
  { id: 5, name: 'Goblet Squats', sets: 3, reps: '10–12', imageKey: 'goblet-squats' },
  { id: 6, name: 'Dumbbell Triceps Extension', sets: 3, reps: '10–12', imageKey: 'dumbbell-triceps-extension' },
  { id: 7, name: 'Reverse Crunch', sets: 3, reps: '12–15', imageKey: 'reverse-crunch' },
  { id: 8, name: 'Plank', sets: 3, reps: '30–45 sec', imageKey: 'plank' },
];
