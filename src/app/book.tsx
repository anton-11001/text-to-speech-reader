import { router, Stack, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useCallback, useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';

import { extract } from '@/lib/extract';
import { problem, rename, size, useLibrary, type Book } from '@/lib/library';
import { remove } from '@/lib/queue';
import { VoiceOptions } from '@/lib/voice-options';
import { bookStatus, durationLabel } from '@/ui/book-status';
import { Button } from '@/ui/button';
import { GenerationProgress } from '@/ui/generation-progress';
import { colors, ui } from '@/ui/theme';

function showLibrary() {
  router.dismissTo('/');
}

function previewText(text: string | null) {
  if (!text || text.length <= 600) {
    return text;
  }

  const excerpt = text.slice(0, 600).replace(/[\uD800-\uDBFF]$/u, '');

  const ending = /\s/u.test(text.charAt(600)) ? excerpt : excerpt.replace(/\s+\S*$/u, '');

  return ending.trimEnd() + '…';
}

function closeRename() {
  if (router.canGoBack()) {
    router.back();
  } else {
    showLibrary();
  }
}

export default function BookScreen() {
  const { id, edit } = useLocalSearchParams<{ id?: string; edit?: string }>();
  const book = useLibrary().find((item) => item.id.toString() === id);

  useFocusEffect(
    useCallback(() => {
      if (!book) {
        showLibrary();
      } else if (edit !== 'title' && book.state === 'imported' && !book.error) {
        extract(book).catch(problem);
      }
    }, [book, edit]),
  );

  if (!book) {
    return null;
  }

  const cleanup = book.state === 'removing' || book.state === 'deleting';
  const editing = edit === 'title' && !cleanup;
  const setup =
    book.state === 'imported' ||
    book.state === 'extracting' ||
    book.state === 'preview' ||
    book.state === 'failed';

  return (
    <ScrollView contentContainerStyle={ui.screen} keyboardShouldPersistTaps="handled">
      <Stack.Screen
        options={{ title: editing ? 'Rename book' : setup ? 'Set up audio' : 'Book details' }}
      />
      {editing ? (
        <RenameBook key={book.id} book={book} onClose={closeRename} />
      ) : (
        <>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <View style={{ gap: 4, flex: 1 }}>
              <Text style={ui.title}>{book.title}</Text>
              <Text style={ui.detail}>
                {book.type.toUpperCase()} · {size(book.bytes)}
              </Text>
            </View>
            {setup && (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Edit title"
                style={ui.target}
                android_ripple={{ borderless: true }}
                onPress={() => {
                  router.push({
                    pathname: '/book',
                    params: { id: book.id.toString(), edit: 'title' },
                  });
                }}
              >
                <SymbolView name={{ android: 'edit', ios: 'pencil' }} tintColor={colors.teal} />
              </Pressable>
            )}
          </View>
          {!cleanup && (book.state === 'failed' || !!book.error) && (
            <Text
              style={ui.error}
              accessibilityRole={book.state === 'failed' ? undefined : 'alert'}
              selectable
            >
              {book.error?.trim()
                ? book.error
                : 'Could not create audio. Check the selected voice and try again.'}
            </Text>
          )}
          {book.state === 'imported' && book.error && (
            <Button
              title="Retry preview"
              onPress={() => {
                extract(book).catch(problem);
              }}
            />
          )}
          {(book.state === 'preview' || book.state === 'failed') && (
            <>
              <Text style={ui.title}>Text preview</Text>
              <Text style={ui.body} selectable>
                {previewText(book.preview)}
              </Text>
              <VoiceOptions book={book} onSubmitted={showLibrary} />
            </>
          )}
          {((book.state === 'imported' && !book.error) || book.state === 'extracting') && (
            <Text style={ui.body} accessibilityLiveRegion="polite">
              Reading text…
            </Text>
          )}
          {(book.state === 'queued' || book.state === 'generating') && (
            <Text style={ui.body}>{bookStatus(book)}</Text>
          )}
          <GenerationProgress book={book} />
          {book.state === 'ready' && <Text style={ui.body}>{durationLabel(book.duration)}</Text>}
          {cleanup && (
            <Button
              title={book.state === 'deleting' ? 'Retry book deletion' : 'Retry audio removal'}
              onPress={() => {
                remove(book.id, book.state === 'deleting' ? 'deleting' : 'removing');
              }}
            />
          )}
        </>
      )}
    </ScrollView>
  );
}

function RenameBook({ book, onClose }: { book: Book; onClose: () => void }) {
  const [draft, setDraft] = useState(book.title);

  function save() {
    if (!draft.trim()) {
      return;
    }

    try {
      rename(book.id, draft);
      onClose();
    } catch (cause) {
      problem(cause);
    }
  }

  return (
    <>
      <TextInput
        accessibilityLabel="Book title"
        autoFocus
        selectTextOnFocus
        style={[
          ui.body,
          {
            borderWidth: 1,
            borderColor: colors.slate,
            borderRadius: 8,
            minHeight: 48,
            padding: 12,
          },
        ]}
        value={draft}
        onChangeText={setDraft}
        onSubmitEditing={save}
      />
      {!draft.trim() && <Text style={ui.error}>Enter a title.</Text>}
      <Button title="Save title" disabled={!draft.trim()} onPress={save} />
      <Button title="Cancel" variant="secondary" onPress={onClose} />
    </>
  );
}
