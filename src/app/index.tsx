
import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const GREEN = '#B6F23A';
const BACKGROUND = '#101210';
const CARD = '#1C201B';

export default function HomeScreen() {
  const stats = [
    { label: 'Workouts', value: '0', icon: 'barbell-outline' as const },
    { label: 'Hours', value: '0', icon: 'time-outline' as const },
    { label: 'Current BMI', value: '--', icon: 'body-outline' as const },
    { label: 'Day Streak', value: '0', icon: 'flame-outline' as const },
  ];

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.welcome}>WELCOME BACK</Text>
        <Text style={styles.heading}>Let's get stronger 💪</Text>
        <Text style={styles.subtitle}>
          Every workout brings you closer to your goal.
        </Text>
      </View>

      <Text style={styles.sectionTitle}>TODAY'S WORKOUT</Text>

      <View style={styles.workoutCard}>
        <View style={styles.cardHeader}>
          <Text style={styles.tag}>MONDAY • STRENGTH</Text>
          <Ionicons name="barbell-outline" size={25} color={GREEN} />
        </View>

        <Text style={styles.workoutTitle}>Push Day</Text>
        <Text style={styles.muted}>
          Chest • Shoulders • Triceps
        </Text>

        <View style={styles.workoutInfo}>
          <View style={styles.infoItem}>
            <Ionicons name="fitness-outline" color={GREEN} size={17} />
            <Text style={styles.infoText}>8 Exercises</Text>
          </View>

          <View style={styles.infoItem}>
            <Ionicons name="time-outline" color={GREEN} size={17} />
            <Text style={styles.infoText}>75–90 Minutes</Text>
          </View>
        </View>
      </View>

      <Text style={styles.sectionTitle}>YOUR ACTIVITY</Text>

      <View style={styles.statsGrid}>
        {stats.map((stat) => (
          <View key={stat.label} style={styles.statCard}>
            <Ionicons name={stat.icon} size={23} color={GREEN} />
            <Text style={styles.statValue}>{stat.value}</Text>
            <Text style={styles.statLabel}>{stat.label}</Text>
          </View>
        ))}
      </View>

      <View style={styles.footer}>
        <Text style={styles.footerText}>
          CONSISTENCY BUILDS STRENGTH.
        </Text>
      </View>

      <View style={{ height: 25 }} />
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
    marginTop: 35,
    marginBottom: 30,
  },
  welcome: {
    color: GREEN,
    fontSize: 12,
    fontWeight: 'bold',
    letterSpacing: 2,
  },
  heading: {
    color: '#FFFFFF',
    fontSize: 27,
    fontWeight: 'bold',
    marginTop: 10,
  },
  subtitle: {
    color: '#999999',
    fontSize: 13,
    marginTop: 8,
  },
  sectionTitle: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
    letterSpacing: 1,
    marginBottom: 14,
  },
  workoutCard: {
    backgroundColor: CARD,
    padding: 20,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#30352D',
    marginBottom: 28,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  tag: {
    color: GREEN,
    fontSize: 11,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  workoutTitle: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: 'bold',
    marginTop: 18,
  },
  muted: {
    color: '#999999',
    marginTop: 7,
    fontSize: 13,
  },
  workoutInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 22,
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  infoText: {
    color: '#CCCCCC',
    fontSize: 12,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 12,
  },
  statCard: {
    backgroundColor: CARD,
    width: '47%',
    padding: 17,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: '#30352D',
  },
  statValue: {
    color: '#FFFFFF',
    fontSize: 25,
    fontWeight: 'bold',
    marginTop: 13,
  },
  statLabel: {
    color: '#999999',
    fontSize: 12,
    marginTop: 5,
  },
  footer: {
    alignItems: 'center',
    marginTop: 35,
  },
  footerText: {
    color: GREEN,
    fontSize: 11,
    fontWeight: 'bold',
    letterSpacing: 2,
  },
});
