import { MenuView, type MenuComponentRef } from '@expo/ui/community/menu';
import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Alert, AppState, FlatList, Pressable, Text, View } from 'react-native';

import { db, importBook, problem, useLibrary, type Book } from '@/lib/library';
import { openBook, usePlayback } from '@/lib/playback';
import { remove } from '@/lib/queue';
import { BookArt } from '@/ui/book-art';
import { bookStatus, durationLabel, generationAnnouncement } from '@/ui/book-status';
import { Button } from '@/ui/button';
import { GenerationProgress } from '@/ui/generation-progress';
import { colors, ui } from '@/ui/theme';

function useGenerationAnnouncements(books: Book[]) {
  const previous = useRef(new Map<number, Book['state']>());

  useEffect(() => {
    const messages: string[] = [];

    for (const book of books) {
      const before = previous.current.get(book.id);

      if (before && before !== book.state) {
        const message = generationAnnouncement(before, book);

        if (message) {
          messages.push(book.title + ': ' + message);
        }
      }
    }

    previous.current = new Map(books.map((book) => [book.id, book.state]));

    if (messages.length && AppState.currentState === 'active') {
      AccessibilityInfo.announceForAccessibility(messages.join('. '));
    }
  }, [books]);
}

export default function Library() {
  const books = useLibrary();

  useGenerationAnnouncements(books);
  const [busy, setBusy] = useState(false);
  const partial = books.find(
    (book) => book.state === 'ready' && book.position > 0 && book.position < book.duration,
  );

  function pick() {
    setBusy(true);
    importBook()
      .then((id) => {
        if (id !== undefined) {
          details(id);
        }
      })
      .catch(problem)
      .finally(() => {
        setBusy(false);
      });
  }

  return (
    <View style={{ flex: 1 }}>
      <FlatList
        style={{ flex: 1 }}
        data={books}
        keyExtractor={(book) => book.id.toString()}
        contentContainerStyle={{ paddingHorizontal: 16, paddingVertical: 8, flexGrow: 1 }}
        ListHeaderComponent={partial ? <ContinueListening book={partial} /> : undefined}
        ListEmptyComponent={
          <View style={{ flex: 1, justifyContent: 'center', gap: 8 }}>
            <Text style={ui.title}>Add your first book</Text>
            <Text style={ui.body}>
              Import a TXT file or a PDF with selectable text from your device.
            </Text>
          </View>
        }
        renderItem={({ item }) => <BookRow book={item} />}
      />
      <View style={ui.screen}>
        <Button title={busy ? 'Importing…' : 'Import'} disabled={busy} onPress={pick} />
      </View>
    </View>
  );
}

function play(book: Book) {
  if (openBook(book)) {
    router.navigate('/player');
  }
}

function details(id: number, rename = false) {
  router.navigate({
    pathname: '/book',
    params: { id: id.toString(), ...(rename && { edit: 'title' }) },
  });
}

function ContinueListening({ book }: { book: Book }) {
  const current = usePlayback();

  if (current) {
    return null;
  }

  const remaining = durationLabel(book.duration - book.position) + ' left';

  return (
    <View style={{ gap: 12, paddingBottom: 8 }}>
      <Text style={ui.title}>Continue listening</Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={'Resume ' + book.title + ', ' + remaining}
        onPress={() => {
          play(book);
        }}
        android_ripple={{ color: '#ffffff30' }}
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: 16,
          backgroundColor: colors.teal,
          borderRadius: 16,
          padding: 16,
          overflow: 'hidden',
        }}
      >
        <View style={{ flex: 1, gap: 4 }}>
          <Text style={[ui.title, { color: colors.surface }]}>{book.title}</Text>
          <Text style={[ui.detail, { color: colors.surface }]}>{remaining}</Text>
        </View>
        <SymbolView
          name={{ android: 'play_arrow', ios: 'play.fill' }}
          tintColor={colors.surface}
          size={32}
        />
      </Pressable>
      <Text style={[ui.title, { marginTop: 12 }]}>All books</Text>
    </View>
  );
}

function BookRow({ book }: { book: Book }) {
  const status = bookStatus(book);
  const cleanup = book.state === 'removing' || book.state === 'deleting';

  function open() {
    if (book.state === 'ready') {
      play(book);
    } else if (book.state === 'removing' || book.state === 'deleting') {
      remove(book.id, book.state);
    } else {
      details(book.id);
    }
  }

  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={book.title + ', ' + status}
        onPress={open}
        android_ripple={{ color: '#152C3418' }}
        style={{
          flex: 1,
          minHeight: 48,
          flexDirection: 'row',
          alignItems: 'center',
          gap: 12,
          paddingVertical: 12,
        }}
      >
        <BookArt title={book.title} />
        <View style={{ flex: 1, gap: 4 }}>
          <Text style={[ui.title, { fontSize: 18 }]}>{book.title}</Text>
          <Text style={[ui.detail, book.error || cleanup ? { color: colors.danger } : undefined]}>
            {status}
          </Text>
          <GenerationProgress book={book} />
        </View>
      </Pressable>
      {!cleanup && <BookMenu book={book} />}
    </View>
  );
}

function audioAction(state: Book['state']) {
  if (state === 'generating' || state === 'queued') {
    return 'Cancel generation';
  }

  if (state === 'failed' || state === 'ready') {
    return 'Remove audio';
  }

  return undefined;
}

function confirmRemoval(book: Book, label: 'Cancel generation' | 'Remove audio' | 'Delete book') {
  const deleting = label === 'Delete book';
  const explanation = deleting
    ? 'Delete this app copy, narration, and progress. Your original file will stay on your device.'
    : 'Discard all generated audio and progress. Keep the document and voice selection.';

  Alert.alert(
    label + '?',
    book.title + '\n\n' + explanation,
    [
      { text: 'Keep', style: 'cancel' },
      {
        text: label,
        style: 'destructive',
        onPress: () => {
          try {
            const live = db.getFirstSync<Pick<Book, 'state'>>(
              'SELECT state FROM books WHERE id=?',
              book.id,
            );

            if (
              !live ||
              live.state === 'removing' ||
              live.state === 'deleting' ||
              (!deleting && audioAction(live.state) !== label)
            ) {
              Alert.alert('Book status changed', 'Check the book in Library before trying again.');

              return;
            }

            remove(book.id, deleting ? 'deleting' : 'removing');
          } catch (cause) {
            problem(cause);
          }
        },
      },
    ],
    { cancelable: true },
  );
}

function BookMenu({ book }: { book: Book }) {
  const menu = useRef<MenuComponentRef>(null);
  const action = audioAction(book.state);

  return (
    <MenuView
      ref={menu}
      colorScheme="light"
      actions={[
        { title: 'Book details' },
        { title: 'Rename' },
        ...(action ? [{ title: action, titleColor: colors.danger }] : []),
        { title: 'Delete book', titleColor: colors.danger },
      ]}
      onPressAction={({ nativeEvent: { event } }) => {
        if (event === 'Book details' || event === 'Rename') {
          details(book.id, event === 'Rename');
        } else if (event === 'Delete book' || event === action) {
          confirmRemoval(book, event);
        }
      }}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={'More options for ' + book.title}
        style={ui.target}
        onPress={() => {
          menu.current?.show();
        }}
      >
        <SymbolView name={{ android: 'more_vert', ios: 'ellipsis' }} tintColor={colors.ink} />
      </Pressable>
    </MenuView>
  );
}
