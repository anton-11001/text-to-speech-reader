import { Column, Host, ModalBottomSheet, RNHostView, Slider } from '@expo/ui/jetpack-compose';
import { semantics, verticalScroll } from '@expo/ui/jetpack-compose/modifiers';
import { router, useFocusEffect } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useCallback, useState, useRef } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';

import { problem, useLibrary } from '@/lib/library';
import { changeSpeed, seek, usePlayback } from '@/lib/playback';
import { BookArt } from '@/ui/book-art';
import { Button } from '@/ui/button';
import { PlaybackToggle } from '@/ui/mini-player';
import { colors, ui } from '@/ui/theme';

function clock(time: number) {
  const hours = Math.floor(time / 3600);
  const minutes = Math.floor((time % 3600) / 60).toString();
  const seconds = Math.floor(time % 60)
    .toString()
    .padStart(2, '0');

  return (hours ? hours.toString() + ':' + minutes.padStart(2, '0') : minutes) + ':' + seconds;
}

export default function Player() {
  const current = usePlayback();
  const book = useLibrary().find((item) => item.id === current?.id && item.state === 'ready');

  useFocusEffect(
    useCallback(() => {
      if (!book) {
        router.dismissTo('/');
      }
    }, [book]),
  );

  if (!current || !book) {
    return null;
  }

  return (
    <ScrollView
      contentContainerStyle={[ui.screen, { flexGrow: 1, justifyContent: 'space-evenly' }]}
    >
      <BookArt title={book.title} cover />
      <Timeline key={book.id} {...current} />
      <View style={{ flexDirection: 'row', justifyContent: 'space-evenly', alignItems: 'center' }}>
        <Jump position={current.position} seeking={current.seeking} delta={-15} />
        <PlaybackToggle {...current} large />
        <Jump position={current.position} seeking={current.seeking} delta={15} />
      </View>
      <SpeedControl speed={current.speed} />
    </ScrollView>
  );
}

function Jump({
  position,
  seeking,
  delta,
}: {
  position: number;
  seeking: boolean;
  delta: -15 | 15;
}) {
  const forward = delta > 0;

  return (
    <Pressable
      style={[ui.target, { opacity: seeking ? 0.4 : 1 }]}
      accessibilityRole="button"
      accessibilityLabel={forward ? 'Forward 15 seconds' : 'Back 15 seconds'}
      accessibilityState={{ disabled: seeking }}
      disabled={seeking}
      android_ripple={{ borderless: true }}
      onPress={() => {
        seek(position + delta).catch(problem);
      }}
    >
      <SymbolView
        name={{
          android: forward ? 'fast_forward' : 'fast_rewind',
          ios: forward ? 'forward.fill' : 'backward.fill',
        }}
        size={28}
        tintColor={colors.ink}
      />
      <Text style={ui.detail}>15 s</Text>
    </Pressable>
  );
}

function SpeedControl({ speed }: { speed: number }) {
  const [visible, setVisible] = useState(false);

  return (
    <View style={{ alignItems: 'center' }}>
      <Button
        variant="secondary"
        title={'Playback speed · ' + speed.toString() + '×'}
        onPress={() => {
          setVisible(true);
        }}
      />
      {visible && (
        <Host colorScheme="light" seedColor={colors.teal} style={{ width: '100%' }}>
          <ModalBottomSheet
            containerColor={colors.surface}
            skipPartiallyExpanded
            onDismissRequest={() => {
              setVisible(false);
            }}
          >
            <Column modifiers={[verticalScroll()]}>
              <RNHostView matchContents={{ vertical: true }}>
                <View style={ui.screen}>
                  <Text style={ui.title} accessibilityRole="header">
                    Playback speed
                  </Text>
                  {[0.75, 1, 1.25, 1.5, 2].map((value) => (
                    <Button
                      key={value}
                      title={value.toString() + (speed === value ? '× · Selected' : '×')}
                      accessibilityLabel={value.toString() + '×'}
                      selected={speed === value}
                      onPress={() => {
                        changeSpeed(value);
                        setVisible(false);
                      }}
                    />
                  ))}
                </View>
              </RNHostView>
            </Column>
          </ModalBottomSheet>
        </Host>
      )}
    </View>
  );
}

function Timeline({
  position,
  duration,
  seeking,
}: {
  position: number;
  duration: number;
  seeking: boolean;
}) {
  const [drag, setDrag] = useState<number>();
  const latest = useRef<number | undefined>(undefined);

  const elapsed = drag ?? position;

  return (
    <View>
      <Text style={[ui.body, { textAlign: 'center', fontVariant: ['tabular-nums'] }]}>
        {clock(Math.max(0, duration - elapsed))} remaining
      </Text>
      <Host style={{ height: 52 }} colorScheme="light" seedColor={colors.teal}>
        <Slider
          colors={{ thumbColor: colors.teal, activeTrackColor: colors.teal }}
          modifiers={[semantics({ contentDescription: 'Book position' })]}
          value={drag ?? position}
          max={duration}
          enabled={!seeking}
          onValueChange={(value) => {
            latest.current = value;
            setDrag(value);
          }}
          onValueChangeFinished={() => {
            if (latest.current !== undefined) {
              seek(latest.current).catch(problem);
              latest.current = undefined;
              setDrag(undefined);
            }
          }}
        />
      </Host>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', flexWrap: 'wrap' }}>
        <Text style={ui.detail} accessibilityLabel={'Elapsed ' + clock(elapsed)}>
          {clock(elapsed)}
        </Text>
        <Text style={ui.detail} accessibilityLabel={'Total ' + clock(duration)}>
          {clock(duration)}
        </Text>
      </View>
    </View>
  );
}
