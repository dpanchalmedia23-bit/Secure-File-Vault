import { Feather } from "@expo/vector-icons";
import {
  getListFilesQueryKey,
  useCreateFile,
} from "@workspace/api-client-react";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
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

export default function NewFileScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const queryClient = useQueryClient();

  const [form, setForm] = useState({
    name: "",
    fileType: "PDF",
    description: "",
  });

  const createMutation = useCreateFile();

  const handleCreate = () => {
    if (!form.name) return;

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    createMutation.mutate(
      {
        data: {
          name: form.name,
          fileType: form.fileType,
          mimeType: "application/pdf",
          size: Math.floor(Math.random() * 5000000) + 100000,
          status: "published",
          uploadedBy: "Current User",
          description: form.description,
          tags: [],
        },
      },
      {
        onSuccess: () => {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          queryClient.invalidateQueries({ queryKey: getListFilesQueryKey() });
          router.back();
        },
      },
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <KeyboardAwareScrollViewCompat
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: insets.bottom + 24 },
        ]}
      >
        <Text style={[styles.label, { color: colors.mutedForeground }]}>
          File Name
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
          placeholder="e.g. Q4 Financial Report"
          placeholderTextColor={colors.mutedForeground}
          value={form.name}
          onChangeText={(name) => setForm((f) => ({ ...f, name }))}
        />

        <Text style={[styles.label, { color: colors.mutedForeground }]}>
          File Type
        </Text>
        <View style={styles.typeRow}>
          {["PDF", "DOCX", "XLSX", "PNG"].map((type) => (
            <TouchableOpacity
              key={type}
              style={[
                styles.typeChip,
                {
                  backgroundColor:
                    form.fileType === type ? colors.primary : colors.card,
                  borderColor: colors.border,
                },
              ]}
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                setForm((f) => ({ ...f, fileType: type }));
              }}
            >
              <Text
                style={[
                  styles.typeText,
                  {
                    color:
                      form.fileType === type
                        ? colors.primaryForeground
                        : colors.text,
                  },
                ]}
              >
                {type}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={[styles.label, { color: colors.mutedForeground }]}>
          Description (Optional)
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
          placeholder="What's this document for?"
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
              opacity: form.name ? 1 : 0.5,
            },
          ]}
          onPress={handleCreate}
          disabled={!form.name || createMutation.isPending}
        >
          <Text
            style={[styles.submitButtonText, { color: colors.primaryForeground }]}
          >
            {createMutation.isPending ? "Creating..." : "Create File Record"}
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
  typeRow: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 8,
  },
  typeChip: {
    flex: 1,
    height: 44,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  typeText: {
    fontSize: 13,
    fontWeight: "700",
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
