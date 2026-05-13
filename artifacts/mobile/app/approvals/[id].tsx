import { Feather } from "@expo/vector-icons";
import {
  getGetApprovalQueryKey,
  getListApprovalsQueryKey,
  useGetApproval,
  useUpdateApproval,
} from "@workspace/api-client-react";
import { format } from "date-fns";
import * as Haptics from "expo-haptics";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useState } from "react";
import {
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useQueryClient } from "@tanstack/react-query";

import { ErrorState, LoadingState } from "@/components/States";
import { useColors } from "@/hooks/useColors";

export default function ApprovalDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const queryClient = useQueryClient();

  const [comment, setComment] = useState("");

  const {
    data: approval,
    isLoading,
    isError,
    error,
    refetch,
  } = useGetApproval(id as string, {
    query: { enabled: !!id, queryKey: getGetApprovalQueryKey(id as string) },
  });

  const updateMutation = useUpdateApproval();

  const handleUpdate = (status: "approved" | "rejected") => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    updateMutation.mutate(
      {
        id: id as string,
        data: {
          status,
          comments: comment,
          approverId: "current-user-id", // In real app, this would be from auth
        },
      },
      {
        onSuccess: () => {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          queryClient.invalidateQueries({ queryKey: getListApprovalsQueryKey() });
          router.back();
        },
      },
    );
  };

  if (isLoading) return <LoadingState />;
  if (isError || !approval)
    return (
      <ErrorState
        message={error?.message || "Approval request not found"}
        onRetry={refetch}
      />
    );

  const getStatusColor = (status: string) => {
    switch (status) {
      case "approved":
        return colors.success;
      case "rejected":
        return colors.destructive;
      case "pending":
        return colors.warning;
      default:
        return colors.mutedForeground;
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={{ paddingBottom: insets.bottom + 24 }}>
        <View style={[styles.header, { backgroundColor: colors.card }]}>
          <View
            style={[
              styles.statusBadge,
              { backgroundColor: getStatusColor(approval.status) + "20" },
            ]}
          >
            <Text
              style={[
                styles.statusText,
                { color: getStatusColor(approval.status) },
              ]}
            >
              {approval.status.toUpperCase()}
            </Text>
          </View>
          <Text style={[styles.title, { color: colors.text }]}>
            {approval.title}
          </Text>
          <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
            Requested for {approval.fileName}
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Request Information
          </Text>
          <View
            style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}
          >
            <InfoRow label="Requested By" value={approval.requestedByName} />
            <InfoRow
              label="Date Requested"
              value={format(new Date(approval.createdAt), "MMM d, yyyy")}
            />
            {approval.dueDate && (
              <InfoRow
                label="Due Date"
                value={format(new Date(approval.dueDate), "MMM d, yyyy")}
              />
            )}
          </View>
        </View>

        {approval.description && (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              Description
            </Text>
            <View
              style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}
            >
              <Text style={[styles.description, { color: colors.text }]}>
                {approval.description}
              </Text>
            </View>
          </View>
        )}

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Approvers
          </Text>
          {approval.approvers.map((approver) => (
            <View
              key={approver.userId}
              style={[
                styles.approverRow,
                { backgroundColor: colors.card, borderColor: colors.border },
              ]}
            >
              <View style={styles.approverInfo}>
                <View style={[styles.avatar, { backgroundColor: colors.muted }]}>
                  <Feather name="user" size={16} color={colors.mutedForeground} />
                </View>
                <Text style={[styles.approverName, { color: colors.text }]}>
                  {approver.name}
                </Text>
              </View>
              <View
                style={[
                  styles.approverStatus,
                  { backgroundColor: getStatusColor(approver.status) + "15" },
                ]}
              >
                <Text
                  style={[
                    styles.approverStatusText,
                    { color: getStatusColor(approver.status) },
                  ]}
                >
                  {approver.status}
                </Text>
              </View>
            </View>
          ))}
        </View>

        {approval.status === "pending" && (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              Your Response
            </Text>
            <TextInput
              style={[
                styles.commentInput,
                {
                  backgroundColor: colors.card,
                  color: colors.text,
                  borderColor: colors.border,
                },
              ]}
              placeholder="Add a comment (optional)..."
              placeholderTextColor={colors.mutedForeground}
              multiline
              value={comment}
              onChangeText={setComment}
            />
            <View style={styles.actionRow}>
              <TouchableOpacity
                style={[styles.rejectButton, { borderColor: colors.destructive }]}
                onPress={() => handleUpdate("rejected")}
                disabled={updateMutation.isPending}
              >
                <Text
                  style={[styles.rejectButtonText, { color: colors.destructive }]}
                >
                  Reject
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.approveButton, { backgroundColor: colors.success }]}
                onPress={() => handleUpdate("approved")}
                disabled={updateMutation.isPending}
              >
                <Text
                  style={[
                    styles.approveButtonText,
                    { color: colors.primaryForeground },
                  ]}
                >
                  Approve
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  const colors = useColors();
  return (
    <View style={styles.infoRow}>
      <Text style={[styles.infoLabel, { color: colors.mutedForeground }]}>
        {label}
      </Text>
      <Text style={[styles.infoValue, { color: colors.text }]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    padding: 24,
    alignItems: "center",
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    marginBottom: 16,
  },
  statusText: {
    fontSize: 12,
    fontWeight: "800",
  },
  title: {
    fontSize: 24,
    fontWeight: "700",
    textAlign: "center",
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    textAlign: "center",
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
  card: {
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
  },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "rgba(255,255,255,0.1)",
  },
  infoLabel: {
    fontSize: 14,
  },
  infoValue: {
    fontSize: 14,
    fontWeight: "600",
  },
  description: {
    fontSize: 14,
    lineHeight: 22,
  },
  approverRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 8,
  },
  approverInfo: {
    flexDirection: "row",
    alignItems: "center",
  },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  approverName: {
    fontSize: 14,
    fontWeight: "600",
  },
  approverStatus: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  approverStatusText: {
    fontSize: 10,
    fontWeight: "700",
    textTransform: "uppercase",
  },
  commentInput: {
    height: 100,
    borderRadius: 12,
    borderWidth: 1,
    padding: 12,
    fontSize: 16,
    marginBottom: 16,
    textAlignVertical: "top",
  },
  actionRow: {
    flexDirection: "row",
    gap: 12,
  },
  rejectButton: {
    flex: 1,
    height: 52,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  rejectButtonText: {
    fontSize: 16,
    fontWeight: "700",
  },
  approveButton: {
    flex: 2,
    height: 52,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  approveButtonText: {
    fontSize: 16,
    fontWeight: "700",
  },
});
