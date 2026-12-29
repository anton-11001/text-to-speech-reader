import { Column, Host, Picker } from '@expo/ui';
import { Button, Text } from 'react-native';

import { problem, type Book } from './library';
import { choose, useDefaults, submit, useVoices } from './voices';

export function VoiceOptions({ book }: { book?: Book }) {
  const { list, error } = useVoices();
  const defaultVoice = useDefaults();

  if (error) {
    return <Text accessibilityRole="alert">Could not read offline voices. {error}</Text>;
  }

  if (!list) {
    return <Text>Checking offline voices…</Text>;
  }

  if (!list.length) {
    return (
      <Text>Install an offline voice in Android text-to-speech settings, then return here.</Text>
    );
  }

  const preference = book?.voice ? book : defaultVoice;
  const selected = list.find(
    (v) => v.language === preference?.language && v.identifier === preference.voice,
  );
  const current = preference?.voice ? selected : list[0];
  const languages = Array.from(new Set(list.map((v) => v.language)));
  const choices = list.filter((v) => v.language === current?.language);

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
      {!current && <Text>Saved voice unavailable. Choose an installed language and voice.</Text>}
      <Host matchContents={{ vertical: true }}>
        <Column spacing={10}>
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
          )}
        </Column>
      </Host>
      {book && (
        <Button
          title={book.state === 'failed' ? 'Retry' : 'Generate'}
          disabled={!current}
          onPress={() => {
            if (current) {
              try {
                submit(book, current);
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
