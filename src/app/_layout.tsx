import { router, Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SymbolView } from 'expo-symbols';
import { useEffect } from 'react';
import { Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useLibrary } from '@/lib/library';
import { watchPlayback } from '@/lib/playback';
import { startWorker } from '@/lib/queue';
import { MiniPlayer } from '@/ui/mini-player';
import { colors, ui } from '@/ui/theme';

function LibraryActions() {
  const hasAudio = useLibrary().some((book) => book.state === 'ready');

  return (
    <View style={ui.actions}>
      {hasAudio && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Recordings"
          onPress={() => {
            router.navigate('/recordings');
          }}
          android_ripple={{ borderless: true }}
          style={ui.target}
        >
          <Text style={[ui.body, { color: colors.teal, fontWeight: '600' }]}>Recordings</Text>
        </Pressable>
      )}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Settings"
        onPress={() => {
          router.navigate('/settings');
        }}
        android_ripple={{ borderless: true }}
        style={ui.target}
      >
        <SymbolView name={{ android: 'settings', ios: 'gearshape' }} tintColor={colors.ink} />
      </Pressable>
    </View>
  );
}

export default function Layout() {
  useEffect(startWorker, []);
  useEffect(watchPlayback, []);

  return (
    <SafeAreaView edges={['bottom']} style={{ flex: 1, backgroundColor: colors.background }}>
      <StatusBar style="dark" />
      <View style={{ flex: 1 }}>
        <Stack
          screenOptions={{
            headerStyle: { backgroundColor: colors.background },
            headerTintColor: colors.ink,
            headerShadowVisible: false,
            contentStyle: { backgroundColor: colors.background },
          }}
        >
          <Stack.Screen
            name="index"
            options={{ title: 'Library', headerRight: () => <LibraryActions /> }}
          />
          <Stack.Screen name="player" options={{ title: 'Player' }} />
          <Stack.Screen name="recordings" options={{ title: 'Recordings' }} />
          <Stack.Screen name="settings" options={{ title: 'Settings' }} />
        </Stack>
      </View>
      <MiniPlayer />
    </SafeAreaView>
  );
}
