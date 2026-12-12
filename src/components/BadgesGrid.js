// src/components/BadgesGrid.js
import React from 'react';
import { View, Text, StyleSheet, Image } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { BADGES_CATALOG, BADGE_IMAGES } from '../constants/badges';

export default function BadgesGrid({ unlockedBadges = [] }) {
  const { colors, isDark } = useTheme();

  return (
    <View style={[styles.container, { backgroundColor: colors.surface, borderColor: colors.cardBorder }]}>
      <View style={styles.header}>
        <MaterialCommunityIcons name="shield-star" size={24} color={colors.primary} />
        <Text style={[styles.headerTitle, { color: colors.textPrimary }]}>Kazanılabilir Rozetler</Text>
      </View>

      <View style={styles.grid}>
        {Object.values(BADGES_CATALOG).map((badge) => {
          const isUnlocked = unlockedBadges.includes(badge.id);

          return (
            <View
              key={badge.id}
              style={[
                styles.badgeCard,
                {
                  backgroundColor: isDark ? '#1a1a24' : '#f8fafc',
                  borderColor: isUnlocked ? colors.primary : colors.cardBorder,
                  opacity: isUnlocked ? 1 : 0.45,
                },
              ]}
            >
              <Image source={BADGE_IMAGES[badge.id]} style={styles.badgeImg} resizeMode="contain" />
              <Text style={[styles.badgeTitle, { color: colors.textPrimary }]} numberOfLines={1}>
                {badge.title}
              </Text>
              <Text style={[styles.badgeDesc, { color: colors.textSecondary }]} numberOfLines={2}>
                {badge.description}
              </Text>

              {isUnlocked ? (
                <View style={styles.statusSuccess}>
                  <MaterialCommunityIcons name="check-circle" size={14} color="#16a34a" />
                  <Text style={styles.statusTextSuccess}>Kazanıldı</Text>
                </View>
              ) : (
                <View style={styles.statusLocked}>
                  <MaterialCommunityIcons name="lock" size={14} color={colors.textSecondary} />
                  <Text style={[styles.statusTextLocked, { color: colors.textSecondary }]}>Kilitli</Text>
                </View>
              )}
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 20,
    padding: 16,
    marginVertical: 12,
    borderWidth: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 16,
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '800',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    justifyContent: 'space-between',
  },
  badgeCard: {
    width: '48%',
    padding: 12,
    borderRadius: 16,
    alignItems: 'center',
    borderWidth: 1,
  },
  badgeImg: {
    width: 64,
    height: 64,
    marginBottom: 8,
  },
  badgeTitle: {
    fontSize: 13,
    fontWeight: '800',
    textAlign: 'center',
  },
  badgeDesc: {
    fontSize: 10,
    textAlign: 'center',
    marginVertical: 4,
    height: 28,
  },
  statusSuccess: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 4,
  },
  statusTextSuccess: {
    fontSize: 11,
    color: '#16a34a',
    fontWeight: '800',
  },
  statusLocked: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 4,
  },
  statusTextLocked: {
    fontSize: 11,
    fontWeight: '600',
  },
});