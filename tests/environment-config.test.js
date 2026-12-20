const appConfig = require('../app.json');
const packageConfig = require('../package.json');

describe('development environment contract', () => {
  test('uses the stable application identity', () => {
    expect(appConfig.expo).toMatchObject({
      name: 'Text-to-Speech Reader',
      slug: 'text-to-speech-reader',
      scheme: 'ttsreader',
    });
  });

  test('uses Expo Router and a custom development client', () => {
    expect(packageConfig.main).toBe('expo-router/entry');
    expect(packageConfig.dependencies).toEqual(
      expect.objectContaining({
        expo: expect.stringMatching(/^~58\./),
        'expo-dev-client': expect.any(String),
        'expo-router': expect.any(String),
      })
    );
  });

  test('keeps deterministic verification commands available', () => {
    expect(packageConfig.scripts).toEqual(
      expect.objectContaining({
        typecheck: 'tsc --noEmit',
        lint: 'expo lint --max-warnings 0',
        test: 'jest --runInBand',
        'dependencies:check': 'expo install --check',
      })
    );
  });
});
