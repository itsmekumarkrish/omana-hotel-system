import { Feather } from "@expo/vector-icons";
import React from "react";
import { Platform, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ServiceType, useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";
import { getServiceLabel } from "@/utils/serviceHelpers";

const SERVICE_TYPES: ServiceType[] = [
  "food", "cleaning", "wifi", "maintenance", "transport",
  "booking", "laundry", "items", "reception"
];

export default function ReportsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { requests } = useApp();

  const topPad = Platform.OS === "web" ? 67 : insets.top;

  const total = requests.length;
  const completed = requests.filter((r) => r.status === "completed").length;
  const pending = requests.filter((r) => r.status === "new" || r.status === "in_progress").length;
  const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;

  const byService = SERVICE_TYPES.map((st) => ({
    type: st,
    total: requests.filter((r) => r.serviceType === st).length,
    completed: requests.filter((r) => r.serviceType === st && r.status === "completed").length,
    pending: requests.filter((r) => r.serviceType === st && r.status !== "completed").length,
  })).filter((s) => s.total > 0);

  const maxTotal = Math.max(...byService.map((s) => s.total), 1);

  const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: "#f5f5fa" },
    header: {
      backgroundColor: colors.background,
      paddingTop: topPad + 10,
      paddingHorizontal: 16,
      paddingBottom: 14,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
      flexDirection: "row",
      alignItems: "center",
    },
    headerTitle: { fontSize: 20, fontWeight: "800" as const, color: colors.foreground, flex: 1 },
    downloadBtn: {
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
      backgroundColor: colors.primary + "15",
      paddingHorizontal: 14,
      paddingVertical: 8,
      borderRadius: 10,
    },
    downloadText: { fontSize: 13, color: colors.primary, fontWeight: "600" as const },
    scroll: { flex: 1 },
    section: { marginHorizontal: 16, marginTop: 16, marginBottom: 4 },
    sectionTitle: { fontSize: 14, fontWeight: "700" as const, color: colors.mutedForeground, marginBottom: 10, letterSpacing: 0.5 },
    statsGrid: { flexDirection: "row", gap: 10 },
    statCard: {
      flex: 1,
      backgroundColor: colors.background,
      borderRadius: 14,
      padding: 14,
      borderWidth: 1,
      borderColor: colors.border,
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.06,
      shadowRadius: 8,
      elevation: 3,
    },
    statValue: { fontSize: 28, fontWeight: "900" as const, marginBottom: 2 },
    statLabel: { fontSize: 12, color: colors.mutedForeground, fontWeight: "500" as const },
    bigStatCard: {
      backgroundColor: colors.background,
      borderRadius: 14,
      padding: 16,
      borderWidth: 1,
      borderColor: colors.border,
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.06,
      shadowRadius: 8,
      elevation: 3,
    },
    rateRow: { flexDirection: "row", alignItems: "flex-end", gap: 8, marginBottom: 10 },
    rateValue: { fontSize: 40, fontWeight: "900" as const, color: colors.statusCompleted },
    rateLabel: { fontSize: 13, color: colors.mutedForeground, paddingBottom: 8 },
    progressBg: {
      height: 10,
      backgroundColor: colors.muted,
      borderRadius: 5,
      overflow: "hidden",
    },
    progressFill: {
      height: 10,
      backgroundColor: colors.statusCompleted,
      borderRadius: 5,
    },
    breakdownCard: {
      backgroundColor: colors.background,
      borderRadius: 14,
      padding: 16,
      borderWidth: 1,
      borderColor: colors.border,
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.06,
      shadowRadius: 8,
      elevation: 3,
    },
    breakdownRow: {
      marginBottom: 14,
    },
    breakdownTop: {
      flexDirection: "row",
      justifyContent: "space-between",
      marginBottom: 6,
    },
    breakdownLabel: { fontSize: 13, fontWeight: "600" as const, color: colors.foreground },
    breakdownMeta: { flexDirection: "row", gap: 10 },
    breakdownCount: { fontSize: 12, color: colors.mutedForeground },
    barBg: {
      height: 7,
      backgroundColor: colors.muted,
      borderRadius: 4,
      overflow: "hidden",
    },
    barFill: {
      height: 7,
      borderRadius: 4,
    },
    bottomPad: { height: Platform.OS === "web" ? 100 : 80 + insets.bottom },
  });

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Reports</Text>
        <View style={styles.downloadBtn}>
          <Feather name="download" size={16} color={colors.primary} />
          <Text style={styles.downloadText}>Export</Text>
        </View>
      </View>

      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>SUMMARY</Text>
          <View style={styles.statsGrid}>
            <View style={styles.statCard}>
              <Text style={[styles.statValue, { color: colors.primary }]}>{total}</Text>
              <Text style={styles.statLabel}>Total Requests</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={[styles.statValue, { color: colors.statusInProgress }]}>{pending}</Text>
              <Text style={styles.statLabel}>Pending</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={[styles.statValue, { color: colors.statusCompleted }]}>{completed}</Text>
              <Text style={styles.statLabel}>Completed</Text>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>COMPLETION RATE</Text>
          <View style={styles.bigStatCard}>
            <View style={styles.rateRow}>
              <Text style={styles.rateValue}>{completionRate}%</Text>
              <Text style={styles.rateLabel}>requests resolved</Text>
            </View>
            <View style={styles.progressBg}>
              <View style={[styles.progressFill, { width: `${completionRate}%` }]} />
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>BY CATEGORY</Text>
          <View style={styles.breakdownCard}>
            {byService.map((s) => (
              <View key={s.type} style={styles.breakdownRow}>
                <View style={styles.breakdownTop}>
                  <Text style={styles.breakdownLabel}>{getServiceLabel(s.type)}</Text>
                  <View style={styles.breakdownMeta}>
                    <Text style={styles.breakdownCount}>{s.pending} pending</Text>
                    <Text style={[styles.breakdownCount, { color: colors.statusCompleted }]}>
                      {s.completed} done
                    </Text>
                  </View>
                </View>
                <View style={styles.barBg}>
                  <View
                    style={[
                      styles.barFill,
                      {
                        width: `${(s.total / maxTotal) * 100}%`,
                        backgroundColor: colors.primary,
                      },
                    ]}
                  />
                </View>
              </View>
            ))}
          </View>
        </View>

        <View style={styles.bottomPad} />
      </ScrollView>
    </View>
  );
}
