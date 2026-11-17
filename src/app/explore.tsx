
import { View, Text, StyleSheet, ScrollView } from 'react-native';

const exercises = [
  { name: 'Bench Press', muscle: 'Chest', icon: '🏋️' },
  { name: 'Push Ups', muscle: 'Chest', icon: '💪' },
  { name: 'Lat Pulldown', muscle: 'Back', icon: '🏋️' },
  { name: 'Dumbbell Row', muscle: 'Back', icon: '💪' },
  { name: 'Shoulder Press', muscle: 'Shoulders', icon: '🏋️' },
  { name: 'Lateral Raises', muscle: 'Shoulders', icon: '💪' },
  { name: 'Goblet Squat', muscle: 'Legs', icon: '🦵' },
  { name: 'Dumbbell Curl', muscle: 'Arms', icon: '💪' },
  { name: 'Plank', muscle: 'Abs', icon: '🔥' },
];

export default function ExploreScreen() {
  return (
    <ScrollView style={styles.container}>
      <Text style={styles.heading}>Exercise Library</Text>
      <Text style={styles.subtitle}>
        Explore exercises for your workouts
      </Text>

      {exercises.map((exercise, index) => (
        <View key={index} style={styles.card}>
          <Text style={styles.icon}>{exercise.icon}</Text>
          <View>
            <Text style={styles.name}>{exercise.name}</Text>
            <Text style={styles.muscle}>{exercise.muscle}</Text>
          </View>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#101210',
    padding: 20,
  },
  heading: {
    color: '#FFFFFF',
    fontSize: 28,
    fontWeight: 'bold',
    marginTop: 40,
  },
  subtitle: {
    color: '#888888',
    fontSize: 14,
    marginTop: 8,
    marginBottom: 25,
  },
  card: {
    backgroundColor: '#1C201B',
    padding: 18,
    borderRadius: 12,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
  },
  icon: {
    fontSize: 30,
    marginRight: 15,
  },
  name: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  muscle: {
    color: '#B6F23A',
    fontSize: 13,
    marginTop: 5,
  },
});
