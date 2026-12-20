import { Button, Host, Text } from '@expo/ui';
import type { PropsWithChildren } from 'react';

import { Brand, Typography } from '@/constants/theme';

export type AppUiHostProps = PropsWithChildren<{
  testID?: string;
}>;

export function AppUiHost({ children, testID }: AppUiHostProps) {
  return (
    <Host
      fitContents={{ vertical: true }}
      seedColor={Brand.primary}
      style={{ width: '100%' }}
      testID={testID}
    >
      {children}
    </Host>
  );
}

export type AppButtonProps = {
  disabled?: boolean;
  label: string;
  onPress: () => void;
  testID?: string;
  variant?: 'primary' | 'secondary' | 'text';
};

const buttonVariant = {
  primary: 'filled',
  secondary: 'outlined',
  text: 'text',
} as const;

export function AppButton({
  disabled = false,
  label,
  onPress,
  testID,
  variant = 'primary',
}: AppButtonProps) {
  return (
    <Host fitContents={{ vertical: true }} seedColor={Brand.primary} style={{ width: '100%' }}>
      <Button
        disabled={disabled}
        label={label}
        onPress={onPress}
        variant={buttonVariant[variant]}
        {...(testID === undefined ? {} : { testID })}
      />
    </Host>
  );
}

export type AppTextProps = PropsWithChildren<{
  testID?: string;
  variant?: keyof typeof Typography;
}>;

export function AppText({ children, testID, variant = 'body' }: AppTextProps) {
  if (typeof children !== 'string') {
    throw new TypeError('AppText children must be a string.');
  }

  return (
    <Host fitContents seedColor={Brand.primary}>
      <Text textStyle={Typography[variant]} {...(testID === undefined ? {} : { testID })}>
        {children}
      </Text>
    </Host>
  );
}
