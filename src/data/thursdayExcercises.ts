import { ImageSourcePropType } from 'react-native';

export interface Exercise {
    id: number;
    name: string;
    sets: number;
    reps: string;
    imageKey?: string;
}

export const exerciseImages: Record<string, ImageSourcePropType> = {
    'Warm-up walking': require('@/assets/images/exercises/t1.jpg'),
    'Incline treadmill walking': require('@/assets/images/exercises/t2.jpg'),
    'Stationary cycling': require('@/assets/images/exercises/t3.jpg'),
    'Plank': require('@/assets/images/exercises/m8.jpg'),
    'Side Plank': require('@/assets/images/exercises/t5.jpg'),
    'Stretching': require('@/assets/images/exercises/t6.jpg'),


};

export const thursdayExercises: Exercise[] = [
    { id: 1, name: 'Warm-up walking', sets: 1, reps: '5', imageKey: 'Warm-up walkingin' },
    { id: 2, name: 'Incline treadmill walking', sets: 1, reps: '15–20 min', imageKey: 'Incline treadmill walking' },
    { id: 3, name: 'Stationary cycling', sets: 1, reps: '10–15 min', imageKey: 'Stationary cycling' },
    { id: 4, name: 'Plank', sets: 2, reps: '30-45 sec', imageKey: 'Plank' },
    { id: 5, name: 'Side Plank', sets: 2, reps: '20–30 sec each side', imageKey: 'Side Plank' },
    { id: 6, name: 'Stretching', sets: 1, reps: '5 min', imageKey: 'Stretching' },
];

export const wednesdayExercises = thursdayExercises;
