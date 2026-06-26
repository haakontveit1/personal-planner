// Root layout — database init, gesture/safe-area providers, and screen registry.

import { useEffect, useState } from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { Stack } from 'expo-router';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';

import { openDatabase } from '@/lib/data/database';
import { Colors } from '@/constants/theme';

export default function RootLayout() {
  const [dbReady, setDbReady] = useState(false);

  useEffect(() => {
    openDatabase()
      .then(() => setDbReady(true))
      .catch((err) => {
        console.error('[db] Failed to open database:', err);
        setDbReady(true);
      });
  }, []);

  if (!dbReady) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator color={Colors.accent} size="large" />
      </View>
    );
  }

  return (
    <GestureHandlerRootView style={styles.root}>
      <SafeAreaProvider>
        <StatusBar style="light" />
        <Stack
          screenOptions={{
            headerStyle: { backgroundColor: Colors.background },
            headerTintColor: Colors.textPrimary,
            headerTitleStyle: { fontWeight: '600' },
            contentStyle: { backgroundColor: Colors.background },
            animation: 'fade',
          }}
        >
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="task/[id]"  options={{ title: 'Task',     presentation: 'card' }} />
          <Stack.Screen name="task/new"   options={{ title: 'New Task', presentation: 'modal' }} />
          <Stack.Screen name="work/index"      options={{ title: 'Work',       headerShown: false }} />
          <Stack.Screen name="afterwork/index" options={{ title: 'Afterwork',  headerShown: false }} />
          <Stack.Screen name="growth/braindump" options={{ title: 'Brain Dump', headerShown: false }} />
          <Stack.Screen name="growth/journal"   options={{ title: 'Journal',    headerShown: false }} />
          <Stack.Screen name="growth/planner"   options={{ title: 'Planner',    headerShown: false }} />
        </Stack>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  loading: {
    flex: 1,
    backgroundColor: Colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
