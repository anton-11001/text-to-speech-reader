import { StyleSheet } from 'react-native';

export const colors = {
  background: '#F3F6F7',
  surface: '#FCFDFD',
  ink: '#152C34',
  slate: '#526970',
  teal: '#096B68',
  danger: '#B42332',
};

export const ui = StyleSheet.create({
  screen: { padding: 16, gap: 16 },
  title: { color: colors.ink, fontSize: 20, fontWeight: '600' },
  body: { color: colors.ink, fontSize: 16, lineHeight: 24 },
  detail: { color: colors.slate, fontSize: 14, lineHeight: 20, fontVariant: ['tabular-nums'] },
  error: { color: colors.danger, fontSize: 16, lineHeight: 24 },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  target: { minHeight: 48, minWidth: 48, justifyContent: 'center', alignItems: 'center' },
});
