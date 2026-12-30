import React, { useEffect, useRef } from 'react';
import {
  Animated,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { TrazzoPalette } from '../theme/colors';
import { Habit, HabitLevel } from '../types/trazzo';
import { HabitIcon } from './HabitIcon';

interface ElasticHabitCardProps {
  habit: Habit;
  level: HabitLevel;
  palette: TrazzoPalette;
  onChangeLevel: (nextLevel: HabitLevel) => void;
}

export function ElasticHabitCard({
  habit,
  level,
  palette,
  onChangeLevel,
}: ElasticHabitCardProps) {
  const progressAnim = useRef(new Animated.Value(level)).current;

  useEffect(() => {
    Animated.spring(progressAnim, {
      toValue: level,
      damping: 18,
      stiffness: 180,
      mass: 0.7,
      useNativeDriver: false,
    }).start();
  }, [level, progressAnim]);

  const handleCycle = () => {
    const next: HabitLevel = level === 0 ? 1 : level === 1 ? 2 : 0;
    onChangeLevel(next);
  };

  const handleSelectPill = (target: 1 | 2) => {
    onChangeLevel(level === target ? 0 : target);
  };

  const strokeWidthPercent = progressAnim.interpolate({
    inputRange: [0, 1, 2],
    outputRange: ['0%', '52%', '100%'],
  });

  const strokeHeight = progressAnim.interpolate({
    inputRange: [0, 1, 2],
    outputRange: [2, 3.5, 7],
  });

  const isBase = level === 1;
  const isMeta = level === 2;

  const iconTint = isMeta
    ? palette.meta
    : isBase
      ? palette.base
      : palette.inkSecondary;

  const iconBg = isMeta
    ? palette.metaSoft
    : isBase
      ? palette.baseSoft
      : palette.surfaceSubtle;

  const cardBorder = isMeta
    ? palette.meta
    : isBase
      ? palette.baseBorder
      : palette.border;

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: palette.surface,
          borderColor: cardBorder,
        },
      ]}
    >
      {/* Cabecera táctil: tocar cicla Pendiente -> Base -> Meta */}
      <Pressable
        onPress={handleCycle}
        style={({ pressed }) => [
          styles.headerRow,
          pressed && { opacity: 0.78 },
        ]}
      >
        <View style={[styles.iconBadge, { backgroundColor: iconBg }]}>
          <HabitIcon name={habit.icon} color={iconTint} size={20} />
        </View>

        <View style={styles.titleWrap}>
          <Text style={[styles.title, { color: palette.ink }]} numberOfLines={1}>
            {habit.title}
          </Text>
          <Text style={[styles.subtitle, { color: palette.inkMuted }]}>
            {isMeta
              ? 'Meta alcanzada hoy'
              : isBase
                ? 'Base cumplida · constancia activa'
                : 'Toca para marcar Base o Meta'}
          </Text>
        </View>

        <View
          style={[
            styles.statusBadge,
            {
              backgroundColor: isMeta
                ? palette.meta
                : isBase
                  ? palette.baseSoft
                  : palette.surfaceSubtle,
              borderColor: isBase ? palette.baseBorder : 'transparent',
            },
          ]}
        >
          <Text
            style={[
              styles.statusBadgeText,
              {
                color: isMeta
                  ? palette.metaTextOnSolid
                  : isBase
                    ? palette.base
                    : palette.inkMuted,
              },
            ]}
          >
            {isMeta ? 'META' : isBase ? 'BASE' : '—'}
          </Text>
        </View>
      </Pressable>

      {/* Selector directo de dos umbrales: Base vs Meta */}
      <View style={styles.pillsRow}>
        <Pressable
          onPress={() => handleSelectPill(1)}
          style={({ pressed }) => [
            styles.levelPill,
            {
              backgroundColor: isBase ? palette.baseSoft : palette.surfaceSubtle,
              borderColor: isBase ? palette.base : palette.border,
            },
            pressed && { opacity: 0.8 },
          ]}
        >
          <View style={styles.pillTopRow}>
            <View
              style={[
                styles.thinLineSample,
                { backgroundColor: isBase ? palette.base : palette.inkMuted },
              ]}
            />
            <Text
              style={[
                styles.pillTag,
                { color: isBase ? palette.base : palette.inkMuted },
              ]}
            >
              BASE
            </Text>
          </View>
          <Text
            style={[
              styles.pillValue,
              { color: isBase ? palette.ink : palette.inkSecondary },
            ]}
            numberOfLines={1}
          >
            {habit.baseLabel}
          </Text>
        </Pressable>

        <Pressable
          onPress={() => handleSelectPill(2)}
          style={({ pressed }) => [
            styles.levelPill,
            {
              backgroundColor: isMeta ? palette.metaSoft : palette.surfaceSubtle,
              borderColor: isMeta ? palette.meta : palette.border,
            },
            pressed && { opacity: 0.8 },
          ]}
        >
          <View style={styles.pillTopRow}>
            <View
              style={[
                styles.thickLineSample,
                { backgroundColor: isMeta ? palette.meta : palette.inkMuted },
              ]}
            />
            <Text
              style={[
                styles.pillTag,
                { color: isMeta ? palette.meta : palette.inkMuted },
              ]}
            >
              META
            </Text>
          </View>
          <Text
            style={[
              styles.pillValue,
              { color: isMeta ? palette.ink : palette.inkSecondary },
            ]}
            numberOfLines={1}
          >
            {habit.metaLabel}
          </Text>
        </Pressable>
      </View>

      {/* Pista inferior del Trazo: línea fina (Base) o gruesa completa (Meta) */}
      <View
        style={[
          styles.strokeTrack,
          { backgroundColor: palette.surfaceSubtle },
        ]}
      >
        <Animated.View
          style={[
            styles.strokeFill,
            {
              width: strokeWidthPercent,
              height: strokeHeight,
              backgroundColor: isMeta ? palette.meta : palette.base,
            },
          ]}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 20,
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingTop: 15,
    paddingBottom: 14,
    marginBottom: 12,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconBadge: {
    width: 40,
    height: 40,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  titleWrap: {
    flex: 1,
    marginRight: 8,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    letterSpacing: -0.2,
  },
  subtitle: {
    fontSize: 12,
    marginTop: 2,
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    borderWidth: 1,
    minWidth: 54,
    alignItems: 'center',
  },
  statusBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.6,
  },
  pillsRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 13,
  },
  levelPill: {
    flex: 1,
    borderRadius: 13,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 9,
  },
  pillTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 3,
  },
  thinLineSample: {
    width: 12,
    height: 2,
    borderRadius: 2,
    marginRight: 6,
  },
  thickLineSample: {
    width: 12,
    height: 5,
    borderRadius: 3,
    marginRight: 6,
  },
  pillTag: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.7,
  },
  pillValue: {
    fontSize: 13,
    fontWeight: '500',
  },
  strokeTrack: {
    marginTop: 13,
    height: 7,
    borderRadius: 999,
    justifyContent: 'center',
    overflow: 'hidden',
  },
  strokeFill: {
    borderRadius: 999,
  },
});
