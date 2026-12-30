// Etiqueta dinámicamente el nombre visible en Expo Go ("Recently Opened")
// según la red de entrada (Wi-Fi local vs Tailscale), manteniendo intacto
// `slug: "trazzo"` para que ambos accesos compartan la misma base SQLite.
try {
  const expoPkgPath = require.resolve('expo/package.json');
  const manifestMiddlewarePath = require.resolve(
    '@expo/cli/build/src/start/server/middleware/ManifestMiddleware.js',
    { paths: [expoPkgPath, process.cwd()] }
  );
  const mod = require(manifestMiddlewarePath);
  const proto = mod && mod.ManifestMiddleware && mod.ManifestMiddleware.prototype;

  if (proto && typeof proto._resolveProjectSettingsAsync === 'function') {
    const originalResolve = proto._resolveProjectSettingsAsync;
    proto._resolveProjectSettingsAsync = async function patchedResolve(requestOptions) {
      const result = await originalResolve.call(this, requestOptions);
      const host = String((requestOptions && requestOptions.hostname) || '');
      let suffix = '';
      if (host.startsWith('100.')) {
        suffix = ' (Tailscale)';
      } else if (host.startsWith('192.168.')) {
        suffix = ' (Wi-Fi)';
      }
      if (suffix && result && result.exp) {
        result.exp = {
          ...result.exp,
          name: `Trazzo${suffix}`,
        };
      }
      return result;
    };
  }
} catch {
  // Si en una actualización futura cambia la ruta interna, usa "Trazzo" normal.
}
