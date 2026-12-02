import { Octicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';
import { useColors } from '@/hooks/useColors';

export function StatusPill({ label, tone = 'neutral', icon }: { label: string; tone?: 'safe' | 'alert' | 'neutral'; icon: React.ComponentProps<typeof Octicons>['name'] }) {
  const colors = useColors();
  const palette = tone === 'safe'
    ? { background: colors.accent, foreground: colors.accentForeground }
    : tone === 'alert'
      ? { background: '#3C2527', foreground: colors.primary }
      : { background: colors.secondary, foreground: colors.mutedForeground };
  return (
    <View style={[styles.pill, { backgroundColor: palette.background }]}>
      <Octicons name={icon} size={13} color={palette.foreground} />
      <Text style={[styles.label, { color: palette.foreground }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 20,
  },
  label: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 12,
    letterSpacing: 0.2,
  },
});