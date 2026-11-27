import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { COLORS } from '../theme/colors';
import type { Exercise } from '../types/workout';

type Props = {
  currentExercise: Exercise;
  previousExercise: Exercise;
  previousDate: string;
};

function calculateStats(exercise: Exercise) {
  let maxWeight = 0;
  let totalVolume = 0;

  exercise.sets.forEach(set => {
    const weight = Number(set.weight);
    const reps = Number(set.reps);

    if (
      !Number.isFinite(weight) ||
      !Number.isFinite(reps) ||
      weight < 0 ||
      reps < 0
    ) {
      return;
    }

    if (reps > 0) {
      maxWeight = Math.max(maxWeight, weight);
      totalVolume += weight * reps;
    }
  });

  return { maxWeight, totalVolume };
}

function formatNumber(value: number, language: string): string {
  const locale =
    language === 'ko' ? 'ko-KR' : language === 'ja' ? 'ja-JP' : 'en-US';

  return value.toLocaleString(locale);
}

function formatChange(value: number, unit: string, language: string): string {
  const formatted = formatNumber(value, language);

  if (value > 0) {
    return `+${formatted}${unit}`;
  }

  return `${formatted}${unit}`;
}

export default function WorkoutComparison({
  currentExercise,
  previousExercise,
  previousDate,
}: Props) {
  const { t, i18n } = useTranslation();

  const language = i18n.resolvedLanguage ?? 'ko';

  const current = calculateStats(currentExercise);
  const previous = calculateStats(previousExercise);

  const weightChange = current.maxWeight - previous.maxWeight;

  const volumeChange = current.totalVolume - previous.totalVolume;

  const weightUnit = 'kg';

  return (
    <View style={styles.container}>
      <Text style={styles.title}>
        {t('workout.previousComparison')} · {previousDate}
      </Text>

      <View style={styles.row}>
        <Text style={styles.label}>{t('workout.maxWeight')}</Text>

        <Text style={styles.value}>
          {formatNumber(previous.maxWeight, language)}
          {' → '}
          {formatNumber(current.maxWeight, language)}
          {weightUnit}
        </Text>

        <Text style={[styles.change, weightChange > 0 && styles.positive]}>
          {formatChange(weightChange, weightUnit, language)}
        </Text>
      </View>

      <View style={styles.row}>
        <Text style={styles.label}>{t('workout.totalVolume')}</Text>

        <Text style={styles.value}>
          {formatNumber(previous.totalVolume, language)}
          {' → '}
          {formatNumber(current.totalVolume, language)}
          {weightUnit}
        </Text>

        <Text style={[styles.change, volumeChange > 0 && styles.positive]}>
          {formatChange(volumeChange, weightUnit, language)}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: 16,
    padding: 14,
    backgroundColor: COLORS.background,
    borderRadius: 12,
  },
  title: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.navy,
    marginBottom: 12,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  label: {
    fontSize: 12,
    color: COLORS.gray,
  },
  value: {
    fontSize: 12,
    color: COLORS.navy,
  },
  change: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.gray,
  },
  positive: {
    color: '#4C9A4C',
  },
});
