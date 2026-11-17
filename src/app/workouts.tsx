
import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

type IconName = keyof typeof Ionicons.glyphMap;

const GREEN = '#B6F23A';
const BACKGROUND = '#101210';
const CARD = '#1C201B';

const workouts: {
    day: string;
    title: string;
    description: string;
    exercises: number;
    duration: string;
    icon: IconName;
}[] = [
        {
            day: 'MONDAY',
            title: 'Push + Quads + Abs',
            description: 'Chest • Shoulders • Triceps • Quads',
            exercises: 8,
            duration: '75–90 min',
            icon: 'barbell-outline',
        },
        {
            day: 'WEDNESDAY',
            title: 'Pull + Legs + Biceps',
            description: 'Back • Biceps • Hamstrings',
            exercises: 8,
            duration: '75–90 min',
            icon: 'fitness-outline',
        },
        {
            day: 'THURSDAY',
            title: 'Cardio + Core',
            description: 'Treadmill • Cycling • Abs',
            exercises: 6,
            duration: '40–50 min',
            icon: 'bicycle-outline',
        },
        {
            day: 'SATURDAY',
            title: 'Full Body + Arms + Abs',
            description: 'Full Body • Arms • Core',
            exercises: 8,
            duration: '75–90 min',
            icon: 'body-outline',
        },
    ];

export default function WorkoutsScreen() {
    return (
        <ScrollView style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.subtitle}>YOUR TRAINING PLAN</Text>
                <Text style={styles.heading}>Workout Schedule</Text>
                <Text style={styles.description}>
                    Stay consistent. Build strength.
                </Text>
            </View>

            {workouts.map((workout) => (
                <View key={workout.day} style={styles.card}>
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
                            name="chevron-forward"
                            size={22}
                            color="#888888"
                        />
                    </View>

                    <Text style={styles.title}>{workout.title}</Text>

                    <Text style={styles.cardDescription}>
                        {workout.description}
                    </Text>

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
                            <Text style={styles.infoText}>
                                {workout.duration}
                            </Text>
                        </View>
                    </View>
                </View>
            ))}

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
