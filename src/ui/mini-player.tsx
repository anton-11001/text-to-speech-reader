import { router, usePathname } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { Pressable, Text, View } from 'react-native';

import { useLibrary } from '@/lib/library';
import { toggle, usePlayback } from '@/lib/playback';

import { colors, ui } from './theme';

export function PlaybackToggle({
  playing,
  seeking,
  position,
  duration,
  large = false,
}: NonNullable<ReturnType<typeof usePlayback>> & { large?: boolean }) {
  const finished = position >= duration;
  const label = playing ? 'Pause' : finished ? 'Replay' : 'Play';
  const size = large ? 80 : 48;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      disabled={seeking}
      accessibilityState={{ disabled: seeking }}
      onPress={toggle}
      android_ripple={{ color: '#ffffff30' }}
      style={[
        ui.target,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          overflow: 'hidden',
          backgroundColor: seeking ? colors.slate : colors.teal,
        },
      ]}
    >
      <SymbolView
        name={{
          android: playing ? 'pause' : finished ? 'replay' : 'play_arrow',
          ios: playing ? 'pause.fill' : finished ? 'arrow.counterclockwise' : 'play.fill',
        }}
        size={large ? 40 : 28}
        tintColor={colors.surface}
      />
    </Pressable>
  );
}

export function MiniPlayer() {
  const path = usePathname();
  const current = usePlayback();
  const book = useLibrary().find((item) => item.id === current?.id && item.state === 'ready');

  if (!current || !book || path === '/player') {
    return null;
  }

  const fraction = current.position / current.duration;
  const percent = Math.floor(fraction * 100).toString() + '%';

  return (
    <View style={{ backgroundColor: colors.surface }}>
      <View aria-hidden style={{ height: 4, flexDirection: 'row', backgroundColor: '#096B6820' }}>
        <View style={{ flex: fraction, backgroundColor: colors.teal }} />
      </View>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          paddingHorizontal: 16,
          paddingVertical: 8,
          gap: 8,
        }}
      >
        <Pressable
          style={{ flex: 1, minHeight: 48, justifyContent: 'center' }}
          accessibilityRole="button"
          accessibilityLabel={'Open player for ' + book.title + ', ' + percent + ' listened'}
          onPress={() => {
            router.navigate('/player');
          }}
        >
          <Text numberOfLines={1} style={[ui.body, { fontWeight: '600' }]}>
            {book.title}
          </Text>
          <Text style={ui.detail}>{percent} listened</Text>
        </Pressable>
        <PlaybackToggle {...current} />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Recordings"
          accessibilityState={{ selected: path === '/recordings' }}
          style={ui.target}
          android_ripple={{ borderless: true }}
          onPress={() => {
            if (path !== '/recordings') {
              router.navigate('/recordings');
            }
          }}
        >
          <SymbolView
            name={{ android: 'queue_music', ios: 'music.note.list' }}
            tintColor={path === '/recordings' ? colors.teal : colors.ink}
            size={28}
          />
        </Pressable>
      </View>
    </View>
  );
}
