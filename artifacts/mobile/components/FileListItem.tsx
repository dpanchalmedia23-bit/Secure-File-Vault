import { Feather } from "@expo/vector-icons";
import { formatDistanceToNow } from "date-fns";
import * as Haptics from "expo-haptics";
import { Link } from "expo-router";
import React from "react";
import { Platform, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";

import { useColors } from "@/hooks/useColors";
import type { File } from "@workspace/api-client-react";

interface FileListItemProps {
  file: File;
  index: number;
}

export function FileListItem({ file, index }: FileListItemProps) {
  const colors = useColors();

  const getFileTypeColor = (type: string) => {
    const t = type.toLowerCase();
    if (t === "pdf") return colors.destructive;
    if (t === "docx" || t === "doc") return colors.primary;
    if (t === "xlsx" || t === "xls" || t === "csv") return colors.success;
    if (["png", "jpg", "jpeg", "gif", "svg"].includes(t)) return "#a855f7";
    return colors.mutedForeground;
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "published":
        return colors.success;
      case "pending_approval":
        return colors.info;
      case "archived":
        return colors.warning;
      case "draft":
      default:
        return colors.mutedForeground;
    }
  };

  const formatSize = (bytes: number) => {
    if (bytes === 0) return "0 B";
    const k = 1024;
    const sizes = ["B", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + " " + sizes[i];
  };

  const handlePress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const containerStyle = [
    styles.container,
    { backgroundColor: colors.card, borderColor: colors.border },
  ];

  const inner = (
    <>
      <View
        style={[
          styles.iconContainer,
          { backgroundColor: getFileTypeColor(file.fileType) + "15" },
        ]}
      >
        <Feather
          name="file-text"
          size={24}
          color={getFileTypeColor(file.fileType)}
        />
      </View>

      <View style={styles.content}>
        <Text style={[styles.name, { color: colors.text }]} numberOfLines={1}>
          {file.name}
        </Text>
        <View style={styles.meta}>
          <Text style={[styles.metaText, { color: colors.mutedForeground }]}>
            {file.fileType.toUpperCase()} • {formatSize(file.size)}
          </Text>
          <Text style={[styles.metaText, { color: colors.mutedForeground }]}>
            {formatDistanceToNow(new Date(file.createdAt), { addSuffix: true })}
          </Text>
        </View>
      </View>

      <View
        style={[
          styles.statusBadge,
          { backgroundColor: getStatusColor(file.status) + "20" },
        ]}
      >
        <View
          style={[
            styles.statusDot,
            { backgroundColor: getStatusColor(file.status) },
          ]}
        />
      </View>
    </>
  );

  return (
    <Link href={`/files/${file.id}`} asChild>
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
  meta: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  metaText: {
    fontSize: 12,
  },
  statusBadge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 8,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
});
