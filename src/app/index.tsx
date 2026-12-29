import { Button, Column, Host, Row } from '@expo/ui';
import { useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
import { getDocumentAsync } from 'expo-document-picker';
import { File } from 'expo-file-system';
import { Stack } from 'expo-router';
import { synthesizeToFile } from 'expo-tts-file';
import { useState } from 'react';
import { ScrollView, Text } from 'react-native';

interface Selection {
  name: string;
  text: string;
  audioUri?: string;
}

export default function Index() {
  const [file, setFile] = useState<Selection>();
  const [busy, setBusy] = useState<'reading' | 'generating'>();
  const [error, setError] = useState<string>();

  async function pickFile() {
    const result = await getDocumentAsync({ type: 'text/plain', copyToCacheDirectory: true });

    if (result.canceled || !result.assets[0]) {
      return;
    }

    const { name, uri } = result.assets[0];

    if (!name.toLowerCase().endsWith('.txt')) {
      throw new Error('Choose a .txt file.');
    }

    const text = (await new File(uri).text()).trim();

    if (!text) {
      throw new Error('This file is empty. Choose another file.');
    }

    if (text.includes('\0') || text.includes('\uFFFD')) {
      throw new Error('Choose a UTF-8 text file.');
    }

    setFile({ name, text });
  }

  async function generate() {
    if (!file) {
      return;
    }

    const { name, text } = file;

    setFile({ name, text });
    const { uri } = await synthesizeToFile(text, { language: 'en-US', format: 'aac' });

    setFile({ name, text, audioUri: uri });
  }

  function run(action: 'reading' | 'generating') {
    if (busy) {
      return;
    }

    setBusy(action);
    setError(undefined);
    const task = action === 'reading' ? pickFile() : generate();

    task
      .finally(() => {
        setBusy(undefined);
      })
      .catch((cause: unknown) => {
        setError(String(cause));
      });
  }

  return (
    <ScrollView
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={{ padding: 24, gap: 20 }}
    >
      <Stack.Screen options={{ title: 'Speech test' }} />
      <Text selectable style={{ fontSize: 18 }}>
        {file?.name ?? 'Choose a UTF-8 .txt file to get started.'}
      </Text>
      <Host matchContents={{ vertical: true }}>
        <Column spacing={12}>
          <Button
            testID="select-file"
            label={busy === 'reading' ? 'Reading…' : 'Select file'}
            variant="outlined"
            disabled={!!busy}
            onPress={() => {
              run('reading');
            }}
          />
          <Button
            testID="generate"
            label={busy === 'generating' ? 'Generating…' : 'Generate M4A (US English)'}
            disabled={!file || !!busy}
            onPress={() => {
              run('generating');
            }}
          />
        </Column>
      </Host>
      {error && (
        <Text selectable accessibilityRole="alert">
          {error}
        </Text>
      )}
      {file?.audioUri && <Playback uri={file.audioUri} />}
    </ScrollView>
  );
}

function Playback({ uri }: { uri: string }) {
  const player = useAudioPlayer(uri);
  const status = useAudioPlayerStatus(player);
  const [error, setError] = useState<string>();
  const finished =
    status.didJustFinish ||
    status.playbackState === 'ended' ||
    (status.duration > 0 && status.currentTime >= status.duration);

  function toggle() {
    setError(undefined);
    try {
      if (status.playing) {
        player.pause();
      } else {
        if (finished) {
          player
            .seekTo(0)
            .then(() => {
              player.play();
            })
            .catch((cause: unknown) => {
              setError(String(cause));
            });

          return;
        }

        player.play();
      }
    } catch (cause) {
      setError(String(cause));
    }
  }

  return (
    <>
      <Text selectable style={{ fontVariant: ['tabular-nums'] }}>
        {status.isLoaded
          ? `${status.currentTime.toFixed(1)} / ${status.duration.toFixed(1)} s`
          : 'Loading audio…'}
      </Text>
      <Host matchContents={{ vertical: true }}>
        <Row>
          <Button
            testID="playback"
            label={status.playing ? 'Pause' : finished ? 'Replay' : 'Play'}
            disabled={!status.isLoaded}
            onPress={toggle}
          />
        </Row>
      </Host>
      {(status.error ?? error) && (
        <Text selectable accessibilityRole="alert">
          Playback failed. {status.error ?? error}
        </Text>
      )}
    </>
  );
}
