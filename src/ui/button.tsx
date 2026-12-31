import { Pressable, Text } from 'react-native';

import { colors, ui } from './theme';

interface ButtonProps {
  title: string;
  onPress: () => void;
  accessibilityLabel?: string;
  disabled?: boolean;
  selected?: boolean;
  variant?: 'primary' | 'secondary' | 'destructive';
}

export function Button({
  title,
  onPress,
  accessibilityLabel,
  disabled,
  selected,
  variant = 'primary',
}: ButtonProps) {
  const filled = selected ?? variant === 'primary';
  const fill = disabled && !selected ? colors.slate : colors.teal;
  const foreground = disabled
    ? colors.slate
    : variant === 'destructive'
      ? colors.danger
      : colors.teal;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? title}
      accessibilityState={{ disabled, selected }}
      disabled={disabled}
      onPress={onPress}
      android_ripple={{ color: filled ? '#ffffff30' : '#152C3418' }}
      style={[
        ui.target,
        {
          padding: 12,
          borderRadius: 12,
          overflow: 'hidden',
          backgroundColor: filled ? fill : colors.surface,
        },
      ]}
    >
      <Text style={[ui.body, { fontWeight: '600', color: filled ? colors.surface : foreground }]}>
        {title}
      </Text>
    </Pressable>
  );
}
