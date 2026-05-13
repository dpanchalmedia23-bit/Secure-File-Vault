import { Feather } from "@expo/vector-icons";
import { formatDistanceToNow } from "date-fns";
import React from "react";
import { Platform, StyleSheet, Text, View } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";

import { useColors } from "@/hooks/useColors";
import type { ActivityEntry } from "@workspace/api-client-react";

interface ActivityListItemProps {
  activity: ActivityEntry;
  index: number;
}

export function ActivityListItem({ activity, index }: ActivityListItemProps) {
  const colors = useColors();

  const getActionIcon = (action: string) => {
    switch (action) {
      case "uploaded":
        return "upload";
      case "downloaded":
        return "download";
      case "shared":
        return "share-2";
      case "approved":
        return "check-circle";
      case "rejected":
        return "x-circle";
      case "moved":
        return "move";
      case "deleted":
        return "trash-2";
      case "renamed":
        return "edit-3";
      case "commented":
        return "message-square";
      case "approval_requested":
        return "send";
      default:
        return "activity";
    }
  };

  const getActionColor = (action: string) => {
    switch (action) {
      case "approved":
        return colors.success;
      case "rejected":
      case "deleted":
        return colors.destructive;
      case "uploaded":
      case "shared":
      case "approval_requested":
        return colors.primary;
      default:
        return colors.mutedForeground;
    }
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
          { backgroundColor: getActionColor(activity.action) + "15" },
        ]}
      >
        <Feather
          name={getActionIcon(activity.action) as keyof typeof Feather.glyphMap}
          size={18}
          color={getActionColor(activity.action)}
        />
      </View>

      <View style={styles.content}>
        <Text style={[styles.description, { color: colors.text }]}>
          <Text style={styles.bold}>{activity.performedByName}</Text>{" "}
          {activity.action.replace("_", " ")}{" "}
          <Text style={styles.bold}>{activity.fileName || activity.folderName}</Text>
        </Text>
        <Text style={[styles.time, { color: colors.mutedForeground }]}>
          {formatDistanceToNow(new Date(activity.createdAt), { addSuffix: true })}
        </Text>
      </View>
    </>
  );

  if (Platform.OS === "web") {
    return <View style={containerStyle}>{inner}</View>;
  }

  return (
    <Animated.View
      entering={FadeInDown.delay(index * 50).duration(300)}
      style={containerStyle}
    >
      {inner}
    </Animated.View>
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
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  content: {
    flex: 1,
  },
  description: {
    fontSize: 14,
    lineHeight: 20,
  },
  bold: {
    fontWeight: "700",
  },
  time: {
    fontSize: 12,
    marginTop: 2,
  },
});
