import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Keyboard,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useTranslation } from 'react-i18next';

import { COLORS } from '../theme/colors';
import type { Exercise, WorkoutRecord, WorkoutSet } from '../types/workout';
import {
  getWorkoutRecords,
  saveWorkoutRecords,
} from '../storage/workoutStorage';

import WorkoutCalendar from '../components/WorkoutCalendar';
import WorkoutComparison from '../components/WorkoutComparison';

let nextId = 0;

const createId = () => `${Date.now()}-${++nextId}`;

const createSet = (): WorkoutSet => ({
  id: createId(),
  weight: '',
  reps: '',
});

function formatDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
}

export default function WorkoutScreen() {
  const { t, i18n } = useTranslation();

  const [exerciseName, setExerciseName] = useState('');
  const [selectedDate, setSelectedDate] = useState(() =>
    formatDate(new Date()),
  );

  const [records, setRecords] = useState<WorkoutRecord[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [saveError, setSaveError] = useState(false);

  const saveQueue = useRef<Promise<void>>(Promise.resolve());
  const scrollRef = useRef<ScrollView>(null);

  const handleSelectDate = (date: string) => {
    setSelectedDate(date);
    Keyboard.dismiss();
    scrollRef.current?.scrollTo({ y: 0, animated: true });
  };

  useEffect(() => {
    let active = true;

    const loadRecords = async () => {
      try {
        const saved = await getWorkoutRecords();

        if (active) {
          setRecords(saved);
          setLoaded(true);
        }
      } catch {
        if (active) {
          Alert.alert(i18n.t('common.error'), i18n.t('workout.loadError'));
        }
      }
    };

    loadRecords();

    return () => {
      active = false;
    };
  }, [i18n]);

  useEffect(() => {
    if (!loaded) {
      return;
    }

    const snapshot = records;

    saveQueue.current = saveQueue.current
      .catch(() => {})
      .then(async () => {
        await saveWorkoutRecords(snapshot);
        setSaveError(false);
      })
      .catch(() => {
        setSaveError(true);
      });
  }, [records, loaded]);

  const exercises =
    records.find(record => record.date === selectedDate)?.exercises ?? [];

  const recordedDates = records
    .filter(record => record.exercises.length > 0)
    .map(record => record.date);

  const savedExerciseNames = Array.from(
    new Set(
      records.flatMap(record =>
        record.exercises.map(exercise => exercise.name.trim()),
      ),
    ),
  )
    .filter(Boolean)
    .sort((a, b) => a.localeCompare(i18n.resolvedLanguage ?? 'ko'));

  const setExercises = (updater: (current: Exercise[]) => Exercise[]) => {
    setRecords(current => {
      const existing = current.find(record => record.date === selectedDate);

      const updatedExercises = updater(existing?.exercises ?? []);

      if (existing) {
        return current.map(record =>
          record.date === selectedDate
            ? { ...record, exercises: updatedExercises }
            : record,
        );
      }

      return [
        ...current,
        {
          date: selectedDate,
          exercises: updatedExercises,
        },
      ];
    });
  };

  const addSavedExercise = (name: string) => {
    const alreadyAdded = exercises.some(
      exercise =>
        exercise.name.trim().toLowerCase() === name.trim().toLowerCase(),
    );

    if (alreadyAdded) {
      Alert.alert(t('common.notice'), t('workout.alreadyAdded'));
      return;
    }

    setExercises(current => [
      ...current,
      {
        id: createId(),
        name,
        sets: [createSet()],
      },
    ]);
  };

  const getPreviousExercise = (name: string) => {
    const normalizedName = name.trim().toLowerCase();

    const previousRecord = [...records]
      .filter(record => record.date < selectedDate)
      .sort((a, b) => b.date.localeCompare(a.date))
      .find(record =>
        record.exercises.some(
          exercise => exercise.name.trim().toLowerCase() === normalizedName,
        ),
      );

    if (!previousRecord) {
      return null;
    }

    const previousExercise = previousRecord.exercises.find(
      exercise => exercise.name.trim().toLowerCase() === normalizedName,
    );

    if (!previousExercise) {
      return null;
    }

    return {
      date: previousRecord.date,
      exercise: previousExercise,
    };
  };

  const addExercise = () => {
    const name = exerciseName.trim();

    if (!name) {
      Alert.alert(t('workout.exerciseNameRequired'));
      return;
    }

    setExercises(current => [
      ...current,
      {
        id: createId(),
        name,
        sets: [createSet()],
      },
    ]);

    setExerciseName('');
    Keyboard.dismiss();
  };

  const addSet = (exerciseId: string) => {
    setExercises(current =>
      current.map(exercise =>
        exercise.id === exerciseId
          ? {
              ...exercise,
              sets: [...exercise.sets, createSet()],
            }
          : exercise,
      ),
    );
  };

  const updateSet = (
    exerciseId: string,
    setId: string,
    field: 'weight' | 'reps',
    value: string,
  ) => {
    const cleaned =
      field === 'weight'
        ? value.replace(/[^0-9.]/g, '')
        : value.replace(/[^0-9]/g, '');

    setExercises(current =>
      current.map(exercise =>
        exercise.id === exerciseId
          ? {
              ...exercise,
              sets: exercise.sets.map(set =>
                set.id === setId ? { ...set, [field]: cleaned } : set,
              ),
            }
          : exercise,
      ),
    );
  };

  const removeSet = (exerciseId: string, setId: string) => {
    setExercises(current =>
      current.map(exercise =>
        exercise.id === exerciseId
          ? {
              ...exercise,
              sets: exercise.sets.filter(set => set.id !== setId),
            }
          : exercise,
      ),
    );
  };

  const removeExercise = (exerciseId: string) => {
    setExercises(current =>
      current.filter(exercise => exercise.id !== exerciseId),
    );
  };

  if (!loaded) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator color={COLORS.navy} />
        <Text>{t('workout.loading')}</Text>
      </View>
    );
  }

  return (
    <ScrollView
      ref={scrollRef}
      style={styles.container}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={styles.title}>{t('workout.title')}</Text>

      <Text style={styles.subtitle}>
        {selectedDate} · {t('workout.subtitle')}
      </Text>

      {saveError && (
        <Text style={styles.errorText}>{t('workout.saveError')}</Text>
      )}

      <View style={styles.addCard}>
        <Text style={styles.sectionTitle}>{t('workout.addExercise')}</Text>

        {savedExerciseNames.length > 0 && (
          <View style={styles.savedExerciseSection}>
            <Text style={styles.savedExerciseTitle}>
              {t('workout.savedExercises')}
            </Text>

            <View style={styles.savedExerciseList}>
              {savedExerciseNames.map(name => (
                <TouchableOpacity
                  key={name}
                  style={styles.savedExerciseButton}
                  onPress={() => addSavedExercise(name)}
                >
                  <Text style={styles.savedExerciseText}>+ {name}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}

        <View style={styles.addRow}>
          <TextInput
            style={styles.exerciseInput}
            placeholder={t('workout.exercisePlaceholder')}
            placeholderTextColor={COLORS.gray}
            value={exerciseName}
            onChangeText={setExerciseName}
            returnKeyType="done"
            onSubmitEditing={addExercise}
          />

          <TouchableOpacity style={styles.addButton} onPress={addExercise}>
            <Text style={styles.addButtonText}>{t('common.add')}</Text>
          </TouchableOpacity>
        </View>
      </View>

      {exercises.length === 0 ? (
        <View style={styles.emptyCard}>
          <Text style={styles.emptyText}>{t('workout.emptyExercises')}</Text>
        </View>
      ) : (
        exercises.map(exercise => (
          <View key={exercise.id} style={styles.exerciseCard}>
            <View style={styles.exerciseHeader}>
              <Text style={styles.exerciseTitle}>{exercise.name}</Text>

              <TouchableOpacity onPress={() => removeExercise(exercise.id)}>
                <Text style={styles.deleteText}>{t('common.delete')}</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.setHeader}>
              <Text style={styles.setNumber}>{t('workout.sets')}</Text>

              <Text style={styles.setValue}>{t('workout.weight')}</Text>

              <Text style={styles.setValue}>{t('workout.reps')}</Text>

              <Text style={styles.deleteColumn} />
            </View>

            {exercise.sets.map((set, index) => (
              <View key={set.id} style={styles.setRow}>
                <Text style={styles.setNumber}>{index + 1}</Text>

                <TextInput
                  style={styles.setInput}
                  keyboardType="decimal-pad"
                  placeholder="0"
                  placeholderTextColor={COLORS.gray}
                  value={set.weight}
                  onChangeText={value =>
                    updateSet(exercise.id, set.id, 'weight', value)
                  }
                />

                <TextInput
                  style={styles.setInput}
                  keyboardType="number-pad"
                  placeholder="0"
                  placeholderTextColor={COLORS.gray}
                  value={set.reps}
                  onChangeText={value =>
                    updateSet(exercise.id, set.id, 'reps', value)
                  }
                />

                <TouchableOpacity
                  style={styles.deleteColumn}
                  onPress={() => removeSet(exercise.id, set.id)}
                >
                  <Text style={styles.deleteText}>×</Text>
                </TouchableOpacity>
              </View>
            ))}

            <TouchableOpacity
              style={styles.addSetButton}
              onPress={() => addSet(exercise.id)}
            >
              <Text style={styles.addSetText}>+ {t('workout.addSet')}</Text>
            </TouchableOpacity>

            {(() => {
              const previous = getPreviousExercise(exercise.name);

              if (!previous) {
                return (
                  <Text style={styles.noPreviousText}>
                    {t('workout.noPrevious')}
                  </Text>
                );
              }

              return (
                <WorkoutComparison
                  currentExercise={exercise}
                  previousExercise={previous.exercise}
                  previousDate={previous.date}
                />
              );
            })()}
          </View>
        ))
      )}

      <WorkoutCalendar
        selectedDate={selectedDate}
        recordedDates={recordedDates}
        onSelectDate={handleSelectDate}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 40,
  },
  title: {
    fontSize: 26,
    fontWeight: '800',
    color: COLORS.navy,
  },
  subtitle: {
    fontSize: 14,
    color: COLORS.gray,
    marginTop: 8,
    marginBottom: 24,
  },
  addCard: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  savedExerciseSection: {
    marginBottom: 16,
  },
  savedExerciseTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.gray,
    marginBottom: 10,
  },
  savedExerciseList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  savedExerciseButton: {
    backgroundColor: COLORS.background,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  savedExerciseText: {
    color: COLORS.navy,
    fontSize: 13,
    fontWeight: '600',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.navy,
    marginBottom: 12,
  },
  addRow: {
    flexDirection: 'row',
    gap: 10,
  },
  exerciseInput: {
    flex: 1,
    minWidth: 0,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: COLORS.navy,
    fontSize: 15,
  },
  addButton: {
    backgroundColor: COLORS.navy,
    borderRadius: 10,
    paddingHorizontal: 18,
    justifyContent: 'center',
  },
  addButtonText: {
    color: COLORS.lime,
    fontWeight: '700',
  },
  emptyCard: {
    marginTop: 20,
    padding: 30,
    backgroundColor: COLORS.white,
    borderRadius: 16,
    alignItems: 'center',
  },
  emptyText: {
    color: COLORS.gray,
  },
  exerciseCard: {
    marginTop: 20,
    padding: 16,
    backgroundColor: COLORS.white,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  exerciseHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  exerciseTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.navy,
  },
  deleteText: {
    color: '#D45A5A',
    fontSize: 16,
  },
  setHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  setRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  setNumber: {
    width: 42,
    textAlign: 'center',
    color: COLORS.navy,
  },
  setValue: {
    flex: 1,
    textAlign: 'center',
    color: COLORS.gray,
    fontSize: 12,
  },
  setInput: {
    flex: 1,
    minWidth: 0,
    marginHorizontal: 5,
    paddingVertical: 10,
    borderRadius: 8,
    backgroundColor: COLORS.background,
    textAlign: 'center',
    color: COLORS.navy,
    fontSize: 15,
  },
  deleteColumn: {
    width: 30,
    alignItems: 'center',
    textAlign: 'center',
  },
  addSetButton: {
    paddingVertical: 12,
    alignItems: 'center',
    borderRadius: 10,
    backgroundColor: COLORS.background,
    marginTop: 8,
  },
  addSetText: {
    color: COLORS.navy,
    fontWeight: '700',
  },
  noPreviousText: {
    color: COLORS.gray,
    marginTop: 12,
  },
  loading: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
  },
  errorText: {
    color: '#D45A5A',
    marginBottom: 12,
  },
});
