import { Feather } from "@expo/vector-icons";
import {
  getSearchAssetsQueryKey,
  useSearchAssets,
} from "@workspace/api-client-react";
import * as Haptics from "expo-haptics";
import React, { useState } from "react";
import {
  FlatList,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { FileListItem } from "@/components/FileListItem";
import { FolderListItem } from "@/components/FolderListItem";
import { EmptyState, ErrorState, LoadingState } from "@/components/States";
import { useColors } from "@/hooks/useColors";

export default function SearchScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const [q, setQ] = useState("");

  const { data, isLoading, isError, error, refetch } = useSearchAssets(
    { q },
    { query: { queryKey: getSearchAssetsQueryKey({ q }), enabled: q.length > 2 } },
  );

  const results = React.useMemo(() => {
    if (!data) return [];
    return [
      ...data.folders.map((f) => ({ ...f, _type: "folder" as const })),
      ...data.files.map((f) => ({ ...f, _type: "file" as const })),
    ];
  }, [data]);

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
        <Text style={[styles.title, { color: colors.text }]}>Search</Text>

        <View
          style={[
            styles.searchBar,
            { backgroundColor: colors.muted, borderColor: colors.border },
          ]}
        >
          <Feather name="search" size={18} color={colors.mutedForeground} />
          <TextInput
            placeholder="Search Vault..."
            placeholderTextColor={colors.mutedForeground}
            style={[styles.searchInput, { color: colors.text }]}
            value={q}
            onChangeText={setQ}
            autoFocus
          />
          {q.length > 0 && (
            <TouchableOpacity onPress={() => setQ("")}>
              <Feather name="x" size={18} color={colors.mutedForeground} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {q.length > 2 ? (
        isLoading ? (
          <LoadingState />
        ) : isError ? (
          <ErrorState
            message={error?.message || "Search failed"}
            onRetry={refetch}
          />
        ) : (
          <FlatList
            data={results}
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
                paddingBottom: Platform.OS === "web" ? 84 : insets.bottom + 16,
              },
            ]}
            ListEmptyComponent={
              <EmptyState
                icon="search"
                title="No results found"
                description={`We couldn't find anything matching "${q}"`}
              />
            }
          />
        )
      ) : (
        <View style={styles.center}>
          <Feather name="search" size={64} color={colors.muted} />
          <Text style={[styles.promptText, { color: colors.mutedForeground }]}>
            Search for files and folders
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: "700",
    marginBottom: 16,
    height: 48,
    textAlignVertical: "center",
    lineHeight: 48,
  },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    height: 44,
    borderRadius: 10,
    borderWidth: 1,
  },
  searchInput: {
    flex: 1,
    marginLeft: 8,
    fontSize: 16,
    padding: 0,
  },
  listContent: {
    padding: 16,
    flexGrow: 1,
  },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingBottom: 100,
  },
  promptText: {
    fontSize: 16,
    marginTop: 16,
    textAlign: "center",
  },
});
