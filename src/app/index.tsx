import React, { useState, useMemo, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Image,
  Modal,
  Alert,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import {
  initDatabase,
  getLatestUserMetrics,
  saveUserMetrics,
  getCompletedDays,
  toggleCompletedDay as toggleCompletedDayDB,
  getUserProfile,
  saveUserProfile,
  deleteUserProfile,
} from '../db';

const GREEN = '#B6F23A';
const BACKGROUND = '#101210';
const CARD = '#1C201B';
const CARD_BORDER = '#30352D';
const MUTED = '#888888';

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

  // Scheduled workout lookup
  function getWorkoutForDay(dateObj: Date) {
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
  }

  // Marked Doing Days (Manually marked by user - persisted in SQLite)
  const [completedDays, setCompletedDays] = useState<string[]>([]);

  // Toggle mark day as done manually and persist to SQLite
  const toggleMarkDay = (dateObj: Date) => {
    const key = getDateKey(dateObj);
    setCompletedDays((prev) =>
      prev.includes(key) ? prev.filter((d) => d !== key) : [...prev, key]
    );
    toggleCompletedDayDB(key, getWorkoutForDay(dateObj).name).catch((err) =>
      console.error('SQLite toggle day error:', err)
    );
  };

  // Handle tap on calendar day: select date or toggle if already selected
  const handleDayPress = (dateObj: Date) => {
    if (isDateSelected(dateObj)) {
      toggleMarkDay(dateObj);
    } else {
      setSelectedDate(dateObj);
    }
  };

  // --- User Account Profile State ---
  const [profileName, setProfileName] = useState<string | null>(null);
  const [profileAvatar, setProfileAvatar] = useState<string | null>(null);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [draftName, setDraftName] = useState('');
  const [draftAvatar, setDraftAvatar] = useState<string | null>(null);
  const [isSavingProfile, setIsSavingProfile] = useState(false);

  // --- Editable BMI & Metrics State ---
  const [heightInput, setHeightInput] = useState('175');
  const [weightInput, setWeightInput] = useState('70');
  const [ageInput, setAgeInput] = useState('22');
  const [savedData, setSavedData] = useState({
    height: '175',
    weight: '70',
    age: '22',
    bmi: '22.9',
  });
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Load saved user profile, metrics and completed days from SQLite database on mount
  useEffect(() => {
    let isMounted = true;
    (async () => {
      try {
        await initDatabase();
        const [profile, metrics, days] = await Promise.all([
          getUserProfile(),
          getLatestUserMetrics(),
          getCompletedDays(),
        ]);
        if (isMounted) {
          if (profile) {
            setProfileName(profile.name);
            setProfileAvatar(profile.avatar_uri);
          }
          if (metrics) {
            setHeightInput(String(metrics.height));
            setWeightInput(String(metrics.weight));
            setAgeInput(String(metrics.age));
            setSavedData({
              height: String(metrics.height),
              weight: String(metrics.weight),
              age: String(metrics.age),
              bmi: String(metrics.bmi),
            });
          }
          if (days && days.length > 0) {
            setCompletedDays(days);
          }
        }
      } catch (err) {
        console.error('Error loading SQLite initial data:', err);
      }
    })();
    return () => {
      isMounted = false;
    };
  }, []);

  // Resize picked avatar on web so data URI fits cleanly in localStorage
  const resizeImageForWeb = (uri: string): Promise<string> => {
    return new Promise((resolve) => {
      if (Platform.OS !== 'web' || typeof document === 'undefined') {
        resolve(uri);
        return;
      }
      const img = new window.Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        try {
          const size = 256;
          const canvas = document.createElement('canvas');
          canvas.width = size;
          canvas.height = size;
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            resolve(uri);
            return;
          }
          const minSide = Math.min(img.width, img.height);
          const sx = (img.width - minSide) / 2;
          const sy = (img.height - minSide) / 2;
          ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
          resolve(canvas.toDataURL('image/jpeg', 0.8));
        } catch {
          resolve(uri);
        }
      };
      img.onerror = () => resolve(uri);
      img.src = uri;
    });
  };

  const openProfileModal = () => {
    setDraftName(profileName || '');
    setDraftAvatar(profileAvatar);
    setIsProfileModalOpen(true);
  };

  const handlePickAvatar = async () => {
    try {
      if (Platform.OS !== 'web') {
        const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (!perm.granted) {
          Alert.alert(
            'Permission Required',
            'Please allow photo library access to choose your account image.'
          );
          return;
        }
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.6,
        base64: true,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const asset = result.assets[0];
        if (Platform.OS === 'web') {
          const resizedUri = await resizeImageForWeb(asset.uri);
          setDraftAvatar(resizedUri);
        } else if (asset.base64) {
          const mime = asset.mimeType || 'image/jpeg';
          setDraftAvatar(`data:${mime};base64,${asset.base64}`);
        } else {
          setDraftAvatar(asset.uri);
        }
      }
    } catch (err) {
      console.error('Error picking profile image:', err);
    }
  };

  const handleSaveProfile = async () => {
    setIsSavingProfile(true);
    try {
      const saved = await saveUserProfile(draftName, draftAvatar);
      if (saved) {
        setProfileName(saved.name);
        setProfileAvatar(saved.avatar_uri);
      }
      setIsProfileModalOpen(false);
    } finally {
      setIsSavingProfile(false);
    }
  };

  const handleDeleteProfile = async () => {
    setIsSavingProfile(true);
    try {
      const ok = await deleteUserProfile();
      if (ok) {
        setProfileName(null);
        setProfileAvatar(null);
        setDraftName('');
        setDraftAvatar(null);
      }
      setIsProfileModalOpen(false);
    } finally {
      setIsSavingProfile(false);
    }
  };

  // Calculate BMI and save metrics to state & SQLite
  const calculateAndSave = async () => {
    const h = parseFloat(heightInput);
    const w = parseFloat(weightInput);
    const a = parseInt(ageInput, 10) || 0;
    if (h > 0 && w > 0) {
      const calculated = (w / Math.pow(h / 100, 2)).toFixed(1);
      setSavedData({
        height: heightInput,
        weight: weightInput,
        age: ageInput,
        bmi: calculated,
      });
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 2500);

      // Save to SQLite
      await saveUserMetrics(h, w, a, parseFloat(calculated));
    }
  };

  const currentBMI = savedData.bmi;

  const getBMICategory = (bmi: number) => {
    if (bmi < 18.5) return { label: 'Underweight', color: '#60A5FA' };
    if (bmi < 25) return { label: 'Normal Weight', color: GREEN };
    if (bmi < 30) return { label: 'Overweight', color: '#FBBF24' };
    return { label: 'Obese', color: '#F87171' };
  };

  const bmiCategory = useMemo(() => {
    const bmiNum = parseFloat(savedData.bmi);
    if (!isNaN(bmiNum)) {
      return getBMICategory(bmiNum);
    }
    return { label: 'Enter Metrics', color: MUTED };
  }, [savedData.bmi]);

  // --- Live Calendar Logic ---
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
  ];

  const daysOfWeek = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

  // Days in current month chunked into 7-day rows (guarantees perfect column alignment)
  const calendarWeeks = useMemo(() => {
    const firstDayIndex = new Date(year, month, 1).getDay(); // 0 is Sun
    const adjustedFirstDay = (firstDayIndex + 6) % 7; // 0 is Mon, 6 is Sun
    const totalDays = new Date(year, month + 1, 0).getDate();

    const days: ({ day: number; isCurrentMonth: boolean; dateObj: Date } | null)[] = [];

    // Empty padding slots for start of month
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

    // Pad end of last week so every week row has exactly 7 slots
    while (days.length % 7 !== 0) {
      days.push(null);
    }

    // Chunk into 7-day weeks
    const weeks: (typeof days)[] = [];
    for (let i = 0; i < days.length; i += 7) {
      weeks.push(days.slice(i, i + 7));
    }

    return weeks;
  }, [year, month]);

  const changeMonth = (direction: number) => {
    setCurrentDate(new Date(year, month + direction, 1));
  };

  // Scheduled workout days: Mon(1), Wed(3), Thu(4), Sat(6)
  const isWorkoutDay = (dateObj: Date) => {
    const day = dateObj.getDay();
    return day === 1 || day === 3 || day === 4 || day === 6;
  };

  // Total scheduled workout days in current viewing month
  const totalWorkoutDaysInMonth = useMemo(() => {
    let count = 0;
    const totalDays = new Date(year, month + 1, 0).getDate();
    for (let d = 1; d <= totalDays; d++) {
      const dateObj = new Date(year, month, d);
      if (isWorkoutDay(dateObj)) {
        count++;
      }
    }
    return count;
  }, [year, month]);

  // Complete days (user marked done days in current viewing month)
  const completeDaysInMonth = useMemo(() => {
    const prefix = `${year}-${String(month + 1).padStart(2, '0')}`;
    return completedDays.filter((k) => k.startsWith(prefix)).length;
  }, [completedDays, year, month]);

  // Monthly completion percentage
  const completionPercentage = useMemo(() => {
    if (totalWorkoutDaysInMonth === 0) return 0;
    return Math.min(100, Math.round((completeDaysInMonth / totalWorkoutDaysInMonth) * 100));
  }, [completeDaysInMonth, totalWorkoutDaysInMonth]);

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
      {/* Header with User Account Image & Name */}
      <View style={styles.header}>
        <View style={styles.profileRow}>
          <TouchableOpacity
            onPress={openProfileModal}
            activeOpacity={0.8}
            style={styles.avatarWrapper}
          >
            {profileAvatar ? (
              <Image source={{ uri: profileAvatar }} style={styles.avatarImage} />
            ) : (
              <View style={styles.avatarPlaceholder}>
                {profileName ? (
                  <Text style={styles.avatarInitial}>
                    {profileName.charAt(0).toUpperCase()}
                  </Text>
                ) : (
                  <Ionicons name="person" size={24} color={GREEN} />
                )}
              </View>
            )}
            <View style={styles.avatarEditBadge}>
              <Ionicons name="camera" size={11} color="#101210" />
            </View>
          </TouchableOpacity>

          <View style={styles.profileTextCol}>
            <Text style={styles.welcome} numberOfLines={1}>
              {profileName ? `WELCOME BACK, ${profileName.toUpperCase()}` : 'WELCOME BACK'}
            </Text>
            <Text style={styles.heading}>Let's get stronger 💪</Text>
          </View>

          <TouchableOpacity
            onPress={openProfileModal}
            activeOpacity={0.7}
            style={styles.editProfileBtn}
          >
            <Ionicons name="create-outline" size={15} color={GREEN} />
            <Text style={styles.editProfileBtnText}>
              {profileName || profileAvatar ? 'Edit' : 'Profile'}
            </Text>
          </TouchableOpacity>
        </View>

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
          <Text style={styles.countBadgeText}>{completeDaysInMonth} / {totalWorkoutDaysInMonth} Complete</Text>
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
            <View key={index} style={styles.dayColContainer}>
              <Text style={styles.dayOfWeekText}>{d}</Text>
            </View>
          ))}
        </View>

        {/* Days Grid: Rendered Row by Row (7 days per row) */}
        <View style={styles.weeksContainer}>
          {calendarWeeks.map((week, weekIndex) => (
            <View key={weekIndex} style={styles.weekRow}>
              {week.map((item, colIndex) => {
                if (!item) {
                  return <View key={colIndex} style={styles.dayColContainer} />;
                }

                const { day, dateObj } = item;
                const selected = isDateSelected(dateObj);
                const today = isToday(dateObj);
                const workout = isWorkoutDay(dateObj);
                const isMarked = completedDays.includes(getDateKey(dateObj));

                return (
                  <View key={colIndex} style={styles.dayColContainer}>
                    <TouchableOpacity
                      style={[
                        styles.dayCell,
                        isMarked && styles.markedDayCell,
                        today && styles.todayDayCell,
                        selected && styles.selectedDayCell,
                      ]}
                      onPress={() => handleDayPress(dateObj)}
                      onLongPress={() => toggleMarkDay(dateObj)}
                      activeOpacity={0.7}
                    >
                      <Text
                        style={[
                          styles.dayNumberText,
                          isMarked && styles.markedDayNumberText,
                          today && styles.todayDayNumberText,
                          selected && styles.selectedDayNumberText,
                        ]}
                      >
                        {day}
                      </Text>

                      {/* Status Indicator Icon / Dot */}
                      {isMarked ? (
                        <Ionicons
                          name="checkmark-circle"
                          size={12}
                          color={GREEN}
                          style={styles.checkIcon}
                        />
                      ) : workout ? (
                        <View
                          style={[
                            styles.workoutDot,
                            selected && { backgroundColor: GREEN },
                          ]}
                        />
                      ) : (
                        <View style={styles.emptyDot} />
                      )}
                    </TouchableOpacity>
                  </View>
                );
              })}
            </View>
          ))}
        </View>

        {/* Selected Date Summary & Manual Mark as Done Button */}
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
            <Text style={styles.selectedDateHint}>
              {isSelectedDateMarked ? '✓ Marked as completed' : 'Tap to mark this day complete'}
            </Text>
          </View>

          {/* Manual Mark / Unmark Doing Day Button */}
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
              size={18}
              color={isSelectedDateMarked ? '#101210' : GREEN}
            />
            <Text
              style={[
                styles.markButtonText,
                isSelectedDateMarked && styles.markButtonTextDone,
              ]}
            >
              {isSelectedDateMarked ? 'Done ✓' : 'Mark Done'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* COMPLETE DAY PROGRESS SECTION (UPDATES MANUALLY WITH USER MARKS) */}
        <View style={styles.completeDaysSection}>
          <View style={styles.completeDaysHeaderRow}>
            <View style={styles.completeDaysTitleGroup}>
              <Ionicons name="trophy-outline" size={15} color={GREEN} />
              <Text style={styles.completeDaysTitle}>MONTHLY COMPLETION</Text>
            </View>
            <Text style={styles.completeDaysPercentText}>{completionPercentage}%</Text>
          </View>

          {/* Progress Bar */}
          <View style={styles.progressBarTrack}>
            <View
              style={[
                styles.progressBarFill,
                { width: `${completionPercentage}%` },
              ]}
            />
          </View>

          {/* Complete Days & Workout Summary Tiles */}
          <View style={styles.calendarFooterStats}>
            <View style={styles.footerStatItem}>
              <Text style={styles.footerStatValue}>{completeDaysInMonth}</Text>
              <Text style={styles.footerStatLabel}>Complete Days</Text>
            </View>
            <View style={styles.footerStatDivider} />
            <View style={styles.footerStatItem}>
              <Text style={styles.footerStatValue}>
                {Math.max(0, totalWorkoutDaysInMonth - completeDaysInMonth)}
              </Text>
              <Text style={styles.footerStatLabel}>Remaining Days</Text>
            </View>
            <View style={styles.footerStatDivider} />
            <View style={styles.footerStatItem}>
              <Text style={styles.footerStatValue}>{totalWorkoutDaysInMonth}</Text>
              <Text style={styles.footerStatLabel}>Total Workout Days</Text>
            </View>
          </View>
        </View>
      </View>

      {/* CURRENT BMI & BODY METRICS SECTION */}
      <View style={styles.bmiSectionHeader}>
        <Text style={styles.sectionTitle}>CURRENT BMI & BODY METRICS</Text>
        {saveSuccess && (
          <View style={styles.savedBadge}>
            <Ionicons name="checkmark-circle" size={13} color={GREEN} />
            <Text style={styles.savedBadgeText}>Saved</Text>
          </View>
        )}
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

          <View style={styles.calculatorIconBtn}>
            <Ionicons name="fitness-outline" size={26} color={GREEN} />
          </View>
        </View>

        {/* DIRECTLY EDITABLE HEIGHT, WEIGHT & AGE INPUT FIELDS */}
        <Text style={styles.editHintText}>Enter your height, weight & age, then tap Save:</Text>
        <View style={styles.metricsRow}>
          {/* Height Input */}
          <View style={styles.metricItem}>
            <Text style={styles.metricItemLabel}>HEIGHT</Text>
            <View style={styles.inlineInputBox}>
              <TextInput
                style={styles.inlineInputField}
                value={heightInput}
                onChangeText={setHeightInput}
                keyboardType="numeric"
                placeholder="175"
                placeholderTextColor="#555555"
                maxLength={4}
                selectTextOnFocus
              />
              <Text style={styles.inlineInputUnit}>cm</Text>
            </View>
          </View>

          <View style={styles.metricDivider} />

          {/* Weight Input */}
          <View style={styles.metricItem}>
            <Text style={styles.metricItemLabel}>WEIGHT</Text>
            <View style={styles.inlineInputBox}>
              <TextInput
                style={styles.inlineInputField}
                value={weightInput}
                onChangeText={setWeightInput}
                keyboardType="numeric"
                placeholder="70"
                placeholderTextColor="#555555"
                maxLength={5}
                selectTextOnFocus
              />
              <Text style={styles.inlineInputUnit}>kg</Text>
            </View>
          </View>

          <View style={styles.metricDivider} />

          {/* Age Input */}
          <View style={styles.metricItem}>
            <Text style={styles.metricItemLabel}>AGE</Text>
            <View style={styles.inlineInputBox}>
              <TextInput
                style={styles.inlineInputField}
                value={ageInput}
                onChangeText={setAgeInput}
                keyboardType="numeric"
                placeholder="22"
                placeholderTextColor="#555555"
                maxLength={3}
                selectTextOnFocus
              />
              <Text style={styles.inlineInputUnit}>yrs</Text>
            </View>
          </View>
        </View>

        {/* Save Button */}
        <TouchableOpacity
          style={[styles.saveMetricsButton, saveSuccess && styles.saveMetricsButtonSuccess]}
          onPress={calculateAndSave}
          activeOpacity={0.8}
        >
          <Ionicons
            name={saveSuccess ? "checkmark-circle" : "save-outline"}
            size={18}
            color="#101210"
          />
          <Text style={styles.saveMetricsButtonText}>
            {saveSuccess ? "Saved & Calculated!" : "Save & Calculate BMI"}
          </Text>
        </TouchableOpacity>

        {/* BMI Range Bar */}
        <View style={styles.rangeBarContainer}>
          <View style={styles.rangeBar}>
            <View style={[styles.rangeSegment, { backgroundColor: '#60A5FA', flex: 18.5 }]} />
            <View style={[styles.rangeSegment, { backgroundColor: GREEN, flex: 6.4 }]} />
            <View style={[styles.rangeSegment, { backgroundColor: '#FBBF24', flex: 5 }]} />
            <View style={[styles.rangeSegment, { backgroundColor: '#F87171', flex: 10 }]} />
          </View>
          <View style={styles.rangeLabels}>
            <Text style={styles.rangeText}>Under (&lt;18.5)</Text>
            <Text style={[styles.rangeText, { color: GREEN }]}>Normal (18.5–24.9)</Text>
            <Text style={styles.rangeText}>Over (25–29.9)</Text>
            <Text style={styles.rangeText}>Obese (≥30)</Text>
          </View>
        </View>
      </View>

      {/* Footer */}
      <View style={styles.footer}>
        <Text style={styles.footerText}>CONSISTENCY BUILDS STRENGTH.</Text>
      </View>

      <View style={{ height: 35 }} />

      {/* User Account Profile Modal (Add / Update / Delete Name & Image) */}
      <Modal
        visible={isProfileModalOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setIsProfileModalOpen(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Account Profile</Text>
              <TouchableOpacity
                onPress={() => setIsProfileModalOpen(false)}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <Ionicons name="close" size={22} color={MUTED} />
              </TouchableOpacity>
            </View>

            <Text style={styles.modalSub}>
              Add, update, or remove your name and account image. Changes are saved to your database.
            </Text>

            {/* Account Image Picker & Delete */}
            <View style={styles.modalAvatarSection}>
              <TouchableOpacity
                onPress={handlePickAvatar}
                activeOpacity={0.8}
                style={styles.modalAvatarContainer}
              >
                {draftAvatar ? (
                  <Image source={{ uri: draftAvatar }} style={styles.modalAvatarImage} />
                ) : (
                  <View style={styles.modalAvatarPlaceholder}>
                    {draftName.trim() ? (
                      <Text style={styles.modalAvatarInitial}>
                        {draftName.trim().charAt(0).toUpperCase()}
                      </Text>
                    ) : (
                      <Ionicons name="person-outline" size={38} color={GREEN} />
                    )}
                  </View>
                )}
              </TouchableOpacity>

              <View style={styles.avatarActionRow}>
                <TouchableOpacity
                  onPress={handlePickAvatar}
                  style={styles.photoActionBtn}
                  activeOpacity={0.8}
                >
                  <Ionicons name="image-outline" size={15} color={GREEN} />
                  <Text style={styles.photoActionText}>
                    {draftAvatar ? 'Change Photo' : 'Add Photo'}
                  </Text>
                </TouchableOpacity>

                {draftAvatar && (
                  <TouchableOpacity
                    onPress={() => setDraftAvatar(null)}
                    style={styles.deleteActionBtn}
                    activeOpacity={0.8}
                  >
                    <Ionicons name="trash-outline" size={15} color="#F87171" />
                    <Text style={styles.deleteActionText}>Delete Photo</Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>

            {/* User Name Input & Delete */}
            <View style={styles.nameInputSection}>
              <View style={styles.nameLabelRow}>
                <Text style={styles.nameInputLabel}>YOUR NAME</Text>
                {draftName.length > 0 && (
                  <TouchableOpacity
                    onPress={() => setDraftName('')}
                    style={styles.clearNameBtn}
                  >
                    <Ionicons name="trash-outline" size={13} color="#F87171" />
                    <Text style={styles.clearNameText}>Delete Name</Text>
                  </TouchableOpacity>
                )}
              </View>

              <TextInput
                style={styles.nameInput}
                value={draftName}
                onChangeText={setDraftName}
                placeholder="Enter your name"
                placeholderTextColor="#5E635B"
                maxLength={32}
              />
            </View>

            {/* Save & Delete All Buttons */}
            <View style={styles.modalActionsRow}>
              {(profileName || profileAvatar || draftName || draftAvatar) && (
                <TouchableOpacity
                  onPress={handleDeleteProfile}
                  disabled={isSavingProfile}
                  style={styles.deleteProfileBtn}
                  activeOpacity={0.8}
                >
                  <Ionicons name="trash-outline" size={16} color="#F87171" />
                  <Text style={styles.deleteProfileBtnText}>Delete All</Text>
                </TouchableOpacity>
              )}

              <TouchableOpacity
                onPress={handleSaveProfile}
                disabled={isSavingProfile}
                style={styles.saveProfileBtn}
                activeOpacity={0.85}
              >
                <Ionicons name="checkmark-circle" size={18} color="#101210" />
                <Text style={styles.saveProfileBtnText}>
                  {isSavingProfile ? 'Saving...' : 'Save Profile'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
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
  profileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  avatarWrapper: {
    position: 'relative',
  },
  avatarImage: {
    width: 56,
    height: 56,
    borderRadius: 28,
    borderWidth: 2,
    borderColor: GREEN,
    backgroundColor: '#1E251B',
  },
  avatarPlaceholder: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#222B1C',
    borderWidth: 1.5,
    borderColor: GREEN,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarInitial: {
    color: GREEN,
    fontSize: 22,
    fontWeight: 'bold',
  },
  avatarEditBadge: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: GREEN,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: BACKGROUND,
  },
  profileTextCol: {
    flex: 1,
  },
  editProfileBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#222A1E',
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#36442D',
  },
  editProfileBtnText: {
    color: GREEN,
    fontSize: 12,
    fontWeight: 'bold',
  },
  welcome: {
    color: GREEN,
    fontSize: 12,
    fontWeight: 'bold',
    letterSpacing: 1.5,
  },
  heading: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: 'bold',
    marginTop: 4,
  },
  subtitle: {
    color: MUTED,
    fontSize: 13,
    marginTop: 12,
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
    marginBottom: 8,
  },
  dayColContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayOfWeekText: {
    textAlign: 'center',
    color: MUTED,
    fontSize: 12,
    fontWeight: '600',
  },
  weeksContainer: {
    width: '100%',
  },
  weekRow: {
    flexDirection: 'row',
    marginVertical: 3,
  },
  dayCell: {
    width: 38,
    height: 46,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: 'transparent',
    backgroundColor: '#161915',
  },
  todayDayCell: {
    borderColor: '#4A5544',
  },
  markedDayCell: {
    backgroundColor: '#1C2915',
    borderColor: '#344E20',
  },
  selectedDayCell: {
    borderColor: GREEN,
    backgroundColor: '#242F1C',
  },
  dayNumberText: {
    color: '#D8D8D8',
    fontSize: 14,
    fontWeight: '500',
  },
  todayDayNumberText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  markedDayNumberText: {
    color: GREEN,
    fontWeight: 'bold',
  },
  selectedDayNumberText: {
    color: '#FFFFFF',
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
  selectedDateHint: {
    color: MUTED,
    fontSize: 11,
    marginTop: 3,
  },
  markButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 10,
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

  /* Complete Days Progress Section */
  completeDaysSection: {
    marginTop: 18,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#282F24',
  },
  completeDaysHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  completeDaysTitleGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  completeDaysTitle: {
    color: '#DDDDDD',
    fontSize: 12,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  completeDaysPercentText: {
    color: GREEN,
    fontSize: 14,
    fontWeight: 'bold',
  },
  progressBarTrack: {
    height: 7,
    backgroundColor: '#141813',
    borderRadius: 4,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#262E22',
    marginBottom: 12,
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: GREEN,
    borderRadius: 4,
  },
  calendarFooterStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    backgroundColor: '#151814',
    paddingVertical: 12,
    borderRadius: 12,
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
    marginBottom: 12,
    marginTop: 10,
  },
  savedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#28361B',
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#394A24',
  },
  savedBadgeText: {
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
    width: 46,
    height: 46,
    borderRadius: 12,
    backgroundColor: '#27311F',
    justifyContent: 'center',
    alignItems: 'center',
  },

  editHintText: {
    color: MUTED,
    fontSize: 11,
    marginTop: 14,
    marginBottom: 6,
  },
  metricsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: '#151814',
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#262D22',
  },
  metricItem: {
    flex: 1,
    alignItems: 'center',
  },
  metricItemLabel: {
    color: MUTED,
    fontSize: 10,
    fontWeight: 'bold',
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  inlineInputBox: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'center',
    backgroundColor: '#22291E',
    borderWidth: 1,
    borderColor: '#333E2B',
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
    minWidth: 70,
  },
  inlineInputField: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
    padding: 0,
    textAlign: 'center',
    minWidth: 36,
  },
  inlineInputUnit: {
    color: GREEN,
    fontSize: 11,
    fontWeight: '600',
    marginLeft: 3,
  },
  metricDivider: {
    width: 1,
    backgroundColor: '#262D22',
    marginHorizontal: 6,
  },
  saveMetricsButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: GREEN,
    paddingVertical: 12,
    borderRadius: 12,
    marginTop: 16,
    shadowColor: GREEN,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 3,
  },
  saveMetricsButtonSuccess: {
    backgroundColor: '#95E328',
  },
  saveMetricsButtonText: {
    color: '#101210',
    fontSize: 14,
    fontWeight: 'bold',
    letterSpacing: 0.5,
  },

  rangeBarContainer: {
    marginTop: 18,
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
    fontSize: 10,
    fontWeight: '500',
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

  /* Profile Modal Styles */
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.78)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalCard: {
    backgroundColor: CARD,
    width: '100%',
    maxWidth: 400,
    borderRadius: 20,
    padding: 22,
    borderWidth: 1,
    borderColor: CARD_BORDER,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  modalTitle: {
    color: '#FFFFFF',
    fontSize: 19,
    fontWeight: 'bold',
  },
  modalSub: {
    color: MUTED,
    fontSize: 12,
    lineHeight: 18,
    marginBottom: 18,
  },
  modalAvatarSection: {
    alignItems: 'center',
    marginBottom: 20,
  },
  modalAvatarContainer: {
    marginBottom: 14,
  },
  modalAvatarImage: {
    width: 96,
    height: 96,
    borderRadius: 48,
    borderWidth: 2.5,
    borderColor: GREEN,
    backgroundColor: '#1E251B',
  },
  modalAvatarPlaceholder: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: '#151914',
    borderWidth: 2,
    borderColor: '#36442D',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalAvatarInitial: {
    color: GREEN,
    fontSize: 36,
    fontWeight: 'bold',
  },
  avatarActionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  photoActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#232C1E',
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#38482B',
  },
  photoActionText: {
    color: GREEN,
    fontSize: 12,
    fontWeight: 'bold',
  },
  deleteActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#2B1B1B',
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#4E2929',
  },
  deleteActionText: {
    color: '#F87171',
    fontSize: 12,
    fontWeight: 'bold',
  },
  nameInputSection: {
    marginBottom: 20,
  },
  nameLabelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  nameInputLabel: {
    color: MUTED,
    fontSize: 11,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  clearNameBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  clearNameText: {
    color: '#F87171',
    fontSize: 11,
    fontWeight: '600',
  },
  nameInput: {
    backgroundColor: '#141713',
    borderWidth: 1,
    borderColor: '#30382C',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 11,
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '600',
  },
  modalActionsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  deleteProfileBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 12,
    backgroundColor: '#291919',
    borderWidth: 1,
    borderColor: '#4C2828',
  },
  deleteProfileBtnText: {
    color: '#F87171',
    fontSize: 13,
    fontWeight: 'bold',
  },
  saveProfileBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: GREEN,
  },
  saveProfileBtnText: {
    color: '#101210',
    fontSize: 14,
    fontWeight: 'bold',
  },
});
