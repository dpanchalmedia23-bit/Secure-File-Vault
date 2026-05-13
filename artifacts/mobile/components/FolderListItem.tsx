import { Feather } from "@expo/vector-icons";
import { formatDistanceToNow } from "date-fns";
import * as Haptics from "expo-haptics";
import { Link } from "expo-router";
import React from "react";
import { Platform, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";

import { useColors } from "@/hooks/useColors";
import type { Folder } from "@workspace/api-client-react";

interface FolderListItemProps {
  folder: Folder;
  index: number;
}

export function FolderListItem({ folder, index }: FolderListItemProps) {
  const colors = useColors();

  const handlePress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const containerStyle = [
    styles.container,
    { backgroundColor: colors.card, borderColor: colors.border },
  ];

  const inner = (
    <>
      <View style={[styles.iconContainer, { backgroundColor: colors.muted }]}>
        <Feather name="folder" size={24} color={colors.primary} />
      </View>

      <View style={styles.content}>
        <Text style={[styles.name, { color: colors.text }]} numberOfLines={1}>
          {folder.name}
        </Text>
        <Text style={[styles.metaText, { color: colors.mutedForeground }]}>
          {folder.subfolderCount} folders • {folder.fileCount} files
        </Text>
      </View>

      <Feather name="chevron-right" size={20} color={colors.mutedForeground} />
    </>
  );

  return (
    <Link href={`/folders/${folder.id}`} asChild>
      <TouchableOpacity onPress={handlePress}>
        {Platform.OS === "web" ? (
          <View style={containerStyle}>{inner}</View>
        ) : (
          <Animated.View
            entering={FadeInDown.delay(index * 50).duration(300)}
            style={containerStyle}
          >
            {inner}
          </Animated.View>
        )}
      </TouchableOpacity>
    </Link>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 8,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  content: {
    flex: 1,
  },
  name: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 4,
  },
  metaText: {
    fontSize: 12,
  },
});
