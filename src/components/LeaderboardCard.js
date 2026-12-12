// src/components/LeaderboardCard.js
import React from 'react';
import { View, Text, StyleSheet, Image } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { getAvatarSource } from '../constants/avatar';
import { getLeaderboard } from '../api/badgeService';

export default function LeaderboardCard({ kids = [] }) {
  const { colors, isDark } = useTheme();
  const sortedKids = getLeaderboard(kids);

  if (sortedKids.length === 0) return null;

  const medalColors = ['#f59e0b', '#94a3b8', '#b45309'];

  return (
    <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.cardBorder }]}>
      <View style={styles.header}>
        <MaterialCommunityIcons name="trophy-award" size={24} color="#f59e0b" />
        <Text style={[styles.title, { color: colors.textPrimary }]}>Kardeşler Liderlik Sıralaması</Text>
      </View>

      <View style={styles.list}>
        {sortedKids.map((kid, index) => {
          const isTopThree = index < 3;
          const score = Number(kid.totalLifetimeScore) || 0;
          const badgeCount = Array.isArray(kid.unlockedBadges) ? kid.unlockedBadges.length : 0;

          return (
            <View
              key={kid.id}
              style={[
                styles.item,
                {
                  backgroundColor: index === 0 ? (isDark ? '#26231a' : '#fffbeb') : (isDark ? '#1a1a24' : '#f8fafc'),
                  borderColor: index === 0 ? '#fde047' : colors.cardBorder,
                },
              ]}
            >
              <View style={styles.rankBox}>
                {isTopThree ? (
                  <MaterialCommunityIcons name="medal" size={22} color={medalColors[index]} />
                ) : (
                  <Text style={[styles.rankText, { color: colors.textSecondary }]}>#{index + 1}</Text>
                )}
              </View>

              <Image source={getAvatarSource(kid.avatar)} style={styles.avatar} resizeMode="contain" />

              <View style={styles.info}>
                <Text style={[styles.name, { color: colors.textPrimary }]}>{kid.name}</Text>
                <Text style={[styles.badgeText, { color: colors.textSecondary }]}>
                  {badgeCount} Rozet Kazanıldı
                </Text>
              </View>

              <View style={styles.scoreBadge}>
                <Text style={styles.scoreText}>{score} P</Text>
              </View>
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 20,
    padding: 16,
    marginVertical: 12,
    borderWidth: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 14,
  },
  title: {
    fontSize: 16,
    fontWeight: '800',
  },
  list: {
    gap: 8,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    borderRadius: 14,
    borderWidth: 1,
  },
  rankBox: {
    width: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rankText: {
    fontSize: 14,
    fontWeight: '800',
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    marginHorizontal: 8,
  },
  info: {
    flex: 1,
  },
  name: {
    fontSize: 14,
    fontWeight: '700',
  },
  badgeText: {
    fontSize: 11,
    marginTop: 2,
  },
  scoreBadge: {
    backgroundColor: '#4648d4',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 12,
  },
  scoreText: {
    color: '#fff',
    fontWeight: '800',
    fontSize: 13,
  },
});