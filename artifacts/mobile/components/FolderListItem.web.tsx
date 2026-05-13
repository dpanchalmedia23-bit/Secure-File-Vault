import { Feather } from "@expo/vector-icons";
import { Link } from "expo-router";
import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

import { useColors } from "@/hooks/useColors";
import type { Folder } from "@workspace/api-client-react";

interface FolderListItemProps {
  folder: Folder;
  index: number;
}

export function FolderListItem({ folder }: FolderListItemProps) {
  const colors = useColors();

  return (
    <Link href={`/folders/${folder.id}`} asChild>
      <TouchableOpacity>
        <View
          style={[
            styles.container,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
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
        </View>
      </TouchableOpacity>
    </Link>
  );
}

const styles = StyleSheet.create({
  container: { flexDirection: "row", alignItems: "center", padding: 12, borderRadius: 12, borderWidth: 1, marginBottom: 8 },
  iconContainer: { width: 48, height: 48, borderRadius: 8, alignItems: "center", justifyContent: "center", marginRight: 12 },
  content: { flex: 1 },
  name: { fontSize: 16, fontWeight: "600", marginBottom: 4 },
  metaText: { fontSize: 12 },
});
