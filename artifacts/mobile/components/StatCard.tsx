import { Feather } from "@expo/vector-icons";
import React from "react";
import { Platform, StyleSheet, Text, View } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";

import { useColors } from "@/hooks/useColors";

interface StatCardProps {
  label: string;
  value: string | number;
  icon: keyof typeof Feather.glyphMap;
  color?: string;
  index?: number;
}

export function StatCard({ label, value, icon, color, index = 0 }: StatCardProps) {
  const colors = useColors();
  const cardStyle = [styles.card, { backgroundColor: colors.card, borderColor: colors.border }];

  const inner = (
    <>
      <View style={styles.header}>
        <View
          style={[
            styles.iconContainer,
            { backgroundColor: color ? color + "20" : colors.muted },
          ]}
        >
          <Feather name={icon} size={20} color={color || colors.primary} />
        </View>
      </View>
      <Text style={[styles.value, { color: colors.text }]}>{value}</Text>
      <Text style={[styles.label, { color: colors.mutedForeground }]}>{label}</Text>
    </>
  );

  if (Platform.OS === "web") {
    return <View style={cardStyle}>{inner}</View>;
  }

  return (
    <Animated.View
      entering={FadeInDown.delay(index * 100).duration(400)}
      style={cardStyle}
    >
      {inner}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    minWidth: "45%",
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 12,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 12,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  value: {
    fontSize: 24,
    fontWeight: "700",
  },
  label: {
    fontSize: 12,
    fontWeight: "500",
    marginTop: 4,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
});
