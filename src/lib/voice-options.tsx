import { Column, Host, Picker, Text as Label } from '@expo/ui';
import { useRef } from 'react';
import { Text } from 'react-native';

import { Button } from '@/ui/button';
import { colors, ui } from '@/ui/theme';

import { problem, type Book } from './library';
import { choose, useDefaults, submit, useVoices } from './voices';

export function VoiceOptions({ book, onSubmitted }: { book?: Book; onSubmitted?: () => void }) {
  const { list, error, retry } = useVoices();
  const defaultVoice = useDefaults();
  const accepted = useRef(false);

  if (error || list?.length === 0) {
    return (
      <>
        {error ? (
          <Text style={ui.error} accessibilityRole="alert">
            Could not load offline voices. Check Android text-to-speech settings and try again.{' '}
            {error}
          </Text>
        ) : (
          <Text style={ui.body}>
            No offline voices found. Check again or install a voice in Android text-to-speech
            settings.
          </Text>
        )}
        <Button title="Check again" variant="secondary" onPress={retry} />
      </>
    );
  }

  if (!list) {
    return <Text style={ui.body}>Checking offline voices…</Text>;
  }

  const preference = book?.voice ? book : defaultVoice;
  const selected = list.find(
    (v) => v.language === preference?.language && v.identifier === preference.voice,
  );
  const current = preference?.voice ? selected : list[0];
  const languages = Array.from(new Set(list.map((v) => v.language)));
  const choices = list.filter((v) => v.language === current?.language);
  const hasText = book && book.total > 0 && !!book.preview?.trim();

  function select(language: string, identifier?: string) {
    const next = list?.find(
      (v) => v.language === language && (!identifier || v.identifier === identifier),
    );

    if (next) {
      try {
        choose(next, book);
      } catch (cause) {
        problem(cause);
      }
    }
  }

  return (
    <>
      {!current && (
        <Text style={ui.error}>
          Saved voice unavailable. Choose an installed language and voice.
        </Text>
      )}
      <Host matchContents={{ vertical: true }} colorScheme="light" seedColor={colors.teal}>
        <Column spacing={12}>
          <Label textStyle={{ color: colors.ink, fontSize: 16, fontWeight: '600' }}>Language</Label>
          <Picker
            accessibilityLabel="Language"
            selectedValue={current?.language ?? ''}
            onValueChange={(value: string) => {
              select(value);
            }}
          >
            {!current && <Picker.Item label="Choose language" value="" />}
            {languages.map((language) => (
              <Picker.Item key={language} value={language} label={language} />
            ))}
          </Picker>
          {current && (
            <Column spacing={12}>
              <Label textStyle={{ color: colors.ink, fontSize: 16, fontWeight: '600' }}>
                Offline voice
              </Label>
              <Picker
                accessibilityLabel="Offline voice"
                selectedValue={current.identifier}
                onValueChange={(value: string) => {
                  select(current.language, value);
                }}
              >
                {choices.map((v) => (
                  <Picker.Item key={v.identifier} value={v.identifier} label={v.name} />
                ))}
              </Picker>
            </Column>
          )}
        </Column>
      </Host>
      {book && !hasText && (
        <Text style={ui.error} accessibilityRole="alert">
          No readable text. Import a file with selectable text to create audio.
        </Text>
      )}
      {book && (
        <Button
          title={book.state === 'failed' ? 'Retry' : 'Create audio'}
          disabled={!current || !hasText}
          onPress={() => {
            if (current && hasText && !accepted.current) {
              try {
                if (submit(book, current)) {
                  accepted.current = true;
                  onSubmitted?.();
                } else {
                  problem(
                    new Error('The book changed. Check its status in Library and try again.'),
                  );
                }
              } catch (cause) {
                problem(cause);
              }
            }
          }}
        />
      )}
    </>
  );
}
