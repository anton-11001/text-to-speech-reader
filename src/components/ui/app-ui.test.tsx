import { fireEvent, render, screen } from '@testing-library/react-native';
import type { PropsWithChildren } from 'react';
import type * as ReactNative from 'react-native';

import { AppButton, AppText, AppUiHost } from '@/components/ui';

jest.mock('@expo/ui', () => {
  const { Pressable, Text, View } = jest.requireActual<typeof ReactNative>('react-native');

  return {
    Button: ({
      disabled,
      label,
      onPress,
      testID,
    }: {
      disabled?: boolean;
      label?: string;
      onPress?: () => void;
      testID?: string;
    }) => (
      <Pressable accessibilityRole="button" disabled={disabled} onPress={onPress} testID={testID}>
        <Text>{label}</Text>
      </Pressable>
    ),
    Host: ({ children, testID }: PropsWithChildren<{ testID?: string }>) => (
      <View testID={testID}>{children}</View>
    ),
    Text: ({ children, testID }: PropsWithChildren<{ testID?: string }>) => (
      <Text testID={testID}>{children}</Text>
    ),
  };
});

describe('app UI boundary', () => {
  it('exposes a labeled button and forwards its action', async () => {
    const onPress = jest.fn();

    await render(
      <AppUiHost>
        <AppButton label="Import document" onPress={onPress} testID="import-button" />
      </AppUiHost>
    );

    await fireEvent.press(screen.getByRole('button', { name: 'Import document' }));

    expect(onPress).toHaveBeenCalledTimes(1);
    expect(screen.getByTestId('import-button')).toBeEnabled();
  });

  it('renders semantic text through the shared UI contract', async () => {
    await render(<AppText testID="status-text">Ready to import</AppText>);

    expect(screen.getByTestId('status-text')).toHaveTextContent('Ready to import');
  });
});
