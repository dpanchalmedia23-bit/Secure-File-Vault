import { Feather } from "@expo/vector-icons";
import {
  getListApprovalsQueryKey,
  useListApprovals,
} from "@workspace/api-client-react";
import * as Haptics from "expo-haptics";
import { Link } from "expo-router";
import React, { useState } from "react";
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

import { ApprovalListItem } from "@/components/ApprovalListItem";
import { EmptyState, ErrorState, LoadingState } from "@/components/States";
import { useColors } from "@/hooks/useColors";

const STATUS_FILTERS = [
  { label: "All", value: undefined },
  { label: "Pending", value: "pending" },
  { label: "Approved", value: "approved" },
  { label: "Rejected", value: "rejected" },
] as const;

export default function ApprovalsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const [filter, setFilter] = useState<(typeof STATUS_FILTERS)[number]["value"]>(
    undefined,
  );

  const { data, isLoading, isError, error, refetch, isRefetching } = useListApprovals(
    { status: filter as any },
    { query: { queryKey: getListApprovalsQueryKey({ status: filter as any }) } },
  );

  const onRefresh = React.useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    refetch();
  }, [refetch]);

  if (isLoading) return <LoadingState />;
  if (isError)
    return (
      <ErrorState
        message={error?.message || "Failed to load approvals"}
        onRetry={refetch}
      />
    );

  const approvals = data?.approvals || [];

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
          <Text style={[styles.title, { color: colors.text }]}>Approvals</Text>
          <Link href="/approvals/new" asChild>
            <TouchableOpacity
              onPress={() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)}
            >
              <Feather name="send" size={24} color={colors.primary} />
            </TouchableOpacity>
          </Link>
        </View>

        <View style={styles.filters}>
          {STATUS_FILTERS.map((item) => (
            <TouchableOpacity
              key={item.label}
              style={[
                styles.filterChip,
                {
                  backgroundColor: filter === item.value ? colors.primary : colors.muted,
                },
              ]}
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                setFilter(item.value);
              }}
            >
              <Text
                style={[
                  styles.filterText,
                  {
                    color:
                      filter === item.value
                        ? colors.primaryForeground
                        : colors.mutedForeground,
                  },
                ]}
              >
                {item.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <FlatList
        data={approvals}
        keyExtractor={(item) => item.id}
        renderItem={({ item, index }) => (
          <ApprovalListItem approval={item} index={index} />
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
            icon="check-circle"
            title="No approvals found"
            description="You don't have any pending approval requests"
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
  filters: {
    flexDirection: "row",
    marginBottom: 8,
  },
  filterChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    marginRight: 8,
  },
  filterText: {
    fontSize: 12,
    fontWeight: "600",
  },
  listContent: {
    padding: 16,
    flexGrow: 1,
  },
});
