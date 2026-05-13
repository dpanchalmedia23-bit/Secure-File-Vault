import { Feather } from "@expo/vector-icons";
import {
  getListFoldersQueryKey,
  useListFolders,
} from "@workspace/api-client-react";
import * as Haptics from "expo-haptics";
import { Link } from "expo-router";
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

import { FolderListItem } from "@/components/FolderListItem";
import { EmptyState, ErrorState, LoadingState } from "@/components/States";
import { useColors } from "@/hooks/useColors";

export default function FoldersScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();

  const { data, isLoading, isError, error, refetch, isRefetching } = useListFolders(
    {},
    { query: { queryKey: getListFoldersQueryKey({}) } },
  );

  const onRefresh = React.useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    refetch();
  }, [refetch]);

  if (isLoading) return <LoadingState />;
  if (isError)
    return (
      <ErrorState
        message={error?.message || "Failed to load folders"}
        onRetry={refetch}
      />
    );

  const folders = data?.folders || [];

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View
        style={[
          styles.header,
          {
            paddingTop: Platform.OS === "web" ? 67 : insets.top,
          },
        ]}
      >
        <View style={styles.titleRow}>
          <Text style={[styles.title, { color: colors.text }]}>Folders</Text>
          <Link href="/folders/new" asChild>
            <TouchableOpacity
              onPress={() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)}
            >
              <Feather name="folder-plus" size={24} color={colors.primary} />
            </TouchableOpacity>
          </Link>
        </View>
      </View>

      <FlatList
        data={folders}
        keyExtractor={(item) => item.id}
        renderItem={({ item, index }) => (
          <FolderListItem folder={item} index={index} />
        )}
        contentContainerStyle={[
          styles.listContent,
          {
            paddingBottom: Platform.OS === "web" ? 84 : insets.bottom + 16,
          },
        ]}
        refreshControl={
          <RefreshControl
            refreshing={isRefetching}
            onRefresh={onRefresh}
            tintColor={colors.primary}
          />
        }
        ListEmptyComponent={
          <EmptyState
            icon="folder"
            title="No folders found"
            description="Organize your files with folders"
            actionLabel="Create Folder"
            onAction={() => {}}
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
    paddingHorizontal: 16,
    paddingBottom: 8,
  },
  titleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
    height: 48,
  },
  title: {
    fontSize: 24,
    fontWeight: "700",
  },
  listContent: {
    padding: 16,
    flexGrow: 1,
  },
});
