import { ScrollView, Text } from 'react-native';

import { audioFolder } from '@/lib/conversion';
import { size, source, useLibrary } from '@/lib/library';
import { VoiceOptions } from '@/lib/voice-options';

export default function Settings() {
  const books = useLibrary();
  const documents = books.reduce((sum, book) => sum + source(book).size, 0);
  const recordings = books.reduce((sum, book) => sum + (audioFolder(book.id).size ?? 0), 0);

  return (
    <ScrollView contentContainerStyle={{ padding: 24, gap: 14 }}>
      <Text style={{ fontSize: 20, fontWeight: '600' }}>Default narration</Text>
      <VoiceOptions />
      <Text style={{ fontSize: 20, fontWeight: '600' }}>
        Local files · {size(documents + recordings)}
      </Text>
      <Text>Documents · {size(documents)}</Text>
      <Text>Recordings, including unfinished work · {size(recordings)}</Text>
    </ScrollView>
  );
}
