import { Host, Slider } from '@expo/ui/jetpack-compose';
import { semantics } from '@expo/ui/jetpack-compose/modifiers';
import { useState, useRef } from 'react';
import { Button, ScrollView, Text, View } from 'react-native';

import { problem, useLibrary } from '@/lib/library';
import { changeSpeed, seek, toggle, usePlayback } from '@/lib/playback';

function clock(time: number) {
  return (
    Math.floor(time / 60).toString() +
    ':' +
    Math.floor(time % 60)
      .toString()
      .padStart(2, '0')
  );
}

export default function Player() {
  const current = usePlayback();
  const book = useLibrary().find((item) => item.id === current?.id);

  if (!current || !book) {
    return <Text style={{ padding: 24 }}>Choose a finished recording in Library.</Text>;
  }

  return (
    <ScrollView contentContainerStyle={{ padding: 24, gap: 18 }}>
      <Text style={{ fontSize: 24, fontWeight: '600' }}>{book.title}</Text>
      <Timeline key={book.id} {...current} />
      <View style={{ flexDirection: 'row', gap: 12 }}>
        {[-15, 15].map((delta) => (
          <Button
            key={delta}
            title={delta > 0 ? '+15 s' : '−15 s'}
            disabled={current.seeking}
            onPress={() => {
              seek(current.position + delta).catch(problem);
            }}
          />
        ))}
      </View>
      <Button
        title={current.playing ? 'Pause' : current.position >= current.duration ? 'Replay' : 'Play'}
        onPress={toggle}
        disabled={current.seeking}
      />
      <Text>Playback speed</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {[0.75, 1, 1.25, 1.5, 2].map((value) => (
          <Button
            key={value}
            title={value.toString() + '×'}
            disabled={current.speed === value}
            onPress={() => {
              changeSpeed(value);
            }}
          />
        ))}
      </View>
    </ScrollView>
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

  return (
    <>
      <Text style={{ fontVariant: ['tabular-nums'] }}>
        {clock(drag ?? position)} / {clock(duration)}
      </Text>
      <Host style={{ height: 52 }}>
        <Slider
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
    </>
  );
}
