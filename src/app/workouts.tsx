import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { mondayExercises, exerciseImages as mondayImages, Exercise } from '@/data/mondayExercises';
import { wednesdayExercises, exerciseImages as wednesdayImages } from '@/data/wednesdayExercises';
import { thursdayExercises, exerciseImages as thursdayImages } from '@/data/thursdayExcercises';
import { saturdayExercises, exerciseImages as saturdayImages } from '@/data/saturdayExcercises';

const allExerciseImages = {
  ...mondayImages,
  ...wednesdayImages,
  ...thursdayImages,
  ...saturdayImages,
};

type IconName = keyof typeof Ionicons.glyphMap;

const GREEN = '#B6F23A';
const BACKGROUND = '#101210';
const CARD = '#1C201B';

export interface WorkoutPlan {
  day: string;
  title: string;
  description: string;
  exercises: number;
  duration: string;
  icon: IconName;
  exerciseList?: Exercise[];
}

const workouts: WorkoutPlan[] = [
  {
    day: 'MONDAY',
    title: 'Push + Quads + Abs',
    description: 'Chest • Shoulders • Triceps • Quads',
    exercises: 8,
    duration: '75–90 min',
    icon: 'barbell-outline',
    exerciseList: mondayExercises,
  },
  {
    day: 'WEDNESDAY',
    title: 'Pull + Legs + Biceps',
    description: 'Back • Biceps • Hamstrings',
    exercises: 8,
    duration: '75–90 min',
    icon: 'fitness-outline',
    exerciseList: wednesdayExercises,
  },
  {
    day: 'THURSDAY',
    title: 'Cardio + Core',
    description: 'Treadmill • Cycling • Abs',
    exercises: 6,
    duration: '40–50 min',
    icon: 'bicycle-outline',
    exerciseList: thursdayExercises,
  },
  {
    day: 'SATURDAY',
    title: 'Full Body + Arms + Abs',
    description: 'Full Body • Arms • Core',
    exercises: 8,
    duration: '75–90 min',
    icon: 'body-outline',
    exerciseList: saturdayExercises,
  },
];

