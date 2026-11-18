import { ImageSourcePropType } from 'react-native';

export interface Exercise {
    id: number;
    name: string;
    sets: number;
    reps: string;
    imageKey?: string;
}

export const exerciseImages: Record<string, ImageSourcePropType> = {
    'Incline Dumbbell Press': require('@/assets/images/exercises/s1.jpg'),
    'Dumbbell Row': require('@/assets/images/exercises/s2.jpg'),
    'Goblet Squat': require('@/assets/images/exercises/s3.jpg'),
    'Dumbbell Hammer Curl': require('@/assets/images/exercises/s4.jpg'),
    'Overhead Triceps Extension': require('@/assets/images/exercises/s5.jpg'),
    'Dumbbell Lateral Raises': require('@/assets/images/exercises/s6.jpg'),
    'Cable Crunch / Weighted Crunch': require('@/assets/images/exercises/s7.jpg'),
    'Bicycle Crunch': require('@/assets/images/exercises/s8.jpg'),
};

export const saturdayExercises: Exercise[] = [
    { id: 1, name: 'Incline Dumbbell Press', sets: 3, reps: '10–12', imageKey: 'Incline Dumbbell Press' },
    { id: 2, name: 'Dumbbell Row', sets: 3, reps: '10–12', imageKey: 'Dumbbell Row' },
    { id: 3, name: 'Goblet Squat', sets: 3, reps: '10–12', imageKey: 'Goblet Squat' },
    { id: 4, name: 'Dumbbell Hammer Curl', sets: 2, reps: '10–12', imageKey: 'Dumbbell Hammer Curl' },
    { id: 5, name: 'Overhead Triceps Extension', sets: 2, reps: '10–12', imageKey: 'Overhead Triceps Extension' },
    { id: 6, name: 'Dumbbell Lateral Raises', sets: 2, reps: '12–15', imageKey: 'Dumbbell Lateral Raises' },
    { id: 7, name: 'Cable Crunch / Weighted Crunch', sets: 3, reps: '12–15', imageKey: 'Cable Crunch / Weighted Crunch' },
    { id: 8, name: 'Bicycle Crunch', sets: 2, reps: '20 total', imageKey: 'Bicycle Crunch' },
];
