import { Feather } from "@expo/vector-icons";
import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useColors } from "@/hooks/useColors";

interface ServiceCardProps {
  icon: string;
  title: string;
  count?: number;
  onPress?: () => void;
  accentColor?: string;
}

export function ServiceCard({ icon, title, count, onPress, accentColor }: ServiceCardProps) {
  const colors = useColors();
  const accent = accentColor || colors.primary;

  const styles = StyleSheet.create({
    card: {
      flex: 1,
      backgroundColor: colors.background,
      borderRadius: 14,
      padding: 14,
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.06,
      shadowRadius: 8,
      elevation: 3,
      borderWidth: 1,
      borderColor: colors.border,
      minHeight: 90,
    },
    iconBg: {
      width: 40,
      height: 40,
      borderRadius: 12,
      backgroundColor: accent + "18",
      justifyContent: "center",
      alignItems: "center",
      marginBottom: 8,
    },
    title: {
      fontSize: 12,
      fontWeight: "600" as const,
      color: colors.foreground,
      lineHeight: 16,
    },
    countBadge: {
      position: "absolute",
      top: 10,
      right: 10,
      minWidth: 22,
      height: 22,
      borderRadius: 11,
      backgroundColor: colors.statusNew,
      justifyContent: "center",
      alignItems: "center",
      paddingHorizontal: 6,
    },
    countText: {
      color: "#fff",
      fontSize: 11,
      fontWeight: "700" as const,
    },
  });

  return (
    <Pressable style={styles.card} onPress={onPress}>
      {count !== undefined && count > 0 && (
        <View style={styles.countBadge}>
          <Text style={styles.countText}>{count}</Text>
        </View>
      )}
      <View style={styles.iconBg}>
        <Feather name={icon as any} size={20} color={accent} />
      </View>
      <Text style={styles.title}>{title}</Text>
    </Pressable>
  );
}
