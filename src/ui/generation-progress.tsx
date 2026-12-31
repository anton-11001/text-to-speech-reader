import { View } from 'react-native';

import type { Book } from '@/lib/library';

import { colors } from './theme';

export function GenerationProgress({ book }: { book: Book }) {
  if (book.state !== 'generating' || book.total <= 0) {
    return null;
  }

  return (
    <View
      aria-hidden
      style={{
        flexDirection: 'row',
        height: 4,
        backgroundColor: '#096B6820',
        borderRadius: 2,
        overflow: 'hidden',
      }}
    >
      <View
        style={{
          flex: book.completed / book.total,
          backgroundColor: colors.teal,
        }}
      />
    </View>
  );
}
