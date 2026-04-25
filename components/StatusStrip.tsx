import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { useColors } from "@/hooks/useColors";

interface StatusStripProps {
  newCount: number;
  inProgressCount: number;
  completedCount: number;
}

export function StatusStrip({ newCount, inProgressCount, completedCount }: StatusStripProps) {
  const colors = useColors();

  const styles = StyleSheet.create({
    strip: {
      flexDirection: "row",
      backgroundColor: colors.background,
      borderRadius: 14,
      padding: 4,
      marginHorizontal: 16,
      marginVertical: 8,
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.06,
      shadowRadius: 8,
      elevation: 3,
      borderWidth: 1,
      borderColor: colors.border,
    },
    item: {
      flex: 1,
      alignItems: "center",
      paddingVertical: 12,
      borderRadius: 10,
    },
    count: {
      fontSize: 22,
      fontWeight: "800" as const,
      lineHeight: 26,
    },
    label: {
      fontSize: 11,
      fontWeight: "500" as const,
      color: colors.mutedForeground,
      marginTop: 2,
    },
    divider: {
      width: 1,
      backgroundColor: colors.border,
      marginVertical: 10,
    },
  });

  return (
    <View style={styles.strip}>
      <View style={styles.item}>
        <Text style={[styles.count, { color: colors.statusNew }]}>{newCount}</Text>
        <Text style={styles.label}>New</Text>
      </View>
      <View style={styles.divider} />
      <View style={styles.item}>
        <Text style={[styles.count, { color: colors.statusInProgress }]}>{inProgressCount}</Text>
        <Text style={styles.label}>In Progress</Text>
      </View>
      <View style={styles.divider} />
      <View style={styles.item}>
        <Text style={[styles.count, { color: colors.statusCompleted }]}>{completedCount}</Text>
        <Text style={styles.label}>Completed</Text>
      </View>
    </View>
  );
}
