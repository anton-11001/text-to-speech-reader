import { memo } from 'react';
import { Text, View } from 'react-native';

import { colors } from './theme';

export const BookArt = memo(function BookArt({
  title,
  cover = false,
}: {
  title: string;
  cover?: boolean;
}) {
  const pattern = Array.from(title).reduce(
    (hash, letter) => (hash * 31 + (letter.codePointAt(0) ?? 0)) >>> 0,
    0,
  );

  return (
    <View
      style={
        cover
          ? {
              alignSelf: 'center',
              width: '100%',
              maxWidth: 248,
              minHeight: 256,
              borderRadius: 8,
              flexDirection: 'row',
              backgroundColor: colors.surface,
              overflow: 'hidden',
            }
          : undefined
      }
    >
      <View
        aria-hidden
        style={{
          width: cover ? 24 : 12,
          minHeight: 56,
          justifyContent: 'center',
          gap: 4,
          backgroundColor: colors.ink,
          borderRadius: cover ? 0 : 2,
        }}
      >
        {[0, 1, 2, 3].map((index) => (
          <View
            key={index}
            style={{
              height: (cover ? 12 : 2) * (1 + ((pattern >>> (index * 3)) & 3)),
              backgroundColor: pattern & (4 << (index * 3)) ? colors.teal : colors.surface,
            }}
          />
        ))}
      </View>
      {cover && (
        <Text
          accessibilityRole="header"
          style={{
            flex: 1,
            padding: 20,
            fontSize: 28,
            fontWeight: '700',
            color: colors.ink,
          }}
        >
          {title}
        </Text>
      )}
    </View>
  );
});
