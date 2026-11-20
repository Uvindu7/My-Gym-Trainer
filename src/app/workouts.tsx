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
  const getTodayWorkoutDay = () => {
    const day = new Date().getDay();
    switch (day) {
      case 1:
        return 'MONDAY';
      case 3:
        return 'WEDNESDAY';
      case 4:
        return 'THURSDAY';
      case 6:
        return 'SATURDAY';
      default:
        return 'MONDAY';
    }
  };

  const [expandedDays, setExpandedDays] = useState<Record<string, boolean>>({
    [getTodayWorkoutDay()]: true,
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
              <View style={styles.exerciseListContainer}>
                {workout.exerciseList.map((exercise) => {
                  const imageSource =
                    exercise.imageKey && allExerciseImages[exercise.imageKey]
                      ? allExerciseImages[exercise.imageKey]
                      : null;

                  return (
                    <View key={exercise.id} style={styles.exerciseBigCard}>
                      {/* Big Clean Workout Image */}
                      <View style={styles.imageFrame}>
                        {imageSource ? (
                          <Image
                            source={imageSource}
                            style={styles.bigExerciseImage}
                            resizeMode="cover"
                          />
                        ) : (
                          <View style={styles.bigImagePlaceholder}>
                            <Ionicons name="barbell-outline" size={44} color="#45543D" />
                          </View>
                        )}
                        {/* Number Badge */}
                        <View style={styles.stepBadge}>
                          <Text style={styles.stepBadgeText}>
                            #{exercise.id < 10 ? `0${exercise.id}` : exercise.id}
                          </Text>
                        </View>
                      </View>

                      {/* Exercise Details */}
                      <View style={styles.exerciseInfoBox}>
                        <Text style={styles.exerciseCardTitle}>{exercise.name}</Text>

                        <View style={styles.exercisePillsRow}>
                          <View style={styles.pillBadge}>
                            <Ionicons name="layers-outline" size={14} color={GREEN} />
                            <Text style={styles.pillText}>
                              {exercise.sets} {exercise.sets === 1 ? 'Set' : 'Sets'}
                            </Text>
                          </View>

                          <View style={[styles.pillBadge, styles.repsPillBadge]}>
                            <Ionicons
                              name={
                                exercise.reps.includes('min') || exercise.reps.includes('sec')
                                  ? 'time-outline'
                                  : 'repeat-outline'
                              }
                              size={14}
                              color={GREEN}
                            />
                            <Text style={styles.repsPillText}>{exercise.reps}</Text>
                          </View>
                        </View>
                      </View>
                    </View>
                  );
                })}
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
  exerciseListContainer: {
    marginTop: 18,
    gap: 14,
  },
  exerciseBigCard: {
    backgroundColor: '#141813',
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#262F22',
  },
  imageFrame: {
    width: '100%',
    height: 195,
    backgroundColor: '#1E251B',
    position: 'relative',
  },
  bigExerciseImage: {
    width: '100%',
    height: '100%',
  },
  bigImagePlaceholder: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#181E15',
  },
  stepBadge: {
    position: 'absolute',
    top: 12,
    left: 12,
    backgroundColor: 'rgba(16, 20, 15, 0.85)',
    paddingVertical: 5,
    paddingHorizontal: 11,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#34442A',
  },
  stepBadgeText: {
    color: GREEN,
    fontSize: 12,
    fontWeight: 'bold',
    letterSpacing: 0.5,
  },
  exerciseInfoBox: {
    padding: 14,
  },
  exerciseCardTitle: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  exercisePillsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  pillBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#20281B',
    paddingVertical: 5,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#2D3926',
  },
  repsPillBadge: {
    backgroundColor: '#25341C',
    borderColor: '#374C26',
  },
  pillText: {
    color: '#D0D0D0',
    fontSize: 12,
    fontWeight: '600',
  },
  repsPillText: {
    color: GREEN,
    fontSize: 12,
    fontWeight: '700',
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
