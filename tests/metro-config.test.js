const metroConfig = require('../metro.config');

describe('Metro web configuration', () => {
  test('supports the Expo SQLite WebAssembly asset', () => {
    expect(metroConfig.resolver.assetExts).toContain('wasm');
  });

  test('isolates web responses for SharedArrayBuffer', () => {
    const middleware = jest.fn();
    const next = jest.fn();
    const request = {};
    const response = { setHeader: jest.fn() };

    const enhancedMiddleware = metroConfig.server.enhanceMiddleware(middleware);
    enhancedMiddleware(request, response, next);

    expect(response.setHeader).toHaveBeenCalledWith(
      'Cross-Origin-Embedder-Policy',
      'credentialless'
    );
    expect(response.setHeader).toHaveBeenCalledWith('Cross-Origin-Opener-Policy', 'same-origin');
    expect(middleware).toHaveBeenCalledWith(request, response, next);
  });
});
