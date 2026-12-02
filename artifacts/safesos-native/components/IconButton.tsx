import { Octicons } from '@expo/vector-icons';
import { Pressable, StyleSheet } from 'react-native';
import { useColors } from '@/hooks/useColors';

type IconName = React.ComponentProps<typeof Octicons>['name'];

export function IconButton({
  name,
  onPress,
  label,
  size = 20,
}: {
  name: IconName;
  onPress: () => void;
  label: string;
  size?: number;
}) {
  const colors = useColors();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => [styles.button, { backgroundColor: colors.secondary, opacity: pressed ? 0.7 : 1 }]}
    >
      <Octicons name={name} size={size} color={colors.foreground} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
});