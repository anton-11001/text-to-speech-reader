import { router, useFocusEffect } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useCallback } from 'react';
import { FlatList, Pressable, Text, View } from 'react-native';

import { useLibrary, type Book } from '@/lib/library';
import { openBook, usePlaybackId } from '@/lib/playback';
import { BookArt } from '@/ui/book-art';
import { durationLabel } from '@/ui/book-status';
import { colors, ui } from '@/ui/theme';

export default function Recordings() {
  const recordings = useLibrary().filter((book) => book.state === 'ready');
  const currentId = usePlaybackId();
  const empty = recordings.length === 0;

  useFocusEffect(
    useCallback(() => {
      if (empty) {
        router.dismissTo('/');
      }
    }, [empty]),
  );

  return (
    <FlatList
      data={recordings}
      keyExtractor={(book) => book.id.toString()}
      contentContainerStyle={{ paddingHorizontal: 16, paddingVertical: 8 }}
      renderItem={({ item }) => <RecordingRow book={item} current={currentId === item.id} />}
    />
  );
}

function RecordingRow({ book, current }: { book: Book; current: boolean }) {
  const finished = book.position >= book.duration;
  const progress = finished
    ? 'Replay'
    : Math.floor((book.position / book.duration) * 100).toString() + '% listened';
  const detail = durationLabel(book.duration) + ' · ' + progress;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: current }}
      accessibilityLabel={
        (finished ? 'Replay ' : book.position ? 'Resume ' : 'Play ') +
        book.title +
        ', ' +
        (finished ? durationLabel(book.duration) : detail) +
        (current ? ', current book' : '')
      }
      android_ripple={{ color: '#152C3418' }}
      onPress={() => {
        if (openBook(book)) {
          router.navigate('/player');
        }
      }}
      style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12 }}
    >
      <BookArt title={book.title} />
      <View style={{ flex: 1, gap: 4 }}>
        {current && (
          <Text style={[ui.detail, { color: colors.teal, fontWeight: '600' }]}>Current book</Text>
        )}
        <Text style={[ui.title, { fontSize: 18 }]}>{book.title}</Text>
        <Text style={ui.detail}>{detail}</Text>
      </View>
      <SymbolView
        name={{
          android: finished ? 'replay' : 'play_arrow',
          ios: finished ? 'arrow.counterclockwise' : 'play.fill',
        }}
        tintColor={colors.teal}
        size={28}
      />
    </Pressable>
  );
}
