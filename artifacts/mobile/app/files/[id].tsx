import { Feather } from "@expo/vector-icons";
import {
  getGetFileQueryKey,
  getListActivityQueryKey,
  useCreateShare,
  useDeleteFile,
  useGetFile,
  useListActivity,
} from "@workspace/api-client-react";
import { format } from "date-fns";
import * as Haptics from "expo-haptics";
import { useLocalSearchParams, useRouter } from "expo-router";
import React from "react";
import {
  Alert,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ActivityListItem } from "@/components/ActivityListItem";
import { ErrorState, LoadingState } from "@/components/States";
import { useColors } from "@/hooks/useColors";

export default function FileDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();

  const {
    data: file,
    isLoading,
    isError,
    error,
    refetch,
  } = useGetFile(id as string, {
    query: { enabled: !!id, queryKey: getGetFileQueryKey(id as string) },
  });

  const { data: activityData } = useListActivity(
    { fileId: id as string, limit: 5 },
    { query: { enabled: !!id, queryKey: getListActivityQueryKey({ fileId: id }) } },
  );

  const deleteMutation = useDeleteFile();
  const shareMutation = useCreateShare();

  const handleDelete = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    const performDelete = () => {
      deleteMutation.mutate(
        { id: id as string },
        {
          onSuccess: () => {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            router.back();
          },
        },
      );
    };

    if (Platform.OS === "web") {
      if (confirm("Are you sure you want to delete this file?")) {
        performDelete();
      }
    } else {
      Alert.alert("Delete File", "Are you sure you want to delete this file?", [
        { text: "Cancel", style: "cancel" },
        { text: "Delete", style: "destructive", onPress: performDelete },
      ]);
    }
  };

  const handleShare = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    // Stub share action
    Alert.alert("Share", "Sharing feature coming soon");
  };

  if (isLoading) return <LoadingState />;
  if (isError || !file)
    return (
      <ErrorState
        message={error?.message || "File not found"}
        onRetry={refetch}
      />
    );

  const formatSize = (bytes: number) => {
    const k = 1024;
    const sizes = ["B", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + " " + sizes[i];
  };

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={{
        paddingBottom: insets.bottom + 24,
      }}
    >
      <View style={[styles.header, { backgroundColor: colors.card }]}>
        <View style={[styles.iconContainer, { backgroundColor: colors.muted }]}>
          <Feather name="file-text" size={48} color={colors.primary} />
        </View>
        <Text style={[styles.name, { color: colors.text }]}>{file.name}</Text>
        <Text style={[styles.type, { color: colors.mutedForeground }]}>
          {file.fileType.toUpperCase()} • {formatSize(file.size)}
        </Text>

        <View style={styles.actionRow}>
          <TouchableOpacity
            style={[styles.actionButton, { backgroundColor: colors.primary }]}
            onPress={handleShare}
          >
            <Feather name="share-2" size={20} color={colors.primaryForeground} />
            <Text
              style={[styles.actionButtonText, { color: colors.primaryForeground }]}
            >
              Share
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.actionButton, { backgroundColor: colors.muted }]}
            onPress={handleDelete}
          >
            <Feather name="trash-2" size={20} color={colors.destructive} />
            <Text style={[styles.actionButtonText, { color: colors.destructive }]}>
              Delete
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>Details</Text>
        <View
          style={[styles.detailsCard, { backgroundColor: colors.card, borderColor: colors.border }]}
        >
          <DetailRow label="Status" value={file.status.replace("_", " ")} />
          <DetailRow label="Folder" value={file.folderName || "Root"} />
          <DetailRow label="Version" value={`v${file.version}`} />
          <DetailRow label="Uploaded By" value={file.uploadedBy} />
          <DetailRow
            label="Created"
            value={format(new Date(file.createdAt), "MMM d, yyyy")}
          />
          <DetailRow
            label="Last Updated"
            value={format(new Date(file.updatedAt), "MMM d, yyyy")}
          />
        </View>
      </View>

      {file.description && (
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Description
          </Text>
          <View
            style={[styles.detailsCard, { backgroundColor: colors.card, borderColor: colors.border }]}
          >
            <Text style={[styles.description, { color: colors.text }]}>
              {file.description}
            </Text>
          </View>
        </View>
      )}

      {activityData?.activity && activityData.activity.length > 0 && (
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Recent Activity
          </Text>
          {activityData.activity.map((item, index) => (
            <ActivityListItem key={item.id} activity={item} index={index} />
          ))}
        </View>
      )}
    </ScrollView>
  );
}

function DetailRow({ label, value }: { label: string; value: string }) {
  const colors = useColors();
  return (
    <View style={styles.detailRow}>
      <Text style={[styles.detailLabel, { color: colors.mutedForeground }]}>
        {label}
      </Text>
      <Text style={[styles.detailValue, { color: colors.text }]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    alignItems: "center",
    padding: 32,
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
  },
  iconContainer: {
    width: 96,
    height: 96,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
  name: {
    fontSize: 22,
    fontWeight: "700",
    textAlign: "center",
    marginBottom: 4,
  },
  type: {
    fontSize: 14,
    fontWeight: "500",
  },
  actionRow: {
    flexDirection: "row",
    marginTop: 24,
    gap: 12,
  },
  actionButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
    gap: 8,
  },
  actionButtonText: {
    fontSize: 16,
    fontWeight: "600",
  },
  section: {
    marginTop: 24,
    paddingHorizontal: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 12,
  },
  detailsCard: {
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
  },
  detailRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "rgba(255,255,255,0.1)",
  },
  detailLabel: {
    fontSize: 14,
  },
  detailValue: {
    fontSize: 14,
    fontWeight: "600",
    textTransform: "capitalize",
  },
  description: {
    fontSize: 14,
    lineHeight: 22,
  },
});
