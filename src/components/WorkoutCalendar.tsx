import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { COLORS } from '../theme/colors';

type Props = {
  selectedDate: string;
  recordedDates: string[];
  onSelectDate: (date: string) => void;
};

const WEEKDAYS: Record<string, string[]> = {
  ko: ['일', '월', '화', '수', '목', '금', '토'],
  en: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
  ja: ['日', '月', '火', '水', '木', '金', '土'],
};

function formatDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
}

function parseDate(value: string): Date {
  const [year, month, day] = value.split('-').map(Number);
  return new Date(year, month - 1, day);
}

function startOfWeek(date: Date): Date {
  const result = new Date(date);
  result.setDate(result.getDate() - result.getDay());
  return result;
}

function formatMonth(date: Date, language: string): string {
  const year = date.getFullYear();
  const month = date.getMonth() + 1;

  if (language === 'en') {
    const monthName = new Intl.DateTimeFormat('en-US', {
      month: 'long',
    }).format(date);

    return `${monthName} ${year}`;
  }

  if (language === 'ja') {
    return `${year}年 ${month}月`;
  }

  return `${year}년 ${month}월`;
}

export default function WorkoutCalendar({
  selectedDate,
  recordedDates,
  onSelectDate,
}: Props) {
  const { t, i18n } = useTranslation();

  const language = i18n.resolvedLanguage ?? 'ko';

  const weekdays = WEEKDAYS[language] ?? WEEKDAYS.ko;

  const [expanded, setExpanded] = useState(false);
  const [visibleDate, setVisibleDate] = useState(selectedDate);

  useEffect(() => {
    setVisibleDate(selectedDate);
  }, [selectedDate]);

  const anchor = parseDate(visibleDate);

  const year = anchor.getFullYear();
  const month = anchor.getMonth();

  const today = formatDate(new Date());
  const recordedSet = new Set(recordedDates);

  const weekStart = startOfWeek(anchor);

  const weekDates = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(weekStart);
    date.setDate(weekStart.getDate() + index);
    return date;
  });

  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const monthCells: (Date | null)[] = [
    ...Array.from({ length: firstDay }, () => null),
    ...Array.from(
      { length: daysInMonth },
      (_, index) => new Date(year, month, index + 1),
    ),
  ];

  while (monthCells.length % 7 !== 0) {
    monthCells.push(null);
  }

  const changePeriod = (amount: number) => {
    const next = parseDate(visibleDate);

    if (expanded) {
      next.setDate(1);
      next.setMonth(next.getMonth() + amount);
    } else {
      next.setDate(next.getDate() + amount * 7);
    }

    setVisibleDate(formatDate(next));
  };

  const selectDate = (date: Date) => {
    const value = formatDate(date);

    setVisibleDate(value);
    onSelectDate(value);
  };

  const renderDate = (date: Date | null, index: number) => {
    if (!date) {
      return <View key={`empty-${index}`} style={styles.cell} />;
    }

    const value = formatDate(date);

    const selected = value === selectedDate;
    const isToday = value === today;
    const hasRecord = recordedSet.has(value);

    return (
      <TouchableOpacity
        key={value}
        style={styles.cell}
        onPress={() => selectDate(date)}
        accessibilityRole="button"
        accessibilityLabel={value}
        accessibilityState={{ selected }}
      >
        <View
          style={[
            styles.dayCircle,
            isToday && styles.todayCircle,
            selected && styles.selectedCircle,
          ]}
        >
          <Text style={[styles.dayText, selected && styles.selectedText]}>
            {date.getDate()}
          </Text>
        </View>

        {hasRecord && <View style={styles.recordDot} />}
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>{t('workout.calendar')}</Text>

        <TouchableOpacity onPress={() => setExpanded(current => !current)}>
          <Text style={styles.expandText}>
            {expanded
              ? `${t('common.collapse')} ∧`
              : `${t('common.viewAll')} ›`}
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.navigation}>
        <TouchableOpacity
          style={styles.arrowButton}
          onPress={() => changePeriod(-1)}
        >
          <Text style={styles.arrow}>‹</Text>
        </TouchableOpacity>

        <Text style={styles.periodText}>{formatMonth(anchor, language)}</Text>

        <TouchableOpacity
          style={styles.arrowButton}
          onPress={() => changePeriod(1)}
        >
          <Text style={styles.arrow}>›</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.grid}>
        {weekdays.map((day, index) => (
          <View key={`${language}-${index}`} style={styles.cell}>
            <Text style={styles.weekday}>{day}</Text>
          </View>
        ))}

        {(expanded ? monthCells : weekDates).map(renderDate)}
      </View>

      <View style={styles.legend}>
        <View style={styles.legendDot} />

        <Text style={styles.legendText}>{t('workout.recordedDate')}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginTop: 20,
    marginBottom: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  title: {
    fontSize: 17,
    fontWeight: '700',
    color: COLORS.navy,
  },
  expandText: {
    color: COLORS.navy,
    fontSize: 13,
    fontWeight: '600',
  },
  navigation: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  arrowButton: {
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  arrow: {
    color: COLORS.navy,
    fontSize: 26,
  },
  periodText: {
    color: COLORS.navy,
    fontSize: 15,
    fontWeight: '700',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  cell: {
    width: '14.2857%',
    height: 52,
    alignItems: 'center',
    justifyContent: 'center',
  },
  weekday: {
    color: COLORS.gray,
    fontSize: 12,
  },
  dayCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    justifyContent: 'center',
    alignItems: 'center',
  },
  todayCircle: {
    borderWidth: 1,
    borderColor: COLORS.navy,
  },
  selectedCircle: {
    backgroundColor: COLORS.navy,
  },
  dayText: {
    color: COLORS.navy,
    fontSize: 14,
  },
  selectedText: {
    color: COLORS.white,
    fontWeight: '700',
  },
  recordDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: '#80B63E',
    position: 'absolute',
    bottom: 1,
  },
  legend: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: 10,
  },
  legendDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#80B63E',
  },
  legendText: {
    fontSize: 11,
    color: COLORS.gray,
  },
});
