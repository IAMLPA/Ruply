import React, { useState } from 'react';
import { Alert, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { COLORS } from '../theme/colors';
import { changeAppLanguage, type AppLanguage } from '../i18n';

const LANGUAGES: { code: AppLanguage; label: string }[] = [
  { code: 'ko', label: '한국어' },
  { code: 'en', label: 'English' },
  { code: 'ja', label: '日本語' },
];

export default function LanguageSelector() {
  const { i18n, t } = useTranslation();
  const [saving, setSaving] = useState(false);

  const selectLanguage = async (language: AppLanguage) => {
    if (saving || i18n.language === language) {
      return;
    }

    setSaving(true);

    try {
      await changeAppLanguage(language);
    } catch {
      Alert.alert(t('common.error'), t('settings.languageSaveError'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{t('settings.language')}</Text>

      {LANGUAGES.map(item => {
        const selected = i18n.resolvedLanguage === item.code;

        return (
          <TouchableOpacity
            key={item.code}
            disabled={saving}
            style={[styles.option, selected && styles.selectedOption]}
            onPress={() => selectLanguage(item.code)}
          >
            <Text style={styles.optionText}>{item.label}</Text>

            {selected && <Text style={styles.check}>✓</Text>}
          </TouchableOpacity>
        );
      })}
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
  },
  title: {
    fontSize: 17,
    fontWeight: '700',
    color: COLORS.navy,
    marginBottom: 12,
  },
  option: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 12,
    borderRadius: 10,
    marginBottom: 6,
    backgroundColor: COLORS.background,
  },
  selectedOption: {
    borderWidth: 1,
    borderColor: COLORS.navy,
  },
  optionText: {
    fontSize: 15,
    color: COLORS.navy,
  },
  check: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.navy,
  },
});
