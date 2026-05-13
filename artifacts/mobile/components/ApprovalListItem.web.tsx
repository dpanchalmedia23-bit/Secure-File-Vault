import { Feather } from "@expo/vector-icons";
import { formatDistanceToNow } from "date-fns";
import { Link } from "expo-router";
import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

import { useColors } from "@/hooks/useColors";
import type { ApprovalRequest } from "@workspace/api-client-react";

interface ApprovalListItemProps {
  approval: ApprovalRequest;
  index: number;
}

export function ApprovalListItem({ approval }: ApprovalListItemProps) {
  const colors = useColors();

  const getStatusColor = (status: string) => {
    switch (status) {
      case "approved": return colors.success;
      case "rejected": return colors.destructive;
      case "pending": return colors.warning;
      default: return colors.mutedForeground;
    }
  };

  return (
    <Link href={`/approvals/${approval.id}`} asChild>
      <TouchableOpacity>
        <View
          style={[
            styles.container,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <View style={styles.header}>
            <View style={styles.titleContainer}>
              <Text style={[styles.title, { color: colors.text }]} numberOfLines={1}>
                {approval.title}
              </Text>
              <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
                File: {approval.fileName}
              </Text>
            </View>
            <View
              style={[
                styles.statusBadge,
                { backgroundColor: getStatusColor(approval.status) + "20" },
              ]}
            >
              <Text style={[styles.statusText, { color: getStatusColor(approval.status) }]}>
                {approval.status.toUpperCase()}
              </Text>
            </View>
          </View>
          <View style={styles.footer}>
            <View style={styles.requester}>
              <View style={[styles.avatar, { backgroundColor: colors.muted }]}>
                <Feather name="user" size={12} color={colors.mutedForeground} />
              </View>
              <Text style={[styles.requesterText, { color: colors.mutedForeground }]}>
                {approval.requestedByName}
              </Text>
            </View>
            <Text style={[styles.dateText, { color: colors.mutedForeground }]}>
              {formatDistanceToNow(new Date(approval.createdAt), { addSuffix: true })}
            </Text>
          </View>
        </View>
      </TouchableOpacity>
    </Link>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, borderRadius: 12, borderWidth: 1, marginBottom: 12 },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 },
  titleContainer: { flex: 1, marginRight: 8 },
  title: { fontSize: 16, fontWeight: "600", marginBottom: 4 },
  subtitle: { fontSize: 12 },
  statusBadge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 },
  statusText: { fontSize: 10, fontWeight: "700" },
  footer: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: 8, paddingTop: 12, borderTopWidth: 1, borderTopColor: "rgba(255,255,255,0.05)" },
  requester: { flexDirection: "row", alignItems: "center" },
  avatar: { width: 20, height: 20, borderRadius: 10, alignItems: "center", justifyContent: "center", marginRight: 6 },
  requesterText: { fontSize: 12 },
  dateText: { fontSize: 11 },
});
