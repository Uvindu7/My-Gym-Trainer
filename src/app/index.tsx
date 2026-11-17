import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const GREEN = '#B6F23A';
const BACKGROUND = '#101210';
const CARD = '#1C201B';

export default function HomeScreen() {
  const days = [
    { day: 'M', name: 'Mon', active: true },
    { day: 'T', name: 'Tue', active: false },
    { day: 'W', name: 'Wed', active: true },
    { day: 'T', name: 'Thu', active: true },
    { day: 'F', name: 'Fri', active: false },
    { day: 'S', name: 'Sat', active: true },
    { day: 'S', name: 'Sun', active: false },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>

        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.subtitle}>WELCOME BACK</Text>
            <Text style={styles.heading}>Let's get stronger 💪</Text>
          </View>

          <TouchableOpacity style={styles.profile}>
            <Ionicons name="person" size={24} color={GREEN} />
          </TouchableOpacity>
        </View>

        {/* Today's workout */}
        <Text style={styles.sectionTitle}>Today's Workout</Text>

        <View style={styles.workoutCard}>
          <View style={styles.workoutTop}>
            <View>
              <Text style={styles.tag}>MONDAY • STRENGTH</Text>
              <Text style={styles.workoutTitle}>Push Day</Text>
              <Text style={styles.workoutDesc}>
                Chest • Shoulders • Triceps
              </Text>
            </View>

            <Ionicons name="barbell" size={48} color={GREEN} />
          </View>

          <View style={styles.workoutInfo}>
            <Text style={styles.infoText}>8 Exercises</Text>
            <Text style={styles.infoText}>75–90 Minutes</Text>
          </View>

          <TouchableOpacity style={styles.startButton}>
            <Text style={styles.startText}>View Workout</Text>
            <Ionicons name="arrow-forward" size={18} color="#101210" />
          </TouchableOpacity>
        </View>

        {/* Weekly schedule */}
        <Text style={styles.sectionTitle}>Weekly Activity</Text>

        <View style={styles.weekCard}>
          <View style={styles.days}>
            {days.map((item, index) => (
              <View key={index} style={styles.dayItem}>
                <Text style={styles.dayName}>{item.name}</Text>

                <View
                  style={[
                    styles.dayCircle,
                    item.active && styles.activeDay,
                  ]}
                >
                  <Text
                    style={[
                      styles.dayLetter,
                      item.active && styles.activeText,
                    ]}
                  >
                    {item.day}
                  </Text>
                </View>

                <View
                  style={[
                    styles.dot,
                    item.active && styles.activeDot,
                  ]}
                />
              </View>
            ))}
          </View>
        </View>

        {/* Statistics */}
        <Text style={styles.sectionTitle}>Your Statistics</Text>

        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Ionicons name="barbell-outline" size={25} color={GREEN} />
            <Text style={styles.statNumber}>0</Text>
            <Text style={styles.statLabel}>Workouts</Text>
          </View>

          <View style={styles.statCard}>
            <Ionicons name="time-outline" size={25} color={GREEN} />
            <Text style={styles.statNumber}>0</Text>
            <Text style={styles.statLabel}>Hours</Text>
          </View>
        </View>

        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Ionicons name="trending-up-outline" size={25} color={GREEN} />
            <Text style={styles.statNumber}>--</Text>
            <Text style={styles.statLabel}>Current BMI</Text>
          </View>

          <View style={styles.statCard}>
            <Ionicons name="flame-outline" size={25} color={GREEN} />
            <Text style={styles.statNumber}>0</Text>
            <Text style={styles.statLabel}>Day Streak</Text>
          </View>
        </View>

        <Text style={styles.footer}>
          CONSISTENCY BUILDS STRENGTH.
        </Text>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: BACKGROUND,
    paddingHorizontal: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 30,
  },
  subtitle: {
    color: GREEN,
    fontSize: 11,
    fontWeight: 'bold',
    letterSpacing: 2,
  },
  heading: {
    color: '#FFFFFF',
    fontSize: 23,
    fontWeight: 'bold',
    marginTop: 6,
  },
  profile: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: CARD,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionTitle: {
    color: '#FFFFFF',
    fontSize: 19,
    fontWeight: 'bold',
    marginBottom: 15,
    marginTop: 10,
  },
  workoutCard: {
    backgroundColor: CARD,
    padding: 18,
    borderRadius: 18,
    marginBottom: 25,
  },
  workoutTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  tag: {
    color: GREEN,
    fontSize: 10,
    fontWeight: 'bold',
  },
  workoutTitle: {
    color: '#FFFFFF',
    fontSize: 25,
    fontWeight: 'bold',
    marginTop: 8,
  },
  workoutDesc: {
    color: '#A3A3A3',
    fontSize: 12,
    marginTop: 5,
  },
  workoutInfo: {
    flexDirection: 'row',
    gap: 20,
    marginVertical: 20,
  },
  infoText: {
    color: '#D0D0D0',
    fontSize: 12,
  },
  startButton: {
    backgroundColor: GREEN,
    borderRadius: 12,
    padding: 14,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 10,
  },
  startText: {
    color: '#101210',
    fontWeight: 'bold',
    fontSize: 14,
  },
  weekCard: {
    backgroundColor: CARD,
    borderRadius: 16,
    padding: 15,
    marginBottom: 20,
  },
  days: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  dayItem: {
    alignItems: 'center',
    gap: 9,
  },
  dayName: {
    color: '#A3A3A3',
    fontSize: 11,
  },
  dayCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#30352E',
    justifyContent: 'center',
    alignItems: 'center',
  },
  activeDay: {
    backgroundColor: GREEN,
  },
  dayLetter: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  activeText: {
    color: '#101210',
  },
  dot: {
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: 'transparent',
  },
  activeDot: {
    backgroundColor: GREEN,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12,
  },
  statCard: {
    flex: 1,
    backgroundColor: CARD,
    borderRadius: 16,
    padding: 18,
  },
  statNumber: {
    color: '#FFFFFF',
    fontSize: 25,
    fontWeight: 'bold',
    marginTop: 12,
  },
  statLabel: {
    color: '#A3A3A3',
    fontSize: 12,
    marginTop: 4,
  },
  footer: {
    textAlign: 'center',
    color: '#777777',
    fontSize: 10,
    letterSpacing: 2,
    marginTop: 25,
    marginBottom: 30,
  },
});
