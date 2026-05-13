import { Feather } from "@expo/vector-icons";
import {
  getListActivityQueryKey,
  getGetDashboardStatsQueryKey,
  useGetDashboardStats,
  useListActivity,
} from "@workspace/api-client-react";
import * as Haptics from "expo-haptics";
import { Link } from "expo-router";
import React from "react";
import {
  FlatList,
  Platform,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ActivityListItem } from "@/components/ActivityListItem";
import { StatCard } from "@/components/StatCard";
import { ErrorState, LoadingState } from "@/components/States";
import { useColors } from "@/hooks/useColors";

export default function DashboardScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();

  const statsQuery = useGetDashboardStats({
    query: { queryKey: getGetDashboardStatsQueryKey() },
  });

  const activityQuery = useListActivity(
    { limit: 10 },
    { query: { queryKey: getListActivityQueryKey({ limit: 10 }) } },
  );

  const onRefresh = React.useCallback(async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    await Promise.all([statsQuery.refetch(), activityQuery.refetch()]);
  }, [statsQuery, activityQuery]);

  if (statsQuery.isLoading || activityQuery.isLoading) {
    return <LoadingState />;
  }

  if (statsQuery.isError) {
    return (
      <ErrorState
        message={statsQuery.error?.message || "Failed to load dashboard"}
        onRetry={onRefresh}
      />
    );
  }

  const stats = statsQuery.data;
  const activities = activityQuery.data?.activity || [];

  const formatStorage = (bytes: number) => {
    const gb = bytes / (1024 * 1024 * 1024);
    return gb.toFixed(1) + " GB";
  };

  const renderHeader = () => (
    <View style={styles.header}>
      <View style={styles.titleRow}>
        <Text style={[styles.title, { color: colors.text }]}>Dashboard</Text>
        <Link href="/files/new" asChild>
          <TouchableOpacity
            style={[styles.addButton, { backgroundColor: colors.primary }]}
            onPress={() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)}
          >
            <Feather name="plus" size={24} color={colors.primaryForeground} />
          </TouchableOpacity>
        </Link>
      </View>

      <View style={styles.statsGrid}>
        <StatCard
          label="Total Files"
          value={stats?.totalFiles || 0}
          icon="file"
          color={colors.primary}
          index={0}
        />
        <StatCard
          label="Approvals"
          value={stats?.pendingApprovals || 0}
          icon="check-circle"
          color={colors.warning}
          index={1}
        />
        <StatCard
          label="Folders"
          value={stats?.totalFolders || 0}
          icon="folder"
          color={colors.info}
          index={2}
        />
        <StatCard
          label="Storage"
          value={formatStorage(stats?.storageUsedBytes || 0)}
          icon="hard-drive"
          color={colors.success}
          index={3}
        />
      </View>

      <Text style={[styles.sectionTitle, { color: colors.text }]}>
        Recent Activity
      </Text>
    </View>
  );

  return (
    <FlatList
      data={activities}
      keyExtractor={(item) => item.id}
      renderItem={({ item, index }) => (
        <ActivityListItem activity={item} index={index} />
      )}
      ListHeaderComponent={renderHeader}
      contentContainerStyle={[
        styles.listContent,
        {
          paddingTop: Platform.OS === "web" ? 67 : 0,
          paddingBottom: Platform.OS === "web" ? 84 : insets.bottom + 16,
        },
      ]}
      refreshControl={
        <RefreshControl
          refreshing={statsQuery.isRefetching || activityQuery.isRefetching}
          onRefresh={onRefresh}
          tintColor={colors.primary}
        />
      }
    />
  );
}

const styles = StyleSheet.create({
  listContent: {
    padding: 16,
  },
  header: {
    marginBottom: 8,
  },
  titleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: "700",
  },
  addButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
  },
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "600",
    marginBottom: 16,
  },
});
