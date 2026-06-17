module.exports = function (api) {
  api.cache(true);
  return {
    presets: ['babel-preset-expo'],
    // Reanimated's plugin must come last in the plugins list.
    plugins: ['react-native-reanimated/plugin'],
  };
};
