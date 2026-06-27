// Monorepo-aware Metro config: watch the workspace root so the bundler resolves
// @camerafirst/ui and @camerafirst/shared-types from the hoisted node_modules.
const { getDefaultConfig } = require('expo/metro-config');
const path = require('node:path');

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

module.exports = config;
