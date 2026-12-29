import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, Button, FlatList, Text, TextInput, View } from 'react-native';

import { extract } from '@/lib/extract';
import { importBook, problem, rename, size, useLibrary, type Book } from '@/lib/library';
import { openBook } from '@/lib/playback';
import { remove } from '@/lib/queue';
import { VoiceOptions } from '@/lib/voice-options';

export default function Library() {
  const books = useLibrary();
  const [busy, setBusy] = useState(false);

  function pick() {
    setBusy(true);
    importBook()
      .catch(problem)
      .finally(() => {
        setBusy(false);
      });
  }

  return (
    <FlatList
      data={books}
      keyExtractor={(book) => book.id.toString()}
      contentContainerStyle={{ padding: 16, gap: 16 }}
      keyboardShouldPersistTaps="handled"
      ListHeaderComponent={
        <Button title={busy ? 'Importing…' : 'Import TXT or PDF'} disabled={busy} onPress={pick} />
      }
      ListEmptyComponent={<Text>Select a local file to start your library.</Text>}
      renderItem={({ item }) => <BookRow book={item} />}
    />
  );
}

function BookRow({ book }: { book: Book }) {
  const [draft, setDraft] = useState<string>();
  const cleanup = book.state === 'removing' || book.state === 'deleting';

  function confirm(action: 'removing' | 'deleting') {
    const label =
      action === 'deleting'
        ? 'Delete book'
        : book.state === 'queued' || book.state === 'generating'
          ? 'Cancel generation'
          : 'Remove audio';

    Alert.alert(
      label + '?',
      book.title +
        '\n\n' +
        (action === 'deleting'
          ? 'Delete this app copy, narration, and progress. Your original file will stay on your device.'
          : 'Discard all generated audio and progress. Keep the document and voice selection.'),
      [
        { text: 'Keep', style: 'cancel' },
        {
          text: label,
          style: 'destructive',
          onPress: () => {
            remove(book.id, action);
          },
        },
      ],
      { cancelable: true },
    );
  }

  function save() {
    if (draft === undefined) {
      return;
    }

    try {
      rename(book.id, draft);
      setDraft(undefined);
    } catch (cause) {
      problem(cause);
    }
  }

  return (
    <View style={{ padding: 16, gap: 10, backgroundColor: '#ffffff', borderRadius: 14 }}>
      <Text style={{ fontSize: 20, fontWeight: '600' }}>{book.title}</Text>
      <Text>
        {book.type.toUpperCase()} · {size(book.bytes)} · {book.state}
      </Text>
      {book.total > 0 && (
        <Text>
          {book.completed} / {book.total} parts · {Math.round(book.duration)} s
        </Text>
      )}
      {book.state === 'ready' && (
        <Button
          title={
            (book.position >= book.duration ? 'Replay' : 'Listen') +
            ' · ' +
            Math.floor((book.position / book.duration) * 100).toString() +
            '%'
          }
          accessibilityLabel={'Listen to ' + book.title}
          onPress={() => {
            if (openBook(book)) {
              router.navigate('./player');
            }
          }}
        />
      )}
      {book.error && (
        <Text accessibilityRole="alert" selectable>
          {book.error}
        </Text>
      )}
      {book.state === 'imported' && (
        <Button
          title={book.error ? 'Retry preview' : 'Preview text'}
          onPress={() => {
            extract(book).catch(problem);
          }}
        />
      )}
      {(book.state === 'generating' || book.state === 'queued') && (
        <Button
          title="Cancel generation"
          onPress={() => {
            confirm('removing');
          }}
        />
      )}
      {(book.state === 'preview' || book.state === 'failed') && (
        <>
          <Text selectable>{book.preview}</Text>
          <VoiceOptions book={book} />
        </>
      )}
      {cleanup ? (
        <Button
          title="Retry cleanup"
          onPress={() => {
            remove(book.id, book.state === 'deleting' ? 'deleting' : 'removing');
          }}
        />
      ) : draft === undefined ? (
        <Button
          title="Rename"
          accessibilityLabel={'Rename ' + book.title}
          onPress={() => {
            setDraft(book.title);
          }}
        />
      ) : (
        <>
          <TextInput
            accessibilityLabel="Book title"
            style={{ borderWidth: 1, padding: 10 }}
            value={draft}
            onChangeText={setDraft}
            onSubmitEditing={save}
          />
          <Button title="Save title" disabled={!draft.trim()} onPress={save} />
          <Button
            title="Cancel"
            onPress={() => {
              setDraft(undefined);
            }}
          />
        </>
      )}
      {!cleanup && draft === undefined && (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
          {(book.state === 'ready' || book.state === 'failed') && (
            <Button
              title="Remove audio"
              accessibilityLabel={'Remove audio for ' + book.title}
              color="#994400"
              onPress={() => {
                confirm('removing');
              }}
            />
          )}
          <Button
            title="Delete book"
            accessibilityLabel={'Delete ' + book.title}
            color="#a12020"
            onPress={() => {
              confirm('deleting');
            }}
          />
        </View>
      )}
    </View>
  );
}
