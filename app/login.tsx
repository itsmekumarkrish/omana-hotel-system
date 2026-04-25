import { Feather } from "@expo/vector-icons";
import { Image } from "expo-image";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

export default function LoginScreen() {
  const colors = useColors();
  const { login } = useApp();
  const insets = useSafeAreaInsets();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [emailFocused, setEmailFocused] = useState(false);
  const [passwordFocused, setPasswordFocused] = useState(false);

  const handleLogin = async () => {
    if (!email.trim()) {
      Alert.alert("Error", "Please enter your email or staff ID");
      return;
    }
    if (!password.trim()) {
      Alert.alert("Error", "Please enter your password");
      return;
    }
    setLoading(true);
    await new Promise((r) => setTimeout(r, 800));
    const name = email.includes("@") ? email.split("@")[0] : email;
    await login(name.charAt(0).toUpperCase() + name.slice(1));
    router.replace("/(tabs)/dashboard");
    setLoading(false);
  };

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: "#1a1025",
    },
    bgImage: {
      position: "absolute",
      top: 0,
      left: 0,
      right: 0,
      height: "55%",
      opacity: 0.4,
    },
    gradient: {
      position: "absolute",
      bottom: 0,
      left: 0,
      right: 0,
      height: "60%",
      backgroundColor: "#1a1025",
    },
    scroll: {
      flex: 1,
    },
    scrollContent: {
      flexGrow: 1,
      justifyContent: "flex-end",
      paddingBottom: insets.bottom + 20,
    },
    topSection: {
      alignItems: "center",
      paddingTop: insets.top + 60,
      paddingBottom: 40,
    },
    logoRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 12,
      marginBottom: 8,
    },
    logoBox: {
      width: 48,
      height: 48,
      borderRadius: 14,
      backgroundColor: colors.primary,
      justifyContent: "center",
      alignItems: "center",
    },
    logoLetter: {
      fontSize: 22,
      fontWeight: "900" as const,
      color: "#fff",
    },
    hotelName: {
      fontSize: 22,
      fontWeight: "800" as const,
      color: "#fff",
      letterSpacing: 2,
    },
    welcomeText: {
      fontSize: 14,
      color: "rgba(255,255,255,0.6)",
      letterSpacing: 0.5,
    },
    formCard: {
      backgroundColor: "#fff",
      borderRadius: 24,
      marginHorizontal: 16,
      padding: 24,
      shadowColor: "#000",
      shadowOffset: { width: 0, height: -4 },
      shadowOpacity: 0.15,
      shadowRadius: 20,
      elevation: 15,
    },
    formTitle: {
      fontSize: 22,
      fontWeight: "800" as const,
      color: colors.foreground,
      marginBottom: 6,
    },
    formSubtitle: {
      fontSize: 13,
      color: colors.mutedForeground,
      marginBottom: 24,
    },
    inputLabel: {
      fontSize: 12,
      fontWeight: "600" as const,
      color: colors.mutedForeground,
      marginBottom: 6,
      letterSpacing: 0.5,
    },
    inputRow: {
      flexDirection: "row",
      alignItems: "center",
      borderWidth: 1.5,
      borderColor: colors.border,
      borderRadius: 12,
      paddingHorizontal: 14,
      marginBottom: 16,
      backgroundColor: colors.muted,
    },
    inputRowFocused: {
      borderColor: colors.primary,
      backgroundColor: "#fff",
    },
    input: {
      flex: 1,
      height: 50,
      fontSize: 15,
      color: colors.foreground,
    },
    eyeBtn: {
      padding: 4,
    },
    rememberRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      marginBottom: 24,
    },
    rememberText: {
      fontSize: 13,
      color: colors.mutedForeground,
    },
    forgotText: {
      fontSize: 13,
      color: colors.primary,
      fontWeight: "600" as const,
    },
    loginBtn: {
      backgroundColor: colors.primary,
      borderRadius: 14,
      paddingVertical: 16,
      alignItems: "center",
      marginBottom: 20,
      shadowColor: colors.primary,
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.3,
      shadowRadius: 10,
      elevation: 6,
    },
    loginBtnDisabled: {
      opacity: 0.7,
    },
    loginBtnText: {
      color: "#fff",
      fontSize: 16,
      fontWeight: "700" as const,
    },
    divider: {
      flexDirection: "row",
      alignItems: "center",
      marginBottom: 20,
      gap: 12,
    },
    dividerLine: {
      flex: 1,
      height: 1,
      backgroundColor: colors.border,
    },
    dividerText: {
      fontSize: 12,
      color: colors.mutedForeground,
    },
    socialRow: {
      flexDirection: "row",
      gap: 12,
      marginBottom: 20,
    },
    socialBtn: {
      flex: 1,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 8,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 12,
      paddingVertical: 13,
    },
    socialBtnText: {
      fontSize: 13,
      fontWeight: "600" as const,
      color: colors.foreground,
    },
    contactText: {
      textAlign: "center",
      fontSize: 12,
      color: colors.mutedForeground,
    },
    contactLink: {
      color: colors.primary,
      fontWeight: "600" as const,
    },
  });

  return (
    <View style={styles.container}>
      <Image
        source={require("../assets/images/splash-bg.png")}
        style={styles.bgImage}
        contentFit="cover"
      />
      <View style={styles.gradient} />
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.topSection}>
            <View style={styles.logoRow}>
              <View style={styles.logoBox}>
                <Text style={styles.logoLetter}>O</Text>
              </View>
              <Text style={styles.hotelName}>OMANA HOTEL</Text>
            </View>
            <Text style={styles.welcomeText}>Welcome Back!</Text>
          </View>

          <View style={styles.formCard}>
            <Text style={styles.formTitle}>Login</Text>
            <Text style={styles.formSubtitle}>Sign in to continue</Text>

            <Text style={styles.inputLabel}>EMAIL OR MOBILE NUMBER</Text>
            <View style={[styles.inputRow, emailFocused && styles.inputRowFocused]}>
              <Feather name="user" size={18} color={colors.mutedForeground} style={{ marginRight: 8 }} />
              <TextInput
                style={styles.input}
                placeholder="Enter email or staff ID"
                placeholderTextColor={colors.mutedForeground}
                value={email}
                onChangeText={setEmail}
                autoCapitalize="none"
                keyboardType="email-address"
                onFocus={() => setEmailFocused(true)}
                onBlur={() => setEmailFocused(false)}
              />
            </View>

            <Text style={styles.inputLabel}>PASSWORD</Text>
            <View style={[styles.inputRow, passwordFocused && styles.inputRowFocused]}>
              <Feather name="lock" size={18} color={colors.mutedForeground} style={{ marginRight: 8 }} />
              <TextInput
                style={styles.input}
                placeholder="Enter password"
                placeholderTextColor={colors.mutedForeground}
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
                onFocus={() => setPasswordFocused(true)}
                onBlur={() => setPasswordFocused(false)}
              />
              <Pressable style={styles.eyeBtn} onPress={() => setShowPassword(!showPassword)}>
                <Feather name={showPassword ? "eye" : "eye-off"} size={18} color={colors.mutedForeground} />
              </Pressable>
            </View>

            <View style={styles.rememberRow}>
              <Text style={styles.rememberText}>Remember me</Text>
              <Pressable>
                <Text style={styles.forgotText}>Forgot Password?</Text>
              </Pressable>
            </View>

            <Pressable
              style={[styles.loginBtn, loading && styles.loginBtnDisabled]}
              onPress={handleLogin}
              disabled={loading}
            >
              <Text style={styles.loginBtnText}>{loading ? "Signing in..." : "Login"}</Text>
            </Pressable>

            <View style={styles.divider}>
              <View style={styles.dividerLine} />
              <Text style={styles.dividerText}>or continue with</Text>
              <View style={styles.dividerLine} />
            </View>

            <View style={styles.socialRow}>
              <Pressable style={styles.socialBtn}>
                <Feather name="globe" size={16} color={colors.foreground} />
                <Text style={styles.socialBtnText}>Google</Text>
              </Pressable>
              <Pressable style={styles.socialBtn}>
                <Feather name="monitor" size={16} color={colors.foreground} />
                <Text style={styles.socialBtnText}>Microsoft</Text>
              </Pressable>
            </View>

            <Text style={styles.contactText}>
              {"Don't have an account? "}
              <Text style={styles.contactLink}>Contact Admin</Text>
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}
