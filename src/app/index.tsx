import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Modal,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

const GREEN = '#B6F23A';
const BACKGROUND = '#101210';
const CARD = '#1C201B';
const CARD_BORDER = '#30352D';
const MUTED = '#888888';

interface MetricEntry {
  id: string;
  date: string;
  weight: number;
  height: number;
  age: number;
  bmi: number;
}

export default function HomeScreen() {
  const router = useRouter();

  // --- Live Calendar State ---
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());

  // Format date helper: YYYY-MM-DD
  const getDateKey = (date: Date) => {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  };

  // Marked Doing Days (Pre-populated with past workout days in current month)
  const [completedDays, setCompletedDays] = useState<string[]>([
    '2026-11-02',
    '2026-11-04',
    '2026-11-05',
    '2026-11-07',
    '2026-11-09',
    '2026-11-11',
    '2026-11-12',
    '2026-11-14',
    '2026-11-16',
    '2026-11-18',
  ]);

  // Toggle mark day as done
  const toggleMarkDay = (dateObj: Date) => {
    const key = getDateKey(dateObj);
    setCompletedDays((prev) =>
      prev.includes(key) ? prev.filter((d) => d !== key) : [...prev, key]
    );
  };

  // --- BMI & Metrics State ---
  const [heightInput, setHeightInput] = useState('175');
  const [weightInput, setWeightInput] = useState('70');
  const [ageInput, setAgeInput] = useState('22');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeGraphTab, setActiveGraphTab] = useState<'weight' | 'bmi'>('weight');

  // History for graphs
  const [history, setHistory] = useState<MetricEntry[]>([
    { id: '1', date: '20 Oct', weight: 73.5, height: 175, age: 22, bmi: 24.0 },
    { id: '2', date: '28 Oct', weight: 72.6, height: 175, age: 22, bmi: 23.7 },
    { id: '3', date: '05 Nov', weight: 71.8, height: 175, age: 22, bmi: 23.4 },
    { id: '4', date: '12 Nov', weight: 71.0, height: 175, age: 22, bmi: 23.2 },
    { id: '5', date: '20 Nov', weight: 70.0, height: 175, age: 22, bmi: 22.9 },
  ]);

  // Current Latest Metric
  const latestMetric = history[history.length - 1];
  const currentBMI = latestMetric ? latestMetric.bmi.toFixed(1) : '--';

  const getBMICategory = (bmi: number) => {
    if (bmi < 18.5) return { label: 'Underweight', color: '#60A5FA' };
    if (bmi < 25) return { label: 'Normal Weight', color: GREEN };
    if (bmi < 30) return { label: 'Overweight', color: '#FBBF24' };
    return { label: 'Obese', color: '#F87171' };
  };

  const bmiCategory = latestMetric ? getBMICategory(latestMetric.bmi) : { label: 'Not Calculated', color: MUTED };

  // Handle adding new metrics
  const handleSaveMetrics = () => {
    const h = parseFloat(heightInput);
    const w = parseFloat(weightInput);
    const a = parseInt(ageInput, 10);

    if (h > 0 && w > 0 && a > 0) {
      const hM = h / 100;
      const bmiCalc = parseFloat((w / (hM * hM)).toFixed(1));

      const now = new Date();
      const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      const dateStr = `${now.getDate()} ${monthNames[now.getMonth()]}`;

      const newEntry: MetricEntry = {
        id: Date.now().toString(),
        date: dateStr,
        weight: w,
        height: h,
        age: a,
        bmi: bmiCalc,
      };

      setHistory((prev) => [...prev, newEntry]);
      setIsModalOpen(false);
    }
  };

  // --- Live Calendar Logic ---
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
  ];

  const daysOfWeek = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

  // Days in current month
  const calendarDays = useMemo(() => {
    const firstDayIndex = new Date(year, month, 1).getDay(); // 0 is Sun
    const adjustedFirstDay = (firstDayIndex + 6) % 7; // 0 is Mon, 6 is Sun
    const totalDays = new Date(year, month + 1, 0).getDate();

    const days: ({ day: number; isCurrentMonth: boolean; dateObj: Date } | null)[] = [];

    // Empty padding slots
    for (let i = 0; i < adjustedFirstDay; i++) {
      days.push(null);
    }

    // Days of current month
    for (let d = 1; d <= totalDays; d++) {
      days.push({
        day: d,
        isCurrentMonth: true,
        dateObj: new Date(year, month, d),
      });
    }

    return days;
  }, [year, month]);

  const changeMonth = (direction: number) => {
    setCurrentDate(new Date(year, month + direction, 1));
  };

  // Count doing days in current viewing month
  const currentMonthDoingCount = useMemo(() => {
    const prefix = `${year}-${String(month + 1).padStart(2, '0')}`;
    return completedDays.filter((k) => k.startsWith(prefix)).length;
  }, [completedDays, year, month]);

  // Total doing days all time
  const totalDoingDaysCount = completedDays.length;

  // Scheduled workout days: Mon(1), Wed(3), Thu(4), Sat(6)
  const isWorkoutDay = (dateObj: Date) => {
    const day = dateObj.getDay();
    return day === 1 || day === 3 || day === 4 || day === 6;
  };

  const getWorkoutForDay = (dateObj: Date) => {
    const day = dateObj.getDay();
    switch (day) {
      case 1:
        return { name: 'Push + Quads + Abs', tag: 'MONDAY • STRENGTH', exercises: '8 Exercises • 75–90 min' };
      case 3:
        return { name: 'Pull + Legs + Biceps', tag: 'WEDNESDAY • STRENGTH', exercises: '8 Exercises • 75–90 min' };
      case 4:
        return { name: 'Cardio + Core', tag: 'THURSDAY • ENDURANCE', exercises: '6 Activities • 40–50 min' };
      case 6:
        return { name: 'Full Body + Arms + Abs', tag: 'SATURDAY • FULL BODY', exercises: '8 Exercises • 75–90 min' };
      default:
        return { name: 'Rest & Recovery Day', tag: 'RECOVERY', exercises: 'Hydration • Mobility • Sleep 🌙' };
    }
  };

  const selectedWorkout = getWorkoutForDay(selectedDate);
  const isSelectedDateMarked = completedDays.includes(getDateKey(selectedDate));

  const isToday = (d: Date) => {
    const today = new Date();
    return (
      d.getDate() === today.getDate() &&
      d.getMonth() === today.getMonth() &&
      d.getFullYear() === today.getFullYear()
    );
  };

  const isDateSelected = (d: Date) => {
    return (
      d.getDate() === selectedDate.getDate() &&
      d.getMonth() === selectedDate.getMonth() &&
      d.getFullYear() === selectedDate.getFullYear()
    );
  };

  // Dynamic Today's Workout Banner
  const todayDate = new Date();
  const todayWorkout = getWorkoutForDay(todayDate);

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.welcome}>WELCOME BACK UVINDU</Text>
        <Text style={styles.heading}>Let's get stronger 💪</Text>
        <Text style={styles.subtitle}>
          Every workout brings you closer to your goal.
        </Text>
      </View>

      {/* Today's Workout Card */}
      <Text style={styles.sectionTitle}>TODAY'S WORKOUT</Text>
      <TouchableOpacity
        activeOpacity={0.8}
        onPress={() => router.push('/workouts')}
        style={styles.workoutCard}
      >
        <View style={styles.cardHeader}>
          <Text style={styles.tag}>{todayWorkout.tag}</Text>
          <Ionicons
            name={todayDate.getDay() % 2 === 0 && todayDate.getDay() !== 4 && todayDate.getDay() !== 6 ? 'moon-outline' : 'barbell-outline'}
            size={24}
            color={GREEN}
          />
        </View>

        <Text style={styles.workoutTitle}>{todayWorkout.name}</Text>
        <Text style={styles.muted}>{todayWorkout.exercises}</Text>

        <View style={styles.workoutCardFooter}>
          <Text style={styles.actionLink}>View Workout Plan</Text>
          <Ionicons name="arrow-forward" size={16} color={GREEN} />
        </View>
      </TouchableOpacity>

      {/* LIVE CALENDAR SECTION */}
      <View style={styles.calendarSectionHeaderRow}>
        <Text style={styles.sectionTitle}>LIVE CALENDAR</Text>
        <View style={styles.countBadge}>
          <Ionicons name="flame" size={14} color={GREEN} />
          <Text style={styles.countBadgeText}>{currentMonthDoingCount} Doing Days</Text>
        </View>
      </View>

      <View style={styles.calendarCard}>
        {/* Month Navigation & Stats Row */}
        <View style={styles.calendarHeader}>
          <Text style={styles.calendarMonthTitle}>
            {monthNames[month]} {year}
          </Text>
          <View style={styles.navButtons}>
            <TouchableOpacity
              onPress={() => changeMonth(-1)}
              style={styles.navButton}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <Ionicons name="chevron-back" size={20} color="#FFFFFF" />
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => {
                const now = new Date();
                setCurrentDate(now);
                setSelectedDate(now);
              }}
              style={styles.todayPill}
            >
              <Text style={styles.todayPillText}>Today</Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => changeMonth(1)}
              style={styles.navButton}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <Ionicons name="chevron-forward" size={20} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Days of Week Header */}
        <View style={styles.daysRow}>
          {daysOfWeek.map((d, index) => (
            <Text key={index} style={styles.dayOfWeekText}>
              {d}
            </Text>
          ))}
        </View>

        {/* Days Grid */}
        <View style={styles.grid}>
          {calendarDays.map((item, index) => {
            if (!item) {
              return <View key={index} style={styles.dayCell} />;
            }

            const { day, dateObj } = item;
            const selected = isDateSelected(dateObj);
            const today = isToday(dateObj);
            const workout = isWorkoutDay(dateObj);
            const isMarked = completedDays.includes(getDateKey(dateObj));

            return (
              <TouchableOpacity
                key={index}
                style={[
                  styles.dayCell,
                  selected && styles.selectedDayCell,
                  today && !selected && styles.todayDayCell,
                  isMarked && !selected && styles.markedDayCell,
                ]}
                onPress={() => setSelectedDate(dateObj)}
                activeOpacity={0.7}
              >
                <Text
                  style={[
                    styles.dayNumberText,
                    selected && styles.selectedDayNumberText,
                    today && !selected && styles.todayDayNumberText,
                    isMarked && !selected && styles.markedDayNumberText,
                  ]}
                >
                  {day}
                </Text>

                {/* Status Indicator Icon / Dot */}
                {isMarked ? (
                  <Ionicons
                    name="checkmark"
                    size={11}
                    color={selected ? '#101210' : GREEN}
                    style={styles.checkIcon}
                  />
                ) : workout ? (
                  <View
                    style={[
                      styles.workoutDot,
                      selected && { backgroundColor: '#101210' },
                    ]}
                  />
                ) : (
                  <View style={styles.emptyDot} />
                )}
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Selected Date Summary & Mark as Done Button */}
        <View style={styles.selectedDateBanner}>
          <View style={styles.selectedDateInfo}>
            <Text style={styles.selectedDateLabel}>
              {selectedDate.toLocaleDateString('en-US', {
                weekday: 'short',
                month: 'short',
                day: 'numeric',
              })}
            </Text>
            <Text style={styles.selectedDateWorkoutName}>
              {selectedWorkout.name}
            </Text>
          </View>

          {/* Mark / Unmark Doing Day Button */}
          <TouchableOpacity
            style={[
              styles.markButton,
              isSelectedDateMarked && styles.markButtonDone,
            ]}
            onPress={() => toggleMarkDay(selectedDate)}
            activeOpacity={0.7}
          >
            <Ionicons
              name={isSelectedDateMarked ? 'checkmark-circle' : 'checkmark-circle-outline'}
              size={16}
              color={isSelectedDateMarked ? '#101210' : GREEN}
            />
            <Text
              style={[
                styles.markButtonText,
                isSelectedDateMarked && styles.markButtonTextDone,
              ]}
            >
              {isSelectedDateMarked ? 'Done' : 'Mark Done'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Monthly Summary Bar */}
        <View style={styles.calendarFooterStats}>
          <View style={styles.footerStatItem}>
            <Text style={styles.footerStatValue}>{currentMonthDoingCount}</Text>
            <Text style={styles.footerStatLabel}>Complete Workout Days</Text>
          </View>
          <View style={styles.footerStatDivider} />
          <View style={styles.footerStatItem}>
            <Text style={styles.footerStatValue}>{totalDoingDaysCount}</Text>
            <Text style={styles.footerStatLabel}>Total Workout Days</Text>
          </View>
        </View>
      </View>

      {/* CURRENT BMI & BODY METRICS SECTION */}
      <View style={styles.bmiSectionHeader}>
        <Text style={styles.sectionTitle}>CURRENT BMI & BODY METRICS</Text>
        <TouchableOpacity
          style={styles.addMetricsButton}
          onPress={() => setIsModalOpen(true)}
        >
          <Ionicons name="add-circle-outline" size={16} color={GREEN} />
          <Text style={styles.addMetricsText}>Update</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.bmiCard}>
        {/* Top Row: Current BMI display */}
        <View style={styles.bmiTopRow}>
          <View>
            <Text style={styles.bmiCardSubtitle}>BODY MASS INDEX</Text>
            <View style={styles.bmiValueRow}>
              <Text style={styles.bmiValue}>{currentBMI}</Text>
              <View style={[styles.categoryBadge, { backgroundColor: `${bmiCategory.color}22` }]}>
                <Text style={[styles.categoryText, { color: bmiCategory.color }]}>
                  {bmiCategory.label}
                </Text>
              </View>
            </View>
          </View>

          <TouchableOpacity
            style={styles.calculatorIconBtn}
            onPress={() => setIsModalOpen(true)}
          >
            <Ionicons name="fitness-outline" size={28} color={GREEN} />
          </TouchableOpacity>
        </View>

        {/* Current Metrics Badges */}
        <View style={styles.metricsRow}>
          <View style={styles.metricItem}>
            <Text style={styles.metricItemLabel}>HEIGHT</Text>
            <Text style={styles.metricItemVal}>{latestMetric ? `${latestMetric.height} cm` : '--'}</Text>
          </View>
          <View style={styles.metricDivider} />
          <View style={styles.metricItem}>
            <Text style={styles.metricItemLabel}>WEIGHT</Text>
            <Text style={styles.metricItemVal}>{latestMetric ? `${latestMetric.weight} kg` : '--'}</Text>
          </View>
          <View style={styles.metricDivider} />
          <View style={styles.metricItem}>
            <Text style={styles.metricItemLabel}>AGE</Text>
            <Text style={styles.metricItemVal}>{latestMetric ? `${latestMetric.age} yrs` : '--'}</Text>
          </View>
        </View>

        {/* BMI Range Bar */}
        <View style={styles.rangeBarContainer}>
          <View style={styles.rangeBar}>
            <View style={[styles.rangeSegment, { backgroundColor: '#60A5FA', flex: 18.5 }]} />
            <View style={[styles.rangeSegment, { backgroundColor: GREEN, flex: 6.4 }]} />
            <View style={[styles.rangeSegment, { backgroundColor: '#FBBF24', flex: 5 }]} />
            <View style={[styles.rangeSegment, { backgroundColor: '#F87171', flex: 10 }]} />
          </View>
          <View style={styles.rangeLabels}>
            <Text style={styles.rangeText}>Under</Text>
            <Text style={[styles.rangeText, { color: GREEN }]}>Normal</Text>
            <Text style={styles.rangeText}>Over</Text>
            <Text style={styles.rangeText}>Obese</Text>
          </View>
        </View>

        {/* GRAPH SECTION */}
        <View style={styles.graphContainer}>
          <View style={styles.graphTabs}>
            <TouchableOpacity
              style={[styles.graphTab, activeGraphTab === 'weight' && styles.activeGraphTab]}
              onPress={() => setActiveGraphTab('weight')}
            >
              <Text style={[styles.graphTabText, activeGraphTab === 'weight' && styles.activeGraphTabText]}>
                Weight Trend (kg)
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.graphTab, activeGraphTab === 'bmi' && styles.activeGraphTab]}
              onPress={() => setActiveGraphTab('bmi')}
            >
              <Text style={[styles.graphTabText, activeGraphTab === 'bmi' && styles.activeGraphTabText]}>
                BMI Trend
              </Text>
            </TouchableOpacity>
          </View>

          {/* Visual Trend Bars */}
          <View style={styles.chartWrapper}>
            {history.map((item, idx) => {
              const val = activeGraphTab === 'weight' ? item.weight : item.bmi;
              const values = history.map((h) => (activeGraphTab === 'weight' ? h.weight : h.bmi));
              const min = Math.min(...values) - (activeGraphTab === 'weight' ? 1.5 : 0.8);
              const max = Math.max(...values) + (activeGraphTab === 'weight' ? 1.5 : 0.8);
              const percent = Math.max(20, Math.min(100, ((val - min) / (max - min || 1)) * 100));
              const isLast = idx === history.length - 1;

              return (
                <View key={item.id} style={styles.chartCol}>
                  <Text style={[styles.chartValText, isLast && { color: GREEN, fontWeight: 'bold' }]}>
                    {val.toFixed(1)}
                  </Text>
                  <View style={styles.barTrack}>
                    <View
                      style={[
                        styles.barFill,
                        { height: `${percent}%` },
                        isLast ? { backgroundColor: GREEN } : { backgroundColor: '#384232' },
                      ]}
                    />
                  </View>
                  <Text style={[styles.chartDateText, isLast && { color: '#FFFFFF', fontWeight: 'bold' }]}>
                    {item.date}
                  </Text>
                </View>
              );
            })}
          </View>
        </View>
      </View>

      {/* MODAL: ADD / UPDATE METRICS */}
      <Modal
        visible={isModalOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setIsModalOpen(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Update Body Metrics</Text>
              <TouchableOpacity onPress={() => setIsModalOpen(false)}>
                <Ionicons name="close-circle-outline" size={26} color="#888888" />
              </TouchableOpacity>
            </View>

            <Text style={styles.modalSub}>
              Enter your current height, weight, and age to update your BMI and progress graphs.
            </Text>

            {/* Height Input */}
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Height (cm)</Text>
              <TextInput
                style={styles.input}
                value={heightInput}
                onChangeText={setHeightInput}
                keyboardType="numeric"
                placeholder="e.g. 175"
                placeholderTextColor="#666666"
              />
            </View>

            {/* Weight Input */}
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Weight (kg)</Text>
              <TextInput
                style={styles.input}
                value={weightInput}
                onChangeText={setWeightInput}
                keyboardType="numeric"
                placeholder="e.g. 70"
                placeholderTextColor="#666666"
              />
            </View>

            {/* Age Input */}
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Age</Text>
              <TextInput
                style={styles.input}
                value={ageInput}
                onChangeText={setAgeInput}
                keyboardType="numeric"
                placeholder="e.g. 22"
                placeholderTextColor="#666666"
              />
            </View>

            {/* Live BMI Preview inside modal */}
            {parseFloat(heightInput) > 0 && parseFloat(weightInput) > 0 && (
              <View style={styles.previewBox}>
                <Text style={styles.previewLabel}>Calculated BMI:</Text>
                <Text style={styles.previewValue}>
                  {(parseFloat(weightInput) / Math.pow(parseFloat(heightInput) / 100, 2)).toFixed(1)}
                </Text>
              </View>
            )}

            {/* Action Buttons */}
            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={() => setIsModalOpen(false)}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.saveButton}
                onPress={handleSaveMetrics}
              >
                <Text style={styles.saveButtonText}>Save & Update</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Footer */}
      <View style={styles.footer}>
        <Text style={styles.footerText}>CONSISTENCY BUILDS STRENGTH.</Text>
      </View>

      <View style={{ height: 35 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: BACKGROUND,
    paddingHorizontal: 20,
  },
  header: {
    marginTop: 35,
    marginBottom: 25,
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
    color: MUTED,
    fontSize: 13,
    marginTop: 6,
  },
  sectionTitle: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: 'bold',
    letterSpacing: 1.5,
  },
  workoutCard: {
    backgroundColor: CARD,
    padding: 20,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: CARD_BORDER,
    marginBottom: 26,
    marginTop: 12,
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
    fontSize: 22,
    fontWeight: 'bold',
    marginTop: 14,
  },
  muted: {
    color: MUTED,
    marginTop: 6,
    fontSize: 13,
  },
  workoutCardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 18,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: '#282F24',
  },
  actionLink: {
    color: GREEN,
    fontSize: 13,
    fontWeight: '600',
  },

  /* Calendar Section */
  calendarSectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
    marginTop: 10,
  },
  countBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#28361B',
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#394A24',
  },
  countBadgeText: {
    color: GREEN,
    fontSize: 12,
    fontWeight: 'bold',
  },
  calendarCard: {
    backgroundColor: CARD,
    padding: 18,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: CARD_BORDER,
    marginBottom: 26,
  },
  calendarHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  calendarMonthTitle: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: 'bold',
  },
  navButtons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  navButton: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: '#262D22',
    justifyContent: 'center',
    alignItems: 'center',
  },
  todayPill: {
    paddingVertical: 5,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: '#262D22',
  },
  todayPillText: {
    color: GREEN,
    fontSize: 12,
    fontWeight: '600',
  },
  daysRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
    paddingHorizontal: 4,
  },
  dayOfWeekText: {
    width: 38,
    textAlign: 'center',
    color: MUTED,
    fontSize: 12,
    fontWeight: '600',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  dayCell: {
    width: 38,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
    marginVertical: 3,
    borderRadius: 10,
  },
  selectedDayCell: {
    backgroundColor: GREEN,
  },
  todayDayCell: {
    borderWidth: 1.5,
    borderColor: GREEN,
  },
  markedDayCell: {
    backgroundColor: '#242F1C',
    borderWidth: 1,
    borderColor: '#384826',
  },
  dayNumberText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '500',
  },
  selectedDayNumberText: {
    color: '#101210',
    fontWeight: 'bold',
  },
  todayDayNumberText: {
    color: GREEN,
    fontWeight: 'bold',
  },
  markedDayNumberText: {
    color: '#E0E0E0',
    fontWeight: 'bold',
  },
  workoutDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: GREEN,
    marginTop: 2,
  },
  checkIcon: {
    marginTop: 1,
  },
  emptyDot: {
    height: 5,
  },
  selectedDateBanner: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 16,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: '#282F24',
  },
  selectedDateInfo: {
    flex: 1,
    paddingRight: 10,
  },
  selectedDateLabel: {
    color: MUTED,
    fontSize: 11,
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  selectedDateWorkoutName: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
    marginTop: 2,
  },
  markButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 7,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: '#262D22',
    borderWidth: 1,
    borderColor: '#38452F',
  },
  markButtonDone: {
    backgroundColor: GREEN,
    borderColor: GREEN,
  },
  markButtonText: {
    color: GREEN,
    fontSize: 12,
    fontWeight: 'bold',
  },
  markButtonTextDone: {
    color: '#101210',
    fontSize: 12,
    fontWeight: 'bold',
  },
  calendarFooterStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    backgroundColor: '#151814',
    paddingVertical: 12,
    borderRadius: 12,
    marginTop: 14,
    borderWidth: 1,
    borderColor: '#262D22',
  },
  footerStatItem: {
    alignItems: 'center',
  },
  footerStatValue: {
    color: GREEN,
    fontSize: 18,
    fontWeight: 'bold',
  },
  footerStatLabel: {
    color: MUTED,
    fontSize: 11,
    marginTop: 2,
  },
  footerStatDivider: {
    width: 1,
    height: 24,
    backgroundColor: '#282F24',
  },

  /* BMI Section */
  bmiSectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  addMetricsButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 4,
    paddingHorizontal: 10,
    backgroundColor: '#262D22',
    borderRadius: 8,
  },
  addMetricsText: {
    color: GREEN,
    fontSize: 12,
    fontWeight: 'bold',
  },
  bmiCard: {
    backgroundColor: CARD,
    padding: 20,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: CARD_BORDER,
    marginBottom: 20,
    marginTop: 12,
  },
  bmiTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  bmiCardSubtitle: {
    color: MUTED,
    fontSize: 11,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  bmiValueRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 4,
  },
  bmiValue: {
    color: '#FFFFFF',
    fontSize: 34,
    fontWeight: 'bold',
  },
  categoryBadge: {
    paddingVertical: 5,
    paddingHorizontal: 12,
    borderRadius: 8,
  },
  categoryText: {
    fontSize: 12,
    fontWeight: 'bold',
  },
  calculatorIconBtn: {
    width: 50,
    height: 50,
    borderRadius: 14,
    backgroundColor: '#27311F',
    justifyContent: 'center',
    alignItems: 'center',
  },

  metricsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: '#151814',
    paddingVertical: 14,
    paddingHorizontal: 18,
    borderRadius: 12,
    marginTop: 18,
    borderWidth: 1,
    borderColor: '#262D22',
  },
  metricItem: {
    alignItems: 'center',
  },
  metricItemLabel: {
    color: MUTED,
    fontSize: 11,
    fontWeight: 'bold',
  },
  metricItemVal: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: 'bold',
    marginTop: 4,
  },
  metricDivider: {
    width: 1,
    backgroundColor: '#262D22',
  },

  rangeBarContainer: {
    marginTop: 20,
  },
  rangeBar: {
    height: 8,
    borderRadius: 4,
    flexDirection: 'row',
    overflow: 'hidden',
  },
  rangeSegment: {
    height: '100%',
  },
  rangeLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 6,
  },
  rangeText: {
    color: MUTED,
    fontSize: 11,
    fontWeight: '500',
  },

  /* Graph Styles */
  graphContainer: {
    marginTop: 22,
    paddingTop: 18,
    borderTopWidth: 1,
    borderTopColor: '#282F24',
  },
  graphTabs: {
    flexDirection: 'row',
    backgroundColor: '#151814',
    padding: 3,
    borderRadius: 10,
    marginBottom: 16,
  },
  graphTab: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    borderRadius: 8,
  },
  activeGraphTab: {
    backgroundColor: '#293520',
  },
  graphTabText: {
    color: MUTED,
    fontSize: 12,
    fontWeight: '600',
  },
  activeGraphTabText: {
    color: GREEN,
    fontWeight: 'bold',
  },
  chartWrapper: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    height: 140,
    paddingHorizontal: 6,
    paddingTop: 20,
  },
  chartCol: {
    alignItems: 'center',
    width: 48,
    height: '100%',
    justifyContent: 'flex-end',
  },
  chartValText: {
    color: MUTED,
    fontSize: 11,
    marginBottom: 6,
  },
  barTrack: {
    width: 18,
    height: 80,
    backgroundColor: '#161A15',
    borderRadius: 9,
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  barFill: {
    width: '100%',
    borderRadius: 9,
  },
  chartDateText: {
    color: MUTED,
    fontSize: 10,
    marginTop: 8,
  },

  /* Modal Styles */
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.75)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalCard: {
    backgroundColor: CARD,
    width: '100%',
    maxWidth: 380,
    borderRadius: 20,
    padding: 22,
    borderWidth: 1,
    borderColor: CARD_BORDER,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  modalTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  modalSub: {
    color: MUTED,
    fontSize: 12,
    lineHeight: 18,
    marginBottom: 18,
  },
  inputGroup: {
    marginBottom: 14,
  },
  inputLabel: {
    color: '#DDDDDD',
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 6,
  },
  input: {
    backgroundColor: '#151814',
    borderWidth: 1,
    borderColor: '#30352D',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    color: '#FFFFFF',
    fontSize: 15,
  },
  previewBox: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#232D1C',
    padding: 12,
    borderRadius: 10,
    marginTop: 6,
    marginBottom: 16,
  },
  previewLabel: {
    color: GREEN,
    fontSize: 13,
    fontWeight: '600',
  },
  previewValue: {
    color: GREEN,
    fontSize: 18,
    fontWeight: 'bold',
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 10,
  },
  cancelButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 10,
    backgroundColor: '#262D22',
    alignItems: 'center',
  },
  cancelButtonText: {
    color: '#DDDDDD',
    fontSize: 14,
    fontWeight: '600',
  },
  saveButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 10,
    backgroundColor: GREEN,
    alignItems: 'center',
  },
  saveButtonText: {
    color: '#101210',
    fontSize: 14,
    fontWeight: 'bold',
  },

  footer: {
    alignItems: 'center',
    marginTop: 20,
  },
  footerText: {
    color: GREEN,
    fontSize: 11,
    fontWeight: 'bold',
    letterSpacing: 2,
  },
});
