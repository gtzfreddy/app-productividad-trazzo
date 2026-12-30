import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { HabitIcon } from '../components/HabitIcon';
import { TrazzoPalette } from '../theme/colors';
import { Habit, HabitIconName, HabitInput } from '../types/trazzo';
import { triggerSelectionHaptic } from '../utils/haptics';

const ICON_CHOICES: Array<{ name: HabitIconName; label: string }> = [
  { name: 'moon', label: 'Descanso' },
  { name: 'lotus', label: 'Mente' },
  { name: 'droplet', label: 'Agua' },
  { name: 'globe', label: 'Idioma' },
  { name: 'book', label: 'Lectura' },
  { name: 'spark', label: 'General' },
];

interface HabitsScreenProps {
  habits: Habit[];
  palette: TrazzoPalette;
  onCreateHabit: (input: HabitInput) => Promise<void>;
  onUpdateHabit: (id: string, input: HabitInput) => Promise<void>;
  onArchiveHabit: (id: string) => Promise<void>;
}

export function HabitsScreen({
  habits,
  palette,
  onCreateHabit,
  onUpdateHabit,
  onArchiveHabit,
}: HabitsScreenProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editingHabit, setEditingHabit] = useState<Habit | null>(null);

  const [title, setTitle] = useState('');
  const [baseLabel, setBaseLabel] = useState('');
  const [metaLabel, setMetaLabel] = useState('');
  const [icon, setIcon] = useState<HabitIconName>('spark');

  const openCreate = () => {
    triggerSelectionHaptic();
    setEditingHabit(null);
    setTitle('');
    setBaseLabel('');
    setMetaLabel('');
    setIcon('spark');
    setModalOpen(true);
  };

  const openEdit = (h: Habit) => {
    triggerSelectionHaptic();
    setEditingHabit(h);
    setTitle(h.title);
    setBaseLabel(h.baseLabel);
    setMetaLabel(h.metaLabel);
    setIcon(h.icon);
    setModalOpen(true);
  };

  const handleSave = async () => {
    if (!title.trim() || !baseLabel.trim() || !metaLabel.trim()) return;
    const payload: HabitInput = {
      title: title.trim(),
      baseLabel: baseLabel.trim(),
      metaLabel: metaLabel.trim(),
      icon,
    };
    if (editingHabit) {
      await onUpdateHabit(editingHabit.id, payload);
    } else {
      await onCreateHabit(payload);
    }
    setModalOpen(false);
  };

  const handleArchive = async () => {
    if (!editingHabit) return;
    await onArchiveHabit(editingHabit.id);
    setModalOpen(false);
  };

  const isValid =
    title.trim().length > 0 &&
    baseLabel.trim().length > 0 &&
    metaLabel.trim().length > 0;

  return (
    <View style={styles.root}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.headerRow}>
          <View style={styles.headerCol}>
            <Text style={[styles.kicker, { color: palette.inkMuted }]}>
              DISEÑO DE RUTINA
            </Text>
            <Text style={[styles.title, { color: palette.ink }]}>
              Mis hábitos
            </Text>
            <Text style={[styles.subtitle, { color: palette.inkSecondary }]}>
              Toca cualquier hábito para ajustar su nivel Base (día difícil) o
              su Meta (día ideal).
            </Text>
          </View>
        </View>

        <Pressable
          onPress={openCreate}
          style={({ pressed }) => [
            styles.newBtn,
            { backgroundColor: palette.ink },
            pressed && { opacity: 0.85 },
          ]}
        >
          <Text style={[styles.newBtnText, { color: palette.bg }]}>
            + Nuevo hábito elástico
          </Text>
        </Pressable>

        {habits.map((h) => (
          <Pressable
            key={h.id}
            onPress={() => openEdit(h)}
            style={({ pressed }) => [
              styles.habitCard,
              {
                backgroundColor: palette.surface,
                borderColor: palette.border,
              },
              pressed && { opacity: 0.75 },
            ]}
          >
            <View
              style={[
                styles.iconWrap,
                { backgroundColor: palette.surfaceSubtle },
              ]}
            >
              <HabitIcon name={h.icon} color={palette.ink} size={20} />
            </View>

            <View style={styles.cardBody}>
              <View style={styles.titleLine}>
                <Text style={[styles.habitTitle, { color: palette.ink }]}>
                  {h.title}
                </Text>
                <Text style={[styles.editHint, { color: palette.inkMuted }]}>
                  Editar
                </Text>
              </View>

              <View style={styles.levelsPreview}>
                <View
                  style={[
                    styles.badgeChip,
                    { backgroundColor: palette.baseSoft },
                  ]}
                >
                  <Text style={[styles.badgeChipText, { color: palette.base }]}>
                    Base: {h.baseLabel}
                  </Text>
                </View>

                <View
                  style={[
                    styles.badgeChip,
                    { backgroundColor: palette.metaSoft },
                  ]}
                >
                  <Text style={[styles.badgeChipText, { color: palette.meta }]}>
                    Meta: {h.metaLabel}
                  </Text>
                </View>
              </View>
            </View>
          </Pressable>
        ))}
      </ScrollView>

      {/* Hoja modal estilo iOS para crear / editar */}
      <Modal
        visible={modalOpen}
        animationType="slide"
        transparent
        onRequestClose={() => setModalOpen(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.modalBackdrop}
        >
          <View
            style={[
              styles.modalSheet,
              {
                backgroundColor: palette.surface,
                borderColor: palette.border,
              },
            ]}
          >
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: palette.ink }]}>
                {editingHabit ? 'Editar hábito' : 'Nuevo hábito elástico'}
              </Text>
              <Pressable onPress={() => setModalOpen(false)}>
                <Text
                  style={[styles.cancelText, { color: palette.inkSecondary }]}
                >
                  Cerrar
                </Text>
              </Pressable>
            </View>

            <Text style={[styles.fieldLabel, { color: palette.inkSecondary }]}>
              Nombre del hábito
            </Text>
            <TextInput
              value={title}
              onChangeText={setTitle}
              placeholder="Ej. Caminar al aire libre"
              placeholderTextColor={palette.inkMuted}
              style={[
                styles.input,
                {
                  backgroundColor: palette.surfaceSubtle,
                  color: palette.ink,
                  borderColor: palette.border,
                },
              ]}
            />

            <Text style={[styles.fieldLabel, { color: palette.base }]}>
              Nivel Base (tu mínimo viable en un día difícil)
            </Text>
            <TextInput
              value={baseLabel}
              onChangeText={setBaseLabel}
              placeholder="Ej. 10 minutos"
              placeholderTextColor={palette.inkMuted}
              style={[
                styles.input,
                {
                  backgroundColor: palette.surfaceSubtle,
                  color: palette.ink,
                  borderColor: palette.baseBorder,
                },
              ]}
            />

            <Text style={[styles.fieldLabel, { color: palette.meta }]}>
              Nivel Meta (tu objetivo ideal)
            </Text>
            <TextInput
              value={metaLabel}
              onChangeText={setMetaLabel}
              placeholder="Ej. 35 minutos"
              placeholderTextColor={palette.inkMuted}
              style={[
                styles.input,
                {
                  backgroundColor: palette.surfaceSubtle,
                  color: palette.ink,
                  borderColor: palette.meta,
                },
              ]}
            />

            <Text style={[styles.fieldLabel, { color: palette.inkSecondary }]}>
              Símbolo
            </Text>
            <View style={styles.iconsRow}>
              {ICON_CHOICES.map((choice) => {
                const selected = icon === choice.name;
                return (
                  <Pressable
                    key={choice.name}
                    onPress={() => {
                      triggerSelectionHaptic();
                      setIcon(choice.name);
                    }}
                    style={[
                      styles.iconOption,
                      {
                        backgroundColor: selected
                          ? palette.metaSoft
                          : palette.surfaceSubtle,
                        borderColor: selected ? palette.meta : palette.border,
                      },
                    ]}
                  >
                    <HabitIcon
                      name={choice.name}
                      color={selected ? palette.meta : palette.inkSecondary}
                      size={18}
                    />
                  </Pressable>
                );
              })}
            </View>

            <Pressable
              disabled={!isValid}
              onPress={handleSave}
              style={[
                styles.saveBtn,
                {
                  backgroundColor: isValid
                    ? palette.meta
                    : palette.surfaceSubtle,
                },
              ]}
            >
              <Text
                style={[
                  styles.saveBtnText,
                  {
                    color: isValid ? palette.metaTextOnSolid : palette.inkMuted,
                  },
                ]}
              >
                {editingHabit ? 'Guardar cambios' : 'Crear hábito'}
              </Text>
            </Pressable>

            {editingHabit && habits.length > 1 && (
              <Pressable onPress={handleArchive} style={styles.archiveBtn}>
                <Text
                  style={[styles.archiveBtnText, { color: palette.danger }]}
                >
                  Archivar hábito
                </Text>
              </Pressable>
            )}
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  container: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 120,
  },
  headerRow: {
    marginBottom: 16,
  },
  headerCol: {
    flex: 1,
  },
  kicker: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.1,
    marginBottom: 4,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    letterSpacing: -0.7,
  },
  subtitle: {
    fontSize: 14,
    marginTop: 4,
    lineHeight: 20,
  },
  newBtn: {
    borderRadius: 16,
    paddingVertical: 14,
    alignItems: 'center',
    marginBottom: 16,
  },
  newBtnText: {
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: -0.1,
  },
  habitCard: {
    flexDirection: 'row',
    borderRadius: 18,
    borderWidth: 1,
    padding: 15,
    marginBottom: 11,
    alignItems: 'center',
  },
  iconWrap: {
    width: 42,
    height: 42,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 13,
  },
  cardBody: {
    flex: 1,
  },
  titleLine: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 7,
  },
  habitTitle: {
    fontSize: 16,
    fontWeight: '600',
  },
  editHint: {
    fontSize: 12,
    fontWeight: '500',
  },
  levelsPreview: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 7,
  },
  badgeChip: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 8,
  },
  badgeChipText: {
    fontSize: 12,
    fontWeight: '600',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    borderWidth: 1,
    paddingHorizontal: 22,
    paddingTop: 22,
    paddingBottom: 36,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 18,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    letterSpacing: -0.4,
  },
  cancelText: {
    fontSize: 14,
    fontWeight: '600',
  },
  fieldLabel: {
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 6,
  },
  input: {
    borderRadius: 13,
    borderWidth: 1,
    paddingHorizontal: 13,
    paddingVertical: 11,
    fontSize: 15,
    marginBottom: 13,
  },
  iconsRow: {
    flexDirection: 'row',
    gap: 9,
    marginBottom: 20,
  },
  iconOption: {
    flex: 1,
    height: 42,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveBtn: {
    borderRadius: 15,
    paddingVertical: 14,
    alignItems: 'center',
  },
  saveBtnText: {
    fontSize: 15,
    fontWeight: '700',
  },
  archiveBtn: {
    marginTop: 14,
    alignItems: 'center',
    paddingVertical: 6,
  },
  archiveBtnText: {
    fontSize: 13,
    fontWeight: '600',
  },
});
