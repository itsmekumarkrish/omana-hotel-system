import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useEffect, useRef } from "react";
import {
  Animated,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";
import { getServiceIcon, getServiceLabel } from "@/utils/serviceHelpers";

export function RequestPopup() {
  const { pendingPopup, acceptRequest, declineRequest } = useApp();
  const colors = useColors();
  const scaleAnim = useRef(new Animated.Value(0.8)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (pendingPopup) {
      if (Platform.OS !== "web") {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      }
      Animated.parallel([
        Animated.spring(scaleAnim, {
          toValue: 1,
          useNativeDriver: true,
          damping: 15,
          stiffness: 200,
        }),
        Animated.timing(opacityAnim, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      scaleAnim.setValue(0.8);
      opacityAnim.setValue(0);
    }
  }, [pendingPopup]);

  if (!pendingPopup) return null;

  const serviceIcon = getServiceIcon(pendingPopup.serviceType);
  const serviceLabel = getServiceLabel(pendingPopup.serviceType);

  const handleAccept = () => {
    if (Platform.OS !== "web") {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
    acceptRequest(pendingPopup.id);
  };

  const handleDecline = () => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    declineRequest(pendingPopup.id);
  };

  const styles = StyleSheet.create({
    overlay: {
      flex: 1,
      backgroundColor: "rgba(0,0,0,0.65)",
      justifyContent: "center",
      alignItems: "center",
      paddingHorizontal: 24,
    },
    card: {
      backgroundColor: colors.background,
      borderRadius: 20,
      width: "100%",
      maxWidth: 360,
      overflow: "hidden",
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.25,
      shadowRadius: 20,
      elevation: 20,
    },
    header: {
      backgroundColor: colors.primary,
      paddingVertical: 16,
      paddingHorizontal: 20,
      flexDirection: "row",
      alignItems: "center",
      gap: 10,
    },
    headerIconBg: {
      width: 36,
      height: 36,
      borderRadius: 18,
      backgroundColor: "rgba(255,255,255,0.2)",
      justifyContent: "center",
      alignItems: "center",
    },
    newBadge: {
      backgroundColor: colors.statusNew,
      paddingHorizontal: 10,
      paddingVertical: 3,
      borderRadius: 20,
      marginLeft: "auto",
    },
    newBadgeText: {
      color: "#fff",
      fontSize: 11,
      fontWeight: "700" as const,
      letterSpacing: 0.5,
    },
    headerTitle: {
      color: "#fff",
      fontSize: 15,
      fontWeight: "700" as const,
    },
    body: {
      padding: 20,
    },
    roomRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
      marginBottom: 8,
    },
    roomLabel: {
      fontSize: 22,
      fontWeight: "800" as const,
      color: colors.foreground,
    },
    requestType: {
      fontSize: 15,
      fontWeight: "600" as const,
      color: colors.primary,
      marginBottom: 6,
    },
    description: {
      fontSize: 14,
      color: colors.mutedForeground,
      lineHeight: 20,
      marginBottom: 6,
    },
    timeRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 4,
    },
    timeText: {
      fontSize: 12,
      color: colors.mutedForeground,
    },
    divider: {
      height: 1,
      backgroundColor: colors.border,
    },
    actions: {
      flexDirection: "row",
      padding: 16,
      gap: 12,
    },
    declineBtn: {
      flex: 1,
      paddingVertical: 13,
      borderRadius: 12,
      borderWidth: 1.5,
      borderColor: colors.border,
      alignItems: "center",
      backgroundColor: "#fff",
    },
    declineBtnText: {
      color: colors.foreground,
      fontWeight: "600" as const,
      fontSize: 14,
    },
    acceptBtn: {
      flex: 1.6,
      paddingVertical: 13,
      borderRadius: 12,
      backgroundColor: colors.primary,
      alignItems: "center",
    },
    acceptBtnText: {
      color: "#fff",
      fontWeight: "700" as const,
      fontSize: 14,
    },
  });

  const getActionLabel = (serviceType: string) => {
    switch (serviceType) {
      case "food": return "Start Preparing";
      case "cleaning": return "Start Cleaning";
      case "wifi": return "Resolve Issue";
      case "maintenance": return "Assign Technician";
      case "transport": return "Arrange Cab";
      case "booking": return "Check Availability";
      case "laundry": return "Start Laundry";
      case "items": return "Send Item";
      case "reception": return "Approve";
      default: return "Accept";
    }
  };

  const now = new Date();
  const created = new Date(pendingPopup.createdAt);
  const diffMin = Math.floor((now.getTime() - created.getTime()) / 60000);
  const timeAgo = diffMin < 1 ? "Just now" : `${diffMin}m ago`;

  return (
    <Modal transparent animationType="none" visible={!!pendingPopup} statusBarTranslucent>
      <View style={styles.overlay}>
        <Animated.View
          style={[styles.card, { transform: [{ scale: scaleAnim }], opacity: opacityAnim }]}
        >
          <View style={styles.header}>
            <View style={styles.headerIconBg}>
              <Feather name={serviceIcon as any} size={18} color="#fff" />
            </View>
            <Text style={styles.headerTitle}>New Request</Text>
            <View style={styles.newBadge}>
              <Text style={styles.newBadgeText}>NEW</Text>
            </View>
          </View>

          <View style={styles.body}>
            <Text style={styles.roomLabel}>Room {pendingPopup.roomNumber}</Text>
            <Text style={styles.requestType}>{serviceLabel}</Text>
            <Text style={styles.description}>{pendingPopup.description}</Text>
            <View style={styles.timeRow}>
              <Feather name="clock" size={12} color={colors.mutedForeground} />
              <Text style={styles.timeText}>{timeAgo}</Text>
            </View>
          </View>

          <View style={styles.divider} />

          <View style={styles.actions}>
            <Pressable style={styles.declineBtn} onPress={handleDecline}>
              <Text style={styles.declineBtnText}>Not Possible</Text>
            </Pressable>
            <Pressable style={styles.acceptBtn} onPress={handleAccept}>
              <Text style={styles.acceptBtnText}>{getActionLabel(pendingPopup.serviceType)}</Text>
            </Pressable>
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
}
