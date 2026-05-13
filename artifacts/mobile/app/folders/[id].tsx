import { Feather } from "@expo/vector-icons";
import {
  getGetFolderQueryKey,
  useGetFolder,
} from "@workspace/api-client-react";
import * as Haptics from "expo-haptics";
import { useLocalSearchParams, useRouter } from "expo-router";
import React from "react";
import {
  FlatList,
  Platform,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { FileListItem } from "@/components/FileListItem";
import { FolderListItem } from "@/components/FolderListItem";
import { EmptyState, ErrorState, LoadingState } from "@/components/States";
import { useColors } from "@/hooks/useColors";

export default function FolderDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();

  const { data, isLoading, isError, error, refetch, isRefetching } = useGetFolder(
    id as string,
    { query: { enabled: !!id, queryKey: getGetFolderQueryKey(id as string) } },
  );

  const onRefresh = React.useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    refetch();
  }, [refetch]);

  if (isLoading) return <LoadingState />;
  if (isError || !data)
    return (
      <ErrorState
        message={error?.message || "Folder not found"}
        onRetry={refetch}
      />
    );

  const items = [
    ...data.subfolders.map((f) => ({ ...f, _type: "folder" as const })),
    ...data.files.map((f) => ({ ...f, _type: "file" as const })),
  ];

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <FlatList
        data={items}
        keyExtractor={(item) => item.id}
        renderItem={({ item, index }) =>
          item._type === "folder" ? (
            <FolderListItem folder={item as any} index={index} />
          ) : (
            <FileListItem file={item as any} index={index} />
          )
        }
        contentContainerStyle={[
          styles.listContent,
          {
            paddingBottom: insets.bottom + 16,
          },
        ]}
        refreshControl={
          <RefreshControl
            refreshing={isRefetching}
            onRefresh={onRefresh}
            tintColor={colors.primary}
          />
        }
        ListHeaderComponent={
          <View style={styles.header}>
            <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
              {data.parentName ? `In ${data.parentName}` : "Root Folder"}
            </Text>
            <Text style={[styles.title, { color: colors.text }]}>{data.name}</Text>
          </View>
        }
        ListEmptyComponent={
          <EmptyState
            icon="folder"
            title="Folder is empty"
            description="There are no files or folders here"
          />
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    padding: 24,
    paddingTop: 16,
  },
  subtitle: {
    fontSize: 14,
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: 1,
    marginBottom: 4,
  },
  title: {
    fontSize: 32,
    fontWeight: "700",
  },
  listContent: {
    paddingHorizontal: 16,
    flexGrow: 1,
  },
});
