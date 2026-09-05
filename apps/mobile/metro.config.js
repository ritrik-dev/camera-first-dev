// Monorepo-aware Metro config: watch the workspace root so the bundler resolves
// @camerafirst/ui and @camerafirst/shared-types from the hoisted node_modules.
const { getDefaultConfig } = require('expo/metro-config');
const path = require('node:path');
const fs = require('node:fs');

const projectRoot = __dirname;
const workspaceRoot = path.resolve(projectRoot, '../..');

const config = getDefaultConfig(projectRoot);

config.watchFolders = [workspaceRoot];
config.resolver.nodeModulesPaths = [
  path.resolve(projectRoot, 'node_modules'),
  path.resolve(workspaceRoot, 'node_modules'),
];
// Prefer the root copy of React/React Native to avoid duplicate-instance errors.
config.resolver.disableHierarchicalLookup = false;
// Clerk v3 (@clerk/expo, @clerk/react) ships subpath entries via the package
// `exports` field (e.g. @clerk/react/internal). Metro only honors those when
// package-exports resolution is enabled.
config.resolver.unstable_enablePackageExports = true;

// With package exports on, Metro follows Node's stricter extension semantics and
// stops remapping NodeNext-style `.js` import specifiers to their `.ts` source.
// The local @camerafirst/* packages are TS source that import with `.js` (e.g.
// './theme/index.js'). For those relative specifiers, resolve straight to the
// TS/TSX source on disk; everything else uses Metro's default resolver.
const sourceExtsForShim = ['ts', 'tsx', 'js', 'jsx'];
config.resolver.resolveRequest = (context, moduleName, platform) => {
  if (moduleName.startsWith('.') && moduleName.endsWith('.js')) {
    const base = path.resolve(path.dirname(context.originModulePath), moduleName.replace(/\.js$/, ''));
    for (const ext of sourceExtsForShim) {
      const asFile = `${base}.${ext}`;
      if (fs.existsSync(asFile)) return { type: 'sourceFile', filePath: asFile };
      const asIndex = path.join(base, `index.${ext}`);
      if (fs.existsSync(asIndex)) return { type: 'sourceFile', filePath: asIndex };
    }
  }
  return context.resolveRequest(context, moduleName, platform);
};

module.exports = config;
