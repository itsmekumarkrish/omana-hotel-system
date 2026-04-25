import { Image } from "expo-image";
import { router } from "expo-router";
import React, { useEffect } from "react";
import { StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

export default function SplashScreen() {
  const colors = useColors();
  const { isLoggedIn } = useApp();
  const insets = useSafeAreaInsets();

  useEffect(() => {
    const timer = setTimeout(() => {
      if (isLoggedIn) {
        router.replace("/(tabs)/dashboard");
      } else {
        router.replace("/login");
      }
    }, 2200);
    return () => clearTimeout(timer);
  }, [isLoggedIn]);

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: "#1a1025",
    },
    bg: {
      position: "absolute",
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      opacity: 0.5,
    },
    overlay: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
      paddingTop: insets.top,
      paddingBottom: insets.bottom + 40,
    },
    logoContainer: {
      width: 90,
      height: 90,
      borderRadius: 24,
      backgroundColor: colors.primary,
      justifyContent: "center",
      alignItems: "center",
      marginBottom: 20,
      shadowColor: colors.primary,
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.5,
      shadowRadius: 20,
      elevation: 15,
    },
    logoText: {
      fontSize: 32,
      fontWeight: "900" as const,
      color: "#fff",
      letterSpacing: -1,
    },
    hotelName: {
      fontSize: 26,
      fontWeight: "800" as const,
      color: "#fff",
      letterSpacing: 2,
      marginBottom: 6,
    },
    tagline: {
      fontSize: 13,
      color: "rgba(255,255,255,0.65)",
      letterSpacing: 1,
      fontWeight: "500" as const,
    },
    dots: {
      position: "absolute",
      bottom: insets.bottom + 50,
      flexDirection: "row",
      gap: 6,
    },
    dot: {
      width: 6,
      height: 6,
      borderRadius: 3,
      backgroundColor: "rgba(255,255,255,0.3)",
    },
    dotActive: {
      backgroundColor: colors.primary,
      width: 20,
    },
  });

  return (
    <View style={styles.container}>
      <Image
        source={require("../assets/images/splash-bg.png")}
        style={styles.bg}
        contentFit="cover"
      />
      <View style={styles.overlay}>
        <View style={styles.logoContainer}>
          <Text style={styles.logoText}>O</Text>
        </View>
        <Text style={styles.hotelName}>OMANA HOTEL</Text>
        <Text style={styles.tagline}>Smart Hotel Management</Text>
      </View>
      <View style={styles.dots}>
        <View style={[styles.dot, styles.dotActive]} />
        <View style={styles.dot} />
        <View style={styles.dot} />
      </View>
    </View>
  );
}
