import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
  useFonts,
} from "@expo-google-fonts/inter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import React, { useEffect } from "react";
import { Platform } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { setBaseUrl } from "@workspace/api-client-react";

import { ErrorBoundary } from "@/components/ErrorBoundary";
import { useColors } from "@/hooks/useColors";

setBaseUrl(`https://${process.env.EXPO_PUBLIC_DOMAIN}`);

// Prevent the splash screen from auto-hiding before asset loading is complete.
SplashScreen.preventAutoHideAsync();

const queryClient = new QueryClient();

function RootLayoutNav() {
  const colors = useColors();
  return (
    <Stack
      screenOptions={{
        headerBackTitle: "Back",
        headerStyle: { backgroundColor: colors.background },
        headerTintColor: colors.text,
        headerTitleStyle: { fontWeight: "bold" },
      }}
    >
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="files/[id]" options={{ title: "File Details" }} />
      <Stack.Screen name="files/new" options={{ title: "New File", presentation: "modal" }} />
      <Stack.Screen name="folders/[id]" options={{ title: "Folder" }} />
      <Stack.Screen name="folders/new" options={{ title: "New Folder", presentation: "modal" }} />
      <Stack.Screen name="approvals/[id]" options={{ title: "Approval Request" }} />
      <Stack.Screen name="approvals/new" options={{ title: "Request Approval", presentation: "modal" }} />
    </Stack>
  );
}

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
  });

  useEffect(() => {
    if (fontsLoaded || fontError) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded, fontError]);

  if (!fontsLoaded && !fontError) return null;

  const nav = <RootLayoutNav />;
  const withKeyboard =
    Platform.OS !== "web"
      ? React.createElement(
          require("react-native-keyboard-controller").KeyboardProvider,
          null,
          nav,
        )
      : nav;

  return (
    <SafeAreaProvider>
      <ErrorBoundary
        onError={(error, stack) => {
          console.error("[ErrorBoundary] PRIMARY CRASH:", error.message);
          console.error("[ErrorBoundary] Stack:", stack?.slice(0, 500));
        }}
      >
        <QueryClientProvider client={queryClient}>
          <GestureHandlerRootView>{withKeyboard}</GestureHandlerRootView>
        </QueryClientProvider>
      </ErrorBoundary>
    </SafeAreaProvider>
  );
}
