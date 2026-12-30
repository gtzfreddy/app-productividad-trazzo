import { Platform } from 'react-native';
import * as Haptics from 'expo-haptics';
import { HabitLevel } from '../types/trazzo';

const isNative = Platform.OS === 'ios' || Platform.OS === 'android';

export async function triggerHabitHaptic(level: HabitLevel): Promise<void> {
  if (!isNative) return;
  try {
    if (level === 1) {
      // Base: vibración sutil y limpia
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } else if (level === 2) {
      // Meta: confirmación firme y satisfactoria
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } else {
      await Haptics.selectionAsync();
    }
  } catch {
    // Ignorar en simuladores o dispositivos sin motor háptico
  }
}

export async function triggerSelectionHaptic(): Promise<void> {
  if (!isNative) return;
  try {
    await Haptics.selectionAsync();
  } catch {
    // No-op
  }
}
