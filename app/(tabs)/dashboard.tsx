import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React from "react";
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { RequestCard } from "@/components/RequestCard";
import { RequestPopup } from "@/components/RequestPopup";
import { ServiceCard } from "@/components/ServiceCard";
import { StatusStrip } from "@/components/StatusStrip";
import { useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

const SERVICE_MODULES = [
  { key: "food", icon: "coffee", label: "Food Orders", route: "/(tabs)/requests" },
  { key: "cleaning", icon: "wind", label: "Room Cleaning", route: "/(tabs)/requests" },
  { key: "wifi", icon: "wifi", label: "WiFi / Internet", route: "/(tabs)/requests" },
  { key: "maintenance", icon: "tool", label: "Maintenance", route: "/(tabs)/requests" },
  { key: "transport", icon: "truck", label: "Transport / Cab", route: "/(tabs)/requests" },
  { key: "booking", icon: "calendar", label: "Room Booking", route: "/(tabs)/booking" },
  { key: "laundry", icon: "layers", label: "Laundry", route: "/(tabs)/requests" },
  { key: "items", icon: "package", label: "Item Requests", route: "/(tabs)/requests" },
  { key: "reception", icon: "user-check", label: "Reception", route: "/(tabs)/requests" },
  { key: "menu", icon: "list", label: "Menu Management", route: "/(tabs)/menu" },
  { key: "reports", icon: "bar-chart-2", label: "Reports", route: "/(tabs)/reports" },
  { key: "settings", icon: "settings", label: "Settings", route: "/(tabs)/more" },
];

export default function DashboardScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { requests, notificationCount, getStatusCounts, getCountsByService, triggerTestPopup } = useApp();
  const statusCounts = getStatusCounts();
  const serviceCounts = getCountsByService();

  const newRequests = requests
    .filter((r) => r.status === "new")
    .slice(0, 3);

  const topPad = Platform.OS === "web" ? 67 : insets.top;

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: "#f5f5fa",
    },
    header: {
      backgroundColor: colors.background,
      paddingTop: topPad + 10,
      paddingBottom: 14,
      paddingHorizontal: 16,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    headerRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
    },
    leftRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 10,
    },
    logoBox: {
      width: 36,
      height: 36,
      borderRadius: 10,
      backgroundColor: colors.primary,
      justifyContent: "center",
      alignItems: "center",
    },
    logoLetter: {
      fontSize: 16,
      fontWeight: "900" as const,
      color: "#fff",
    },
    hotelName: {
      fontSize: 18,
      fontWeight: "800" as const,
      color: colors.foreground,
      letterSpacing: 0.5,
    },
    onlineBadge: {
      flexDirection: "row",
      alignItems: "center",
      gap: 5,
      marginTop: 2,
    },
    onlineDot: {
      width: 7,
      height: 7,
      borderRadius: 4,
      backgroundColor: colors.statusCompleted,
    },
    onlineText: {
      fontSize: 11,
      color: colors.statusCompleted,
      fontWeight: "600" as const,
    },
    rightRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
    },
    notifBtn: {
      width: 38,
      height: 38,
      borderRadius: 12,
      backgroundColor: colors.muted,
      justifyContent: "center",
      alignItems: "center",
    },
    badge: {
      position: "absolute",
      top: -2,
      right: -2,
      minWidth: 18,
      height: 18,
      borderRadius: 9,
      backgroundColor: colors.statusNew,
      justifyContent: "center",
      alignItems: "center",
      paddingHorizontal: 4,
    },
    badgeText: {
      color: "#fff",
      fontSize: 10,
      fontWeight: "700" as const,
    },
    testBtn: {
      width: 38,
      height: 38,
      borderRadius: 12,
      backgroundColor: colors.primary + "18",
      justifyContent: "center",
      alignItems: "center",
    },
    scroll: {
      flex: 1,
    },
    sectionHeader: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      paddingHorizontal: 16,
      paddingTop: 16,
      paddingBottom: 8,
    },
    sectionTitle: {
      fontSize: 15,
      fontWeight: "700" as const,
      color: colors.foreground,
    },
    seeAllText: {
      fontSize: 13,
      color: colors.primary,
      fontWeight: "600" as const,
    },
    requestsContainer: {
      paddingHorizontal: 16,
    },
    grid: {
      flexDirection: "row",
      flexWrap: "wrap",
      paddingHorizontal: 12,
      gap: 10,
    },
    gridItem: {
      width: "47%",
    },
    emptyCard: {
      margin: 16,
      padding: 20,
      backgroundColor: colors.background,
      borderRadius: 14,
      alignItems: "center",
      borderWidth: 1,
      borderColor: colors.border,
      borderStyle: "dashed",
    },
    emptyText: {
      fontSize: 14,
      color: colors.mutedForeground,
      marginTop: 8,
      textAlign: "center",
    },
    emptySubtext: {
      fontSize: 12,
      color: colors.mutedForeground,
      marginTop: 4,
    },
    bottomPad: {
      height: Platform.OS === "web" ? 100 : 80 + insets.bottom,
    },
    newRequestsNote: {
      marginHorizontal: 16,
      marginBottom: 8,
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
    },
    noteText: {
      fontSize: 12,
      color: colors.statusNew,
      fontWeight: "600" as const,
    },
  });

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerRow}>
          <View style={styles.leftRow}>
            <View style={styles.logoBox}>
              <Text style={styles.logoLetter}>O</Text>
            </View>
            <View>
              <Text style={styles.hotelName}>OMANA HOTEL</Text>
              <View style={styles.onlineBadge}>
                <View style={styles.onlineDot} />
                <Text style={styles.onlineText}>Online</Text>
              </View>
            </View>
          </View>
          <View style={styles.rightRow}>
            <Pressable
              style={styles.testBtn}
              onPress={() => {
                if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                triggerTestPopup();
              }}
            >
              <Feather name="plus" size={18} color={colors.primary} />
            </Pressable>
            <View>
              <Pressable
                style={styles.notifBtn}
                onPress={() => router.push("/(tabs)/requests")}
              >
                <Feather name="bell" size={18} color={colors.foreground} />
              </Pressable>
              {notificationCount > 0 && (
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>{notificationCount}</Text>
                </View>
              )}
            </View>
          </View>
        </View>
      </View>

      <StatusStrip
        newCount={statusCounts.new}
        inProgressCount={statusCounts.in_progress}
        completedCount={statusCounts.completed}
      />

      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>New Requests</Text>
          <Pressable onPress={() => router.push("/(tabs)/requests")}>
            <Text style={styles.seeAllText}>See All</Text>
          </Pressable>
        </View>

        {newRequests.length > 0 ? (
          <View style={styles.requestsContainer}>
            {newRequests.map((req) => (
              <RequestCard key={req.id} request={req} />
            ))}
          </View>
        ) : (
          <View style={styles.emptyCard}>
            <Feather name="check-circle" size={32} color={colors.statusCompleted} />
            <Text style={styles.emptyText}>All caught up!</Text>
            <Text style={styles.emptySubtext}>No new requests at the moment</Text>
          </View>
        )}

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Service Modules</Text>
        </View>

        <View style={styles.grid}>
          {SERVICE_MODULES.map((mod) => {
            const count = serviceCounts[mod.key as keyof typeof serviceCounts];
            return (
              <View style={styles.gridItem} key={mod.key}>
                <ServiceCard
                  icon={mod.icon}
                  title={mod.label}
                  count={count}
                  onPress={() => router.push(mod.route as any)}
                />
              </View>
            );
          })}
        </View>

        <View style={styles.bottomPad} />
      </ScrollView>

      <RequestPopup />
    </View>
  );
}
