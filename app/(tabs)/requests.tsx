import { Feather } from "@expo/vector-icons";
import React, { useState } from "react";
import { FlatList, Platform, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { RequestCard } from "@/components/RequestCard";
import { RequestPopup } from "@/components/RequestPopup";
import { useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";
import { ServiceType } from "@/context/AppContext";

type Tab = "new" | "in_progress" | "completed";

const SERVICE_FILTERS: { key: ServiceType | "all"; label: string }[] = [
  { key: "all", label: "All" },
  { key: "food", label: "Food" },
  { key: "cleaning", label: "Cleaning" },
  { key: "wifi", label: "WiFi" },
  { key: "maintenance", label: "Maintenance" },
  { key: "transport", label: "Transport" },
  { key: "booking", label: "Booking" },
  { key: "laundry", label: "Laundry" },
  { key: "items", label: "Items" },
  { key: "reception", label: "Reception" },
];

export default function RequestsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { requests, getStatusCounts } = useApp();
  const [activeTab, setActiveTab] = useState<Tab>("new");
  const [activeFilter, setActiveFilter] = useState<ServiceType | "all">("all");
  const statusCounts = getStatusCounts();

  const topPad = Platform.OS === "web" ? 67 : insets.top;

  const filtered = requests.filter((r) => {
    const matchStatus = r.status === activeTab;
    const matchService = activeFilter === "all" || r.serviceType === activeFilter;
    return matchStatus && matchService;
  });

  const tabs: { key: Tab; label: string; count: number; color: string }[] = [
    { key: "new", label: "New", count: statusCounts.new, color: colors.statusNew },
    { key: "in_progress", label: "In Progress", count: statusCounts.in_progress, color: colors.statusInProgress },
    { key: "completed", label: "Completed", count: statusCounts.completed, color: colors.statusCompleted },
  ];

  const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: "#f5f5fa" },
    header: {
      backgroundColor: colors.background,
      paddingTop: topPad + 10,
      paddingHorizontal: 16,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    headerRow: {
      flexDirection: "row",
      alignItems: "center",
      marginBottom: 14,
    },
    headerTitle: {
      fontSize: 20,
      fontWeight: "800" as const,
      color: colors.foreground,
      flex: 1,
    },
    tabsRow: {
      flexDirection: "row",
      gap: 0,
    },
    tab: {
      flex: 1,
      paddingVertical: 10,
      alignItems: "center",
      borderBottomWidth: 2.5,
      borderBottomColor: "transparent",
      flexDirection: "row",
      justifyContent: "center",
      gap: 6,
    },
    tabActive: {
      borderBottomColor: colors.primary,
    },
    tabText: {
      fontSize: 13,
      fontWeight: "600" as const,
      color: colors.mutedForeground,
    },
    tabTextActive: {
      color: colors.primary,
    },
    tabCount: {
      minWidth: 20,
      height: 20,
      borderRadius: 10,
      justifyContent: "center",
      alignItems: "center",
      paddingHorizontal: 5,
    },
    tabCountText: {
      fontSize: 10,
      fontWeight: "700" as const,
      color: "#fff",
    },
    filterList: {
      flexGrow: 0,
      flexShrink: 0,
      height: 50,
      backgroundColor: colors.background,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    filterScroll: {
      alignItems: "center" as const,
      paddingHorizontal: 16,
      gap: 8,
      height: 50,
    },
    filterChip: {
      height: 32,
      paddingHorizontal: 14,
      borderRadius: 16,
      backgroundColor: colors.background,
      borderWidth: 1,
      borderColor: colors.border,
      justifyContent: "center" as const,
    },
    filterChipActive: {
      backgroundColor: colors.primary,
      borderColor: colors.primary,
    },
    filterChipText: {
      fontSize: 12,
      fontWeight: "600" as const,
      color: colors.mutedForeground,
    },
    filterChipTextActive: {
      color: "#fff",
    },
    scroll: { flex: 1 },
    listContent: { paddingHorizontal: 16, paddingTop: 8 },
    emptyState: {
      alignItems: "center",
      paddingVertical: 60,
    },
    emptyText: {
      fontSize: 15,
      fontWeight: "600" as const,
      color: colors.foreground,
      marginTop: 12,
    },
    emptySubtext: {
      fontSize: 13,
      color: colors.mutedForeground,
      marginTop: 4,
    },
    bottomPad: {
      height: Platform.OS === "web" ? 100 : 80 + insets.bottom,
    },
  });

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerRow}>
          <Text style={styles.headerTitle}>Live Requests</Text>
          <Feather name="filter" size={20} color={colors.mutedForeground} />
        </View>
        <View style={styles.tabsRow}>
          {tabs.map((tab) => (
            <Pressable
              key={tab.key}
              style={[styles.tab, activeTab === tab.key && styles.tabActive]}
              onPress={() => setActiveTab(tab.key)}
            >
              <Text style={[styles.tabText, activeTab === tab.key && styles.tabTextActive]}>
                {tab.label}
              </Text>
              <View style={[styles.tabCount, { backgroundColor: tab.color }]}>
                <Text style={styles.tabCountText}>{tab.count}</Text>
              </View>
            </Pressable>
          ))}
        </View>
      </View>

      <View style={{ height: 52, overflow: "hidden", backgroundColor: colors.background, borderBottomWidth: 1, borderBottomColor: colors.border }}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ height: 52 }}>
          <View style={{ flexDirection: "row", alignItems: "center", height: 52, paddingHorizontal: 16, gap: 8 }}>
            {SERVICE_FILTERS.map((f) => (
              <Pressable
                key={f.key}
                onPress={() => setActiveFilter(f.key)}
                style={{
                  height: 32,
                  paddingHorizontal: 14,
                  borderRadius: 16,
                  justifyContent: "center" as const,
                  borderWidth: 1,
                  borderColor: activeFilter === f.key ? colors.primary : colors.border,
                  backgroundColor: activeFilter === f.key ? colors.primary : colors.background,
                }}
              >
                <Text style={{
                  fontSize: 12,
                  fontWeight: "600" as const,
                  color: activeFilter === f.key ? "#fff" : colors.mutedForeground,
                }}>
                  {f.label}
                </Text>
              </Pressable>
            ))}
          </View>
        </ScrollView>
      </View>

      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.listContent}>
          {filtered.length === 0 ? (
            <View style={styles.emptyState}>
              <Feather
                name={activeTab === "completed" ? "check-circle" : "inbox"}
                size={48}
                color={colors.border}
              />
              <Text style={styles.emptyText}>
                {activeTab === "completed" ? "No completed requests" : "No requests here"}
              </Text>
              <Text style={styles.emptySubtext}>
                {activeTab === "new" ? "New requests will appear here" : ""}
              </Text>
            </View>
          ) : (
            filtered.map((req) => <RequestCard key={req.id} request={req} />)
          )}
        </View>
        <View style={styles.bottomPad} />
      </ScrollView>

      <RequestPopup />
    </View>
  );
}
