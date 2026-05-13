import { Feather } from "@expo/vector-icons";
import {
  getListApprovalsQueryKey,
  getListFilesQueryKey,
  useCreateApproval,
  useListFiles,
} from "@workspace/api-client-react";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useQueryClient } from "@tanstack/react-query";

import { KeyboardAwareScrollViewCompat } from "@/components/KeyboardAwareScrollViewCompat";
import { useColors } from "@/hooks/useColors";

export default function NewApprovalScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const queryClient = useQueryClient();

  const [form, setForm] = useState({
    title: "",
    fileId: "",
    fileName: "",
    description: "",
  });

  const { data: filesData } = useListFiles(
    {},
    { query: { queryKey: getListFilesQueryKey({}) } },
  );

  const createMutation = useCreateApproval();

  const handleCreate = () => {
    if (!form.title || !form.fileId) return;

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    createMutation.mutate(
      {
        data: {
          title: form.title,
          fileId: form.fileId,
          description: form.description,
          approverIds: ["approver-1", "approver-2"], // Stubbed
          approverNames: ["Jane Smith", "John Doe"], // Stubbed
          requestedBy: "current-user",
          requestedByName: "Current User",
          dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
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

  const files = filesData?.files || [];

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <KeyboardAwareScrollViewCompat
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: insets.bottom + 24 },
        ]}
      >
        <Text style={[styles.label, { color: colors.mutedForeground }]}>
          Request Title
        </Text>
        <TextInput
          style={[
            styles.input,
            {
              backgroundColor: colors.card,
              color: colors.text,
              borderColor: colors.border,
            },
          ]}
          placeholder="e.g. Approval for Q4 Report"
          placeholderTextColor={colors.mutedForeground}
          value={form.title}
          onChangeText={(title) => setForm((f) => ({ ...f, title }))}
        />

        <Text style={[styles.label, { color: colors.mutedForeground }]}>
          Select File
        </Text>
        <View style={styles.fileList}>
          {files.map((file) => (
            <TouchableOpacity
              key={file.id}
              style={[
                styles.fileItem,
                {
                  backgroundColor:
                    form.fileId === file.id ? colors.primary : colors.card,
                  borderColor: colors.border,
                },
              ]}
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                setForm((f) => ({ ...f, fileId: file.id, fileName: file.name }));
              }}
            >
              <Feather
                name="file"
                size={16}
                color={
                  form.fileId === file.id
                    ? colors.primaryForeground
                    : colors.mutedForeground
                }
              />
              <Text
                style={[
                  styles.fileText,
                  {
                    color:
                      form.fileId === file.id
                        ? colors.primaryForeground
                        : colors.text,
                  },
                ]}
                numberOfLines={1}
              >
                {file.name}
              </Text>
            </TouchableOpacity>
          ))}
          {files.length === 0 && (
            <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
              No files available for approval. Please upload a file first.
            </Text>
          )}
        </View>

        <Text style={[styles.label, { color: colors.mutedForeground }]}>
          Description
        </Text>
        <TextInput
          style={[
            styles.input,
            styles.textArea,
            {
              backgroundColor: colors.card,
              color: colors.text,
              borderColor: colors.border,
            },
          ]}
          placeholder="Why is this approval needed?"
          placeholderTextColor={colors.mutedForeground}
          multiline
          numberOfLines={4}
          textAlignVertical="top"
          value={form.description}
          onChangeText={(description) => setForm((f) => ({ ...f, description }))}
        />

        <TouchableOpacity
          style={[
            styles.submitButton,
            {
              backgroundColor: colors.primary,
              opacity: form.title && form.fileId ? 1 : 0.5,
            },
          ]}
          onPress={handleCreate}
          disabled={!form.title || !form.fileId || createMutation.isPending}
        >
          <Text
            style={[styles.submitButtonText, { color: colors.primaryForeground }]}
          >
            {createMutation.isPending ? "Sending..." : "Send Request"}
          </Text>
        </TouchableOpacity>
      </KeyboardAwareScrollViewCompat>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 8,
    marginTop: 16,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  input: {
    height: 52,
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 16,
    fontSize: 16,
  },
  textArea: {
    height: 120,
    paddingTop: 12,
  },
  fileList: {
    gap: 8,
  },
  fileItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    gap: 12,
  },
  fileText: {
    fontSize: 14,
    fontWeight: "600",
    flex: 1,
  },
  emptyText: {
    fontSize: 14,
    fontStyle: "italic",
    padding: 12,
    textAlign: "center",
  },
  submitButton: {
    height: 56,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 32,
  },
  submitButtonText: {
    fontSize: 18,
    fontWeight: "700",
  },
});
