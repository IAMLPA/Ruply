import React, { useEffect, useState } from 'react';
import {
  SafeAreaView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useTranslation } from 'react-i18next';

import ProfileScreen from './src/screens/ProfileScreen';
import WorkoutScreen from './src/screens/WorkoutScreen';
import { COLORS } from './src/theme/colors';
import { restoreLanguage } from './src/i18n';

type Tab = 'workout' | 'routines' | 'reviews' | 'my';

const TABS: { id: Tab; icon: string; translationKey: string }[] = [
  { id: 'workout', icon: '▤', translationKey: 'tabs.workout' },
  { id: 'routines', icon: '▦', translationKey: 'tabs.routines' },
  { id: 'reviews', icon: '☆', translationKey: 'tabs.reviews' },
  { id: 'my', icon: '◉', translationKey: 'tabs.profile' },
];

const CONTENT: Record<
  'routines' | 'reviews',
  {
    titleKey: string;
    descriptionKey: string;
    cardTitleKey: string;
    actionKey: string;
  }
> = {
  routines: {
    titleKey: 'routines.title',
    descriptionKey: 'routines.description',
    cardTitleKey: 'routines.publicRoutines',
    actionKey: 'routines.createRoutine',
  },
  reviews: {
    titleKey: 'reviews.title',
    descriptionKey: 'reviews.description',
    cardTitleKey: 'reviews.videos',
    actionKey: 'reviews.addVideo',
  },
};

function App() {
  const { t } = useTranslation();

  const [activeTab, setActiveTab] = useState<Tab>('workout');
  const [languageReady, setLanguageReady] = useState(false);

  useEffect(() => {
    let active = true;

    restoreLanguage().finally(() => {
      if (active) {
        setLanguageReady(true);
      }
    });

    return () => {
      active = false;
    };
  }, []);

  if (!languageReady) {
    return null;
  }

  const renderContent = () => {
    if (activeTab === 'workout') {
      return <WorkoutScreen />;
    }

    if (activeTab === 'my') {
      return <ProfileScreen />;
    }

    const current = CONTENT[activeTab];

    return (
      <View style={styles.content}>
        <Text style={styles.title}>{t(current.titleKey)}</Text>

        <Text style={styles.description}>{t(current.descriptionKey)}</Text>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>{t(current.cardTitleKey)}</Text>

          <Text style={styles.emptyText}>{t('common.emptyContent')}</Text>
        </View>

        <TouchableOpacity style={styles.actionButton}>
          <Text style={styles.actionText}>+ {t(current.actionKey)}</Text>
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.background} />

      <View style={styles.header}>
        <Text style={styles.logo}>RUPLY</Text>
        <Text style={styles.slogan}>Build your routine.</Text>
      </View>

      {renderContent()}

      <View style={styles.tabBar}>
        {TABS.map(tab => {
          const selected = activeTab === tab.id;

          return (
            <TouchableOpacity
              key={tab.id}
              style={styles.tab}
              activeOpacity={0.8}
              onPress={() => setActiveTab(tab.id)}
            >
              <Text
                style={[styles.tabIcon, selected && styles.selectedTabText]}
              >
                {tab.icon}
              </Text>

              <Text
                style={[styles.tabLabel, selected && styles.selectedTabText]}
              >
                {t(tab.translationKey)}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    paddingHorizontal: 24,
    paddingTop: 20,
    paddingBottom: 18,
  },
  logo: {
    fontSize: 30,
    fontWeight: '900',
    letterSpacing: 1.5,
    color: COLORS.navy,
  },
  slogan: {
    fontSize: 12,
    color: COLORS.gray,
    marginTop: 3,
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 28,
  },
  title: {
    fontSize: 26,
    fontWeight: '800',
    color: COLORS.navy,
  },
  description: {
    fontSize: 14,
    lineHeight: 22,
    color: COLORS.gray,
    marginTop: 10,
  },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: 18,
    padding: 20,
    marginTop: 28,
    borderWidth: 1,
    borderColor: COLORS.border,
    minHeight: 150,
  },
  cardTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: COLORS.navy,
  },
  emptyText: {
    color: COLORS.gray,
    fontSize: 14,
    marginTop: 25,
    textAlign: 'center',
  },
  actionButton: {
    backgroundColor: COLORS.navy,
    borderRadius: 14,
    paddingVertical: 17,
    alignItems: 'center',
    marginTop: 20,
  },
  actionText: {
    color: COLORS.lime,
    fontSize: 15,
    fontWeight: '700',
  },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: COLORS.white,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingTop: 12,
    paddingBottom: 10,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabIcon: {
    fontSize: 23,
    color: COLORS.gray,
    marginBottom: 5,
  },
  tabLabel: {
    fontSize: 10,
    color: COLORS.gray,
    fontWeight: '500',
  },
  selectedTabText: {
    color: COLORS.navy,
    fontWeight: '800',
  },
});

export default App;
