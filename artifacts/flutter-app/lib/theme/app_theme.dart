import 'package:flutter/material.dart';

const Color kBackground = Color(0xFF0a0f1e);
const Color kCard = Color(0xFF111827);
const Color kPrimary = Color(0xFF1d6bf3);
const Color kPrimaryLight = Color(0xFF4d8bf5);
const Color kText = Color(0xFFf9fafb);
const Color kTextSecondary = Color(0xFF9ca3af);
const Color kBorder = Color(0xFF1f2937);
const Color kMuted = Color(0xFF1f2937);
const Color kSuccess = Color(0xFF10b981);
const Color kWarning = Color(0xFFf59e0b);
const Color kError = Color(0xFFef4444);
const Color kInfo = Color(0xFF3b82f6);

ThemeData buildDarkTheme() {
  return ThemeData(
    useMaterial3: true,
    brightness: Brightness.dark,
    scaffoldBackgroundColor: kBackground,
    colorScheme: const ColorScheme.dark(
      surface: kBackground,
      primary: kPrimary,
      secondary: kPrimaryLight,
      error: kError,
      onSurface: kText,
      onPrimary: Colors.white,
      surfaceContainerHighest: kCard,
    ),
    appBarTheme: const AppBarTheme(
      backgroundColor: kBackground,
      foregroundColor: kText,
      elevation: 0,
      centerTitle: false,
      titleTextStyle: TextStyle(
        color: kText,
        fontSize: 20,
        fontWeight: FontWeight.w700,
      ),
    ),
    bottomNavigationBarTheme: const BottomNavigationBarThemeData(
      backgroundColor: kCard,
      selectedItemColor: kPrimary,
      unselectedItemColor: kTextSecondary,
      type: BottomNavigationBarType.fixed,
      elevation: 0,
    ),
    cardTheme: CardThemeData(
      color: kCard,
      elevation: 0,
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(12),
        side: const BorderSide(color: kBorder, width: 1),
      ),
    ),
    inputDecorationTheme: InputDecorationTheme(
      filled: true,
      fillColor: kCard,
      border: OutlineInputBorder(
        borderRadius: BorderRadius.circular(10),
        borderSide: const BorderSide(color: kBorder),
      ),
      enabledBorder: OutlineInputBorder(
        borderRadius: BorderRadius.circular(10),
        borderSide: const BorderSide(color: kBorder),
      ),
      focusedBorder: OutlineInputBorder(
        borderRadius: BorderRadius.circular(10),
        borderSide: const BorderSide(color: kPrimary, width: 1.5),
      ),
      hintStyle: const TextStyle(color: kTextSecondary),
      contentPadding:
          const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
    ),
    dividerColor: kBorder,
    textTheme: const TextTheme(
      displayLarge:
          TextStyle(color: kText, fontWeight: FontWeight.w700),
      headlineMedium:
          TextStyle(color: kText, fontWeight: FontWeight.w700),
      titleLarge:
          TextStyle(color: kText, fontWeight: FontWeight.w600),
      titleMedium:
          TextStyle(color: kText, fontWeight: FontWeight.w500),
      bodyLarge: TextStyle(color: kText),
      bodyMedium: TextStyle(color: kText),
      bodySmall: TextStyle(color: kTextSecondary, fontSize: 12),
      labelSmall: TextStyle(color: kTextSecondary),
    ),
    chipTheme: ChipThemeData(
      backgroundColor: kMuted,
      labelStyle: const TextStyle(color: kText, fontSize: 12),
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(6),
      ),
      side: BorderSide.none,
      padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 2),
    ),
  );
}
