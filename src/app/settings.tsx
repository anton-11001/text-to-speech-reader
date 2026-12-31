import { ScrollView, Text, View } from 'react-native';

import { audioFolder } from '@/lib/conversion';
import { size, source, useLibrary } from '@/lib/library';
import { VoiceOptions } from '@/lib/voice-options';
import { colors, ui } from '@/ui/theme';

export default function Settings() {
  const books = useLibrary();

  const documents = books.reduce((sum, book) => sum + source(book).size, 0);
  const recordings = books.reduce((sum, book) => sum + (audioFolder(book.id).size ?? 0), 0);

  return (
    <ScrollView contentContainerStyle={ui.screen}>
      <View style={{ gap: 4 }}>
        <Text accessibilityRole="header" style={ui.title}>
          Default narration
        </Text>
        <Text style={ui.detail}>
          Books without a saved voice use these settings. Changing them keeps queued and recorded
          books as they are.
        </Text>
      </View>
      <VoiceOptions />
      <View style={{ gap: 12, marginTop: 12 }}>
        <Text accessibilityRole="header" style={ui.title}>
          Storage on this device
        </Text>
        <View style={[ui.screen, { backgroundColor: colors.surface, borderRadius: 16 }]}>
          <StorageRow label="Total" bytes={documents + recordings} total />
          <StorageRow label="Documents" bytes={documents} />
          <StorageRow label="Recordings" bytes={recordings} />
        </View>
        <Text style={ui.detail}>Recordings include unfinished audio.</Text>
      </View>
    </ScrollView>
  );
}

function StorageRow({ label, bytes, total }: { label: string; bytes: number; total?: boolean }) {
  const style = total ? ui.title : ui.body;

  return (
    <View
      accessible
      style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'baseline', gap: 8 }}
    >
      <Text style={style}>{label}</Text>
      <Text style={[style, { marginStart: 'auto', fontVariant: ['tabular-nums'] }]}>
        {size(bytes)}
      </Text>
    </View>
  );
}
