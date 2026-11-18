import { ImageSourcePropType } from 'react-native';

export interface Exercise {
    id: number;
    name: string;
    sets: number;
    reps: string;
    imageKey?: string;
}

export const exerciseImages: Record<string, ImageSourcePropType> = {
    'Lat Pulldown': require('@/assets/images/exercises/w1.jpg'),
    'One-arm Dumbbell Row': require('@/assets/images/exercises/w2.jpg'),
    'Dumbbell Romanian Deadlift': require('@/assets/images/exercises/w3.jpg'),
    'Dumbbell Bicep Curl': require('@/assets/images/exercises/w4.jpg'),
    'Hammer Curl': require('@/assets/images/exercises/w5.jpg'),
    'Rear Delt Fly': require('@/assets/images/exercises/w6.jpg'),
    'Standing Calf Raises': require('@/assets/images/exercises/w7.jpg'),
    'Hanging Knee Raises': require('@/assets/images/exercises/w8.jpg'),
};

export const wednesdayExercises: Exercise[] = [
    { id: 1, name: 'Lat Pulldown', sets: 3, reps: '8–12', imageKey: 'Lat Pulldown' },
    { id: 2, name: 'One-arm Dumbbell Row', sets: 3, reps: '10–12', imageKey: 'One-arm Dumbbell Row' },
    { id: 3, name: 'Dumbbell Romanian Deadlift', sets: 3, reps: '10–12', imageKey: 'Dumbbell Romanian Deadlift' },
    { id: 4, name: 'Dumbbell Bicep Curl', sets: 3, reps: '10–12', imageKey: 'Dumbbell Bicep Curl' },
    { id: 5, name: 'Hammer Curl', sets: 2, reps: '10–12', imageKey: 'Hammer Curl' },
    { id: 6, name: 'Rear Delt Fly', sets: 2, reps: '12–15', imageKey: 'Rear Delt Fly' },
    { id: 7, name: 'Standing Calf Raises', sets: 3, reps: '15', imageKey: 'Standing Calf Raises' },
    { id: 8, name: 'Hanging Knee Raises', sets: 3, reps: '10–12', imageKey: 'Hanging Knee Raises' },
];
