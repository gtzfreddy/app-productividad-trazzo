import React, { useEffect, useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { TrazzoPalette } from '../theme/colors';
import { DailyPulse } from '../types/trazzo';

const ENERGY_WORDS: Record<number, string> = {
  1: 'Agotada',
  2: 'Baja',
  3: 'Estable',
  4: 'Alta',
  5: 'Plena',
};

const CLARITY_WORDS: Record<number, string> = {
  1: 'Nublada',
  2: 'Dispersa',
  3: 'Serena',
  4: 'Enfocada',
  5: 'Cristalina',
};

interface DailyPulseCardProps {
  pulse: DailyPulse | undefined;
  palette: TrazzoPalette;
  onUpdatePulse: (energy: number, clarity: number, note?: string) => void;
}

export function DailyPulseCard({
  pulse,
  palette,
  onUpdatePulse,
}: DailyPulseCardProps) {
  const energy = pulse?.energy ?? 0;
  const clarity = pulse?.clarity ?? 0;
  const [noteText, setNoteText] = useState(pulse?.note ?? '');
  const [showNote, setShowNote] = useState(Boolean(pulse?.note));

  useEffect(() => {
    setNoteText(pulse?.note ?? '');
    setShowNote(Boolean(pulse?.note));
  }, [pulse?.date, pulse?.note]);

  const handleSelectEnergy = (val: number) => {
    const nextClarity = clarity > 0 ? clarity : 3;
    onUpdatePulse(val, nextClarity, noteText.trim() || undefined);
  };

  const handleSelectClarity = (val: number) => {
    const nextEnergy = energy > 0 ? energy : 3;
    onUpdatePulse(nextEnergy, val, noteText.trim() || undefined);
  };

  const handleBlurNote = () => {
    if (energy > 0 || clarity > 0) {
      onUpdatePulse(
        energy || 3,
        clarity || 3,
        noteText.trim() || undefined
      );
    }
  };

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: palette.surface,
          borderColor: palette.border,
        },
      ]}
    >
      <View style={styles.headerRow}>
        <View>
          <Text style={[styles.kicker, { color: palette.inkMuted }]}>
            PULSO DE CALIDAD DE VIDA · 5 SEG
          </Text>
          <Text style={[styles.title, { color: palette.ink }]}>
            ¿Cómo te sientes hoy?
          </Text>
        </View>
        {pulse && (
          <View
            style={[
              styles.savedChip,
              { backgroundColor: palette.surfaceSubtle },
            ]}
          >
            <Text style={[styles.savedChipText, { color: palette.inkSecondary }]}>
              Registrado
            </Text>
          </View>
        )}
      </View>

      {/* Dimensión 1: Energía Física */}
      <View style={styles.dimensionBlock}>
        <View style={styles.dimensionHeader}>
          <View style={styles.labelRow}>
            <View
              style={[styles.colorDot, { backgroundColor: palette.energy }]}
            />
            <Text style={[styles.dimensionTitle, { color: palette.ink }]}>
              Energía física
            </Text>
          </View>
          <Text style={[styles.dimensionWord, { color: palette.energy }]}>
            {energy > 0 ? `${energy}/5 · ${ENERGY_WORDS[energy]}` : 'Sin marcar'}
          </Text>
        </View>

        <View style={styles.stepsRow}>
          {[1, 2, 3, 4, 5].map((step) => {
            const active = energy >= step;
            const exact = energy === step;
            return (
              <Pressable
                key={`energy-${step}`}
                onPress={() => handleSelectEnergy(step)}
                style={({ pressed }) => [
                  styles.stepBtn,
                  {
                    backgroundColor: active
                      ? exact
                        ? palette.energy
                        : palette.energySoft
                      : palette.surfaceSubtle,
                    borderColor: active ? palette.energy : palette.border,
                  },
                  pressed && { transform: [{ scale: 0.96 }] },
                ]}
              >
                <Text
                  style={[
                    styles.stepText,
                    {
                      color: exact
                        ? '#FFFFFF'
                        : active
                          ? palette.energy
                          : palette.inkMuted,
                    },
                  ]}
                >
                  {step}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      {/* Dimensión 2: Claridad Mental */}
      <View style={styles.dimensionBlock}>
        <View style={styles.dimensionHeader}>
          <View style={styles.labelRow}>
            <View
              style={[styles.colorDot, { backgroundColor: palette.clarity }]}
            />
            <Text style={[styles.dimensionTitle, { color: palette.ink }]}>
              Claridad mental
            </Text>
          </View>
          <Text style={[styles.dimensionWord, { color: palette.clarity }]}>
            {clarity > 0
              ? `${clarity}/5 · ${CLARITY_WORDS[clarity]}`
              : 'Sin marcar'}
          </Text>
        </View>

        <View style={styles.stepsRow}>
          {[1, 2, 3, 4, 5].map((step) => {
            const active = clarity >= step;
            const exact = clarity === step;
            return (
              <Pressable
                key={`clarity-${step}`}
                onPress={() => handleSelectClarity(step)}
                style={({ pressed }) => [
                  styles.stepBtn,
                  {
                    backgroundColor: active
                      ? exact
                        ? palette.clarity
                        : palette.claritySoft
                      : palette.surfaceSubtle,
                    borderColor: active ? palette.clarity : palette.border,
                  },
                  pressed && { transform: [{ scale: 0.96 }] },
                ]}
              >
                <Text
                  style={[
                    styles.stepText,
                    {
                      color: exact
                        ? '#FFFFFF'
                        : active
                          ? palette.clarity
                          : palette.inkMuted,
                    },
                  ]}
                >
                  {step}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      {/* Micro-nota opcional de 1 línea */}
      {showNote ? (
        <TextInput
          value={noteText}
          onChangeText={setNoteText}
          onBlur={handleBlurNote}
          placeholder="Nota breve opcional (ej. dormí de corrido, día tranquilo...)"
          placeholderTextColor={palette.inkMuted}
          maxLength={110}
          style={[
            styles.noteInput,
            {
              backgroundColor: palette.surfaceSubtle,
              color: palette.ink,
              borderColor: palette.border,
            },
          ]}
        />
      ) : (
        <Pressable
          onPress={() => setShowNote(true)}
          style={styles.addNoteBtn}
        >
          <Text style={[styles.addNoteText, { color: palette.inkMuted }]}>
            + Añadir nota breve del día (opcional)
          </Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 22,
    borderWidth: 1,
    padding: 18,
    marginTop: 6,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  kicker: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.9,
    marginBottom: 4,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: -0.3,
  },
  savedChip: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  savedChipText: {
    fontSize: 11,
    fontWeight: '600',
  },
  dimensionBlock: {
    marginBottom: 15,
  },
  dimensionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  colorDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 7,
  },
  dimensionTitle: {
    fontSize: 14,
    fontWeight: '600',
  },
  dimensionWord: {
    fontSize: 12,
    fontWeight: '600',
  },
  stepsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  stepBtn: {
    flex: 1,
    height: 40,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepText: {
    fontSize: 14,
    fontWeight: '700',
  },
  addNoteBtn: {
    paddingTop: 2,
  },
  addNoteText: {
    fontSize: 12,
    fontWeight: '500',
  },
  noteInput: {
    marginTop: 4,
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 13,
  },
});
