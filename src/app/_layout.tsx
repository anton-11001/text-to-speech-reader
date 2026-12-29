import { Tabs } from 'expo-router';
import { useEffect } from 'react';

import { watchPlayback } from '@/lib/playback';
import { startWorker } from '@/lib/queue';

export default function Layout() {
  useEffect(startWorker, []);
  useEffect(watchPlayback, []);

  return (
    <Tabs
      screenOptions={{
        tabBarIconStyle: { display: 'none' },
        tabBarLabelPosition: 'beside-icon',
        tabBarLabelStyle: { fontSize: 15, marginStart: 0, marginEnd: 0 },
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Library' }} />
      <Tabs.Screen name="player" options={{ title: 'Player' }} />
      <Tabs.Screen name="settings" options={{ title: 'Settings' }} />
    </Tabs>
  );
}