export default function WorkoutsScreen() {
  const [expandedDays, setExpandedDays] = useState<Record<string, boolean>>({
    MONDAY: true,
  });

  const toggleExpand = (day: string) => {
    setExpandedDays((prev) => ({
      ...prev,
      [day]: !prev[day],
    }));
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.subtitle}>YOUR TRAINING PLAN</Text>
        <Text style={styles.heading}>Workout Schedule</Text>
        <Text style={styles.description}>
          Stay consistent. Build strength.
        </Text>
      </View>

      {workouts.map((workout) => {
        const isExpanded = !!expandedDays[workout.day];

        return (
          <View key={workout.day} style={styles.card}>
            <TouchableOpacity
              activeOpacity={0.7}
              onPress={() => toggleExpand(workout.day)}
            >
              <View style={styles.cardTop}>
                <View style={styles.iconBox}>
                  <Ionicons
                    name={workout.icon}
                    size={26}
                    color={GREEN}
                  />
                </View>

                <Text style={styles.day}>{workout.day}</Text>

                <Ionicons
                  name={isExpanded ? 'chevron-down' : 'chevron-forward'}
                  size={22}
                  color="#888888"
                />
              </View>

              <Text style={styles.title}>{workout.title}</Text>

              <Text style={styles.cardDescription}>
                {workout.description}
              </Text>
            </TouchableOpacity>

            {isExpanded && workout.exerciseList && (
              <View style={styles.exerciseContainer}>
                <View style={styles.tableHeader}>
                  <Text style={[styles.colIndex, { width: 60 }]}>#</Text>
                  <Text style={styles.colExercise}>Exercise</Text>
                  <Text style={styles.colSets}>Sets</Text>
                  <Text style={styles.colReps}>Reps</Text>
                </View>

                {workout.exerciseList.map((exercise, index) => (
                  <View
                    key={exercise.id}
                    style={[
                      styles.exerciseRow,
                      index === workout.exerciseList!.length - 1 && {
                        borderBottomWidth: 0,
                      },
                    ]}
                  >
                    {/* Exercise Image */}
                    {exercise.imageKey && allExerciseImages[exercise.imageKey] ? (
                      <Image
                        source={allExerciseImages[exercise.imageKey]}
                        style={styles.exerciseImage}
                      />
                    ) : (
                      <View style={styles.exerciseImagePlaceholder}>
                        <Text style={styles.exerciseNumber}>{exercise.id}</Text>
                      </View>
                    )}

                    {/* Exercise Details */}
                    <Text style={styles.exerciseName}>{exercise.name}</Text>
                    <View style={styles.setsBadge}>
                      <Text style={styles.setsText}>{exercise.sets}</Text>
                    </View>
                    <View style={styles.repsBadge}>
                      <Text style={styles.repsText}>{exercise.reps}</Text>
                    </View>
                  </View>
                ))}
              </View>
            )}

            <View style={styles.divider} />

            <View style={styles.cardBottom}>
              <View style={styles.info}>
                <Ionicons name="barbell-outline" size={15} color={GREEN} />
                <Text style={styles.infoText}>
                  {workout.exercises} Exercises
                </Text>
              </View>

              <View style={styles.info}>
                <Ionicons name="time-outline" size={15} color={GREEN} />
                <Text style={styles.infoText}>{workout.duration}</Text>
              </View>
            </View>
          </View>
        );
      })}

      <View style={styles.restCard}>
        <Ionicons name="moon-outline" size={25} color={GREEN} />

        <View style={{ marginLeft: 12 }}>
          <Text style={styles.restTitle}>Recovery Days</Text>
          <Text style={styles.restDescription}>
            Tuesday • Friday • Sunday
          </Text>
        </View>
      </View>

      <View style={{ height: 30 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: BACKGROUND,
    padding: 20,
  },
  header: {
    marginTop: 30,
    marginBottom: 25,
  },
  subtitle: {
    color: GREEN,
    fontSize: 12,
    fontWeight: 'bold',
    letterSpacing: 2,
  },
  heading: {
    color: '#FFFFFF',
    fontSize: 27,
    fontWeight: 'bold',
    marginTop: 8,
  },
  description: {
    color: '#999999',
    fontSize: 14,
    marginTop: 8,
  },
  card: {
    backgroundColor: CARD,
    borderRadius: 18,
    padding: 18,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#30352D',
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconBox: {
    backgroundColor: '#303B20',
    width: 48,
    height: 48,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  day: {
    color: GREEN,
    fontSize: 12,
    fontWeight: 'bold',
    letterSpacing: 1.5,
    flex: 1,
  },
  title: {
    color: '#FFFFFF',
    fontSize: 19,
    fontWeight: 'bold',
    marginTop: 18,
  },
  cardDescription: {
    color: '#999999',
    fontSize: 13,
    marginTop: 7,
  },
  exerciseContainer: {
    marginTop: 16,
    backgroundColor: '#151814',
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: '#282F24',
  },
  tableHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#262D22',
    marginBottom: 4,
  },
  colIndex: {
    width: 24,
    color: '#777777',
    fontSize: 11,
    fontWeight: 'bold',
  },
  colExercise: {
    flex: 1,
    color: '#777777',
    fontSize: 11,
    fontWeight: 'bold',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  colSets: {
    width: 48,
    textAlign: 'center',
    color: '#777777',
    fontSize: 11,
    fontWeight: 'bold',
    textTransform: 'uppercase',
  },
  colReps: {
    width: 75,
    textAlign: 'right',
    color: '#777777',
    fontSize: 11,
    fontWeight: 'bold',
    textTransform: 'uppercase',
  },
  exerciseRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#1F241D',
  },
  exerciseImage: {
    width: 44,
    height: 44,
    borderRadius: 10,
    marginRight: 10,
  },
  exerciseImagePlaceholder: {
    width: 44,
    height: 44,
    borderRadius: 10,
    backgroundColor: '#252B22',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  exerciseNumber: {
    color: GREEN,
    fontSize: 14,
    fontWeight: 'bold',
  },
  exerciseName: {
    flex: 1,
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '600',
    paddingRight: 6,
  },
  setsBadge: {
    width: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  setsText: {
    color: '#E0E0E0',
    fontSize: 13,
    fontWeight: '600',
    textAlign: 'center',
  },
  repsBadge: {
    width: 75,
    alignItems: 'flex-end',
  },
  repsText: {
    color: GREEN,
    fontSize: 12,
    fontWeight: '700',
    textAlign: 'right',
  },
  divider: {
    height: 1,
    backgroundColor: '#343A31',
    marginVertical: 16,
  },
  cardBottom: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  info: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  infoText: {
    color: '#CCCCCC',
    fontSize: 12,
  },
  restCard: {
    backgroundColor: '#242A20',
    borderRadius: 16,
    padding: 18,
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 5,
  },
  restTitle: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: 'bold',
  },
  restDescription: {
    color: '#999999',
    fontSize: 12,
    marginTop: 5,
  },
});
