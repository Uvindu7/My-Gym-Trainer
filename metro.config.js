const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Add support for wasm files if required by expo packages on web
config.resolver.assetExts.push('wasm');

module.exports = config;
