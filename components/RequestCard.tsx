import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React from "react";
import { Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { GuestRequest, useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";
import {
  getActionLabel,
  getCompletionLabel,
  getServiceIcon,
  getServiceLabel,
  formatTime,
  formatTimeAgo,
} from "@/utils/serviceHelpers";

interface RequestCardProps {
  request: GuestRequest;
  compact?: boolean;
}

export function RequestCard({ request, compact = false }: RequestCardProps) {
  const colors = useColors();
  const { acceptRequest, declineRequest, completeRequest } = useApp();

  const statusColor =
    request.status === "new"
      ? colors.statusNew
      : request.status === "in_progress"
      ? colors.statusInProgress
      : colors.statusCompleted;

  const statusLabel =
    request.status === "new"
      ? "NEW"
      : request.status === "in_progress"
      ? "IN PROGRESS"
      : "DONE";

  const handleAccept = () => {
    if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    acceptRequest(request.id);
  };

  const handleDecline = () => {
    if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    declineRequest(request.id);
  };

  const handleComplete = () => {
    if (Platform.OS !== "web") Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    completeRequest(request.id);
  };

  const styles = StyleSheet.create({
    card: {
      backgroundColor: colors.background,
      borderRadius: 14,
      padding: 14,
      marginBottom: 10,
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.06,
      shadowRadius: 8,
      elevation: 3,
      borderWidth: 1,
      borderColor: colors.border,
    },
    topRow: {
      flexDirection: "row",
      alignItems: "center",
      marginBottom: 8,
    },
    statusDot: {
      width: 8,
      height: 8,
      borderRadius: 4,
      backgroundColor: statusColor,
      marginRight: 8,
    },
    statusBadge: {
      paddingHorizontal: 8,
      paddingVertical: 3,
      borderRadius: 20,
      backgroundColor: statusColor + "20",
    },
    statusText: {
      color: statusColor,
      fontSize: 10,
      fontWeight: "700" as const,
      letterSpacing: 0.5,
    },
    timeText: {
      marginLeft: "auto",
      fontSize: 12,
      color: colors.mutedForeground,
    },
    roomRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
      marginBottom: 4,
    },
    iconBg: {
      width: 28,
      height: 28,
      borderRadius: 8,
      backgroundColor: colors.primary + "18",
      justifyContent: "center",
      alignItems: "center",
    },
    roomNumber: {
      fontSize: 16,
      fontWeight: "700" as const,
      color: colors.foreground,
    },
    serviceType: {
      fontSize: 13,
      color: colors.primary,
      fontWeight: "600" as const,
      marginBottom: 4,
    },
    description: {
      fontSize: 13,
      color: colors.mutedForeground,
      marginBottom: compact ? 0 : 12,
    },
    actions: {
      flexDirection: "row",
      gap: 8,
    },
    declineBtn: {
      flex: 1,
      paddingVertical: 9,
      borderRadius: 10,
      borderWidth: 1,
      borderColor: colors.border,
      alignItems: "center",
    },
    declineBtnText: {
      fontSize: 13,
      color: colors.mutedForeground,
      fontWeight: "600" as const,
    },
    acceptBtn: {
      flex: 2,
      paddingVertical: 9,
      borderRadius: 10,
      backgroundColor: colors.primary,
      alignItems: "center",
    },
    acceptBtnText: {
      fontSize: 13,
      color: "#fff",
      fontWeight: "700" as const,
    },
    completeBtn: {
      flex: 1,
      paddingVertical: 9,
      borderRadius: 10,
      backgroundColor: colors.statusCompleted,
      alignItems: "center",
    },
    completeBtnText: {
      fontSize: 13,
      color: "#fff",
      fontWeight: "700" as const,
    },
    priorityBadge: {
      marginLeft: 6,
      paddingHorizontal: 6,
      paddingVertical: 2,
      borderRadius: 6,
      backgroundColor: request.priority === "urgent" ? colors.statusNew + "20" : colors.statusInProgress + "20",
    },
    priorityText: {
      fontSize: 10,
      fontWeight: "700" as const,
      color: request.priority === "urgent" ? colors.statusNew : colors.statusInProgress,
    },
  });

  return (
    <View style={styles.card}>
      <View style={styles.topRow}>
        <View style={styles.statusBadge}>
          <Text style={styles.statusText}>{statusLabel}</Text>
        </View>
        {(request.priority === "high" || request.priority === "urgent") && (
          <View style={styles.priorityBadge}>
            <Text style={styles.priorityText}>{request.priority.toUpperCase()}</Text>
          </View>
        )}
        <Text style={styles.timeText}>{formatTime(request.createdAt)}</Text>
      </View>

      <View style={styles.roomRow}>
        <View style={styles.iconBg}>
          <Feather name={getServiceIcon(request.serviceType) as any} size={14} color={colors.primary} />
        </View>
        <Text style={styles.roomNumber}>Room {request.roomNumber}</Text>
      </View>

      <Text style={styles.serviceType}>{getServiceLabel(request.serviceType)}</Text>
      <Text style={styles.description}>{request.description}</Text>

      {!compact && request.status === "new" && (
        <View style={styles.actions}>
          <Pressable style={styles.declineBtn} onPress={handleDecline}>
            <Text style={styles.declineBtnText}>Not Possible</Text>
          </Pressable>
          <Pressable style={styles.acceptBtn} onPress={handleAccept}>
            <Text style={styles.acceptBtnText}>{getActionLabel(request.serviceType)}</Text>
          </Pressable>
        </View>
      )}

      {!compact && request.status === "in_progress" && (
        <View style={styles.actions}>
          <Pressable style={styles.completeBtn} onPress={handleComplete}>
            <Text style={styles.completeBtnText}>{getCompletionLabel(request.serviceType)}</Text>
          </Pressable>
        </View>
      )}
    </View>
  );
}
