import { Feather } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  Alert,
  Image,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useApp, WifiNetwork } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

export default function MoreScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { staffName, logout, wifiNetworks, addWifi, updateWifi, deleteWifi, staff } = useApp();
  const [activeSection, setActiveSection] = useState<"main" | "wifi" | "staff" | "inventory">("main");
  const [showAddWifi, setShowAddWifi] = useState(false);
  const [wifiForm, setWifiForm] = useState({ ssid: "", password: "", area: "" });
  const [qrWifi, setQrWifi] = useState<WifiNetwork | null>(null);

  const topPad = Platform.OS === "web" ? 67 : insets.top;

  const handleLogout = () => {
    Alert.alert("Logout", "Are you sure you want to logout?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Logout",
        style: "destructive",
        onPress: async () => {
          await logout();
          router.replace("/login");
        },
      },
    ]);
  };

  const handleAddWifi = () => {
    if (!wifiForm.ssid.trim() || !wifiForm.password.trim()) {
      Alert.alert("Error", "SSID and Password are required");
      return;
    }
    addWifi({ ssid: wifiForm.ssid, password: wifiForm.password, area: wifiForm.area || "All Areas", isActive: true });
    setWifiForm({ ssid: "", password: "", area: "" });
    setShowAddWifi(false);
  };

  const handleUploadQr = async (wifi: WifiNetwork) => {
    if (Platform.OS === "web") {
      const input = document.createElement("input");
      input.type = "file";
      input.accept = "image/*";
      input.onchange = (e: any) => {
        const file = e.target?.files?.[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (ev) => {
          const base64 = ev.target?.result as string;
          if (base64) updateWifi(wifi.id, { qrImage: base64 });
        };
        reader.readAsDataURL(file);
      };
      input.click();
    } else {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== "granted") {
        Alert.alert("Permission needed", "Allow photo access to upload a QR image.");
        return;
      }
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        quality: 0.9,
        base64: true,
      });
      if (!result.canceled && result.assets[0]) {
        const uri = result.assets[0].uri;
        updateWifi(wifi.id, { qrImage: uri });
      }
    }
  };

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
    backBtn: { marginRight: 12 },
    headerTitle: { fontSize: 20, fontWeight: "800" as const, color: colors.foreground, flex: 1 },
    scroll: { flex: 1 },
    profileCard: {
      backgroundColor: colors.background,
      margin: 16,
      borderRadius: 16,
      padding: 16,
      flexDirection: "row",
      alignItems: "center",
      gap: 14,
      borderWidth: 1,
      borderColor: colors.border,
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.06,
      shadowRadius: 8,
      elevation: 3,
    },
    avatarBig: {
      width: 54,
      height: 54,
      borderRadius: 27,
      backgroundColor: colors.primary,
      justifyContent: "center",
      alignItems: "center",
    },
    avatarText: { fontSize: 22, fontWeight: "800" as const, color: "#fff" },
    profileInfo: { flex: 1 },
    profileName: { fontSize: 17, fontWeight: "700" as const, color: colors.foreground },
    profileRole: { fontSize: 13, color: colors.mutedForeground, marginTop: 2 },
    onlineDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: colors.statusCompleted },
    menuGroup: {
      backgroundColor: colors.background,
      marginHorizontal: 16,
      marginBottom: 16,
      borderRadius: 14,
      borderWidth: 1,
      borderColor: colors.border,
      overflow: "hidden",
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.06,
      shadowRadius: 8,
      elevation: 3,
    },
    groupTitle: {
      fontSize: 11,
      fontWeight: "700" as const,
      color: colors.mutedForeground,
      letterSpacing: 1,
      paddingHorizontal: 16,
      paddingTop: 14,
      paddingBottom: 6,
    },
    menuItem: {
      flexDirection: "row",
      alignItems: "center",
      paddingHorizontal: 16,
      paddingVertical: 14,
      borderTopWidth: 1,
      borderTopColor: colors.border,
    },
    menuItemIcon: {
      width: 34,
      height: 34,
      borderRadius: 10,
      backgroundColor: colors.muted,
      justifyContent: "center",
      alignItems: "center",
      marginRight: 12,
    },
    menuItemLabel: { flex: 1, fontSize: 15, fontWeight: "500" as const, color: colors.foreground },
    menuItemChevron: { opacity: 0.4 },
    dangerItem: { color: colors.statusNew },
    wifiCard: {
      backgroundColor: colors.background,
      marginHorizontal: 16,
      marginBottom: 10,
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
    wifiTop: { flexDirection: "row", alignItems: "center", marginBottom: 8 },
    wifiName: { flex: 1, fontSize: 15, fontWeight: "700" as const, color: colors.foreground },
    wifiArea: { fontSize: 12, color: colors.primary, fontWeight: "600" as const, marginBottom: 4 },
    wifiPass: { fontSize: 13, color: colors.mutedForeground, fontFamily: "monospace" },
    wifiActions: { flexDirection: "row", gap: 8, marginTop: 10 },
    wifiBtnSm: {
      flex: 1,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 4,
      paddingVertical: 8,
      borderRadius: 10,
      backgroundColor: colors.muted,
      borderWidth: 1,
      borderColor: colors.border,
    },
    wifiBtnSmText: { fontSize: 12, fontWeight: "600" as const, color: colors.foreground },
    addWifiBtn: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 8,
      backgroundColor: colors.primary,
      marginHorizontal: 16,
      marginBottom: 16,
      paddingVertical: 14,
      borderRadius: 14,
    },
    addWifiBtnText: { color: "#fff", fontSize: 15, fontWeight: "700" as const },
    staffCard: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: colors.background,
      marginHorizontal: 16,
      marginBottom: 10,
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
    staffAvatar: {
      width: 44,
      height: 44,
      borderRadius: 22,
      backgroundColor: colors.primary + "20",
      justifyContent: "center",
      alignItems: "center",
      marginRight: 12,
    },
    staffAvatarText: { fontSize: 16, fontWeight: "700" as const, color: colors.primary },
    staffInfo: { flex: 1 },
    staffName: { fontSize: 14, fontWeight: "700" as const, color: colors.foreground },
    staffRole: { fontSize: 12, color: colors.mutedForeground },
    activeDot: { width: 8, height: 8, borderRadius: 4 },
    modalOverlay: {
      flex: 1,
      backgroundColor: "rgba(0,0,0,0.5)",
      justifyContent: "flex-end",
    },
    modalCard: {
      backgroundColor: colors.background,
      borderTopLeftRadius: 24,
      borderTopRightRadius: 24,
      padding: 24,
      paddingBottom: insets.bottom + 24,
    },
    modalTitle: { fontSize: 18, fontWeight: "800" as const, color: colors.foreground, marginBottom: 20 },
    inputLabel: { fontSize: 12, fontWeight: "600" as const, color: colors.mutedForeground, marginBottom: 6 },
    input: {
      borderWidth: 1.5,
      borderColor: colors.border,
      borderRadius: 12,
      padding: 12,
      fontSize: 15,
      color: colors.foreground,
      backgroundColor: colors.muted,
      marginBottom: 14,
    },
    saveBtn: {
      backgroundColor: colors.primary,
      borderRadius: 14,
      paddingVertical: 15,
      alignItems: "center",
    },
    saveBtnText: { color: "#fff", fontSize: 16, fontWeight: "700" as const },
    cancelBtn: { alignItems: "center", paddingVertical: 12, marginTop: 8 },
    cancelBtnText: { color: colors.mutedForeground, fontSize: 14 },
    qrPlaceholder: {
      width: 160,
      height: 160,
      backgroundColor: colors.muted,
      borderRadius: 12,
      justifyContent: "center",
      alignItems: "center",
      alignSelf: "center",
      marginVertical: 16,
      borderWidth: 1,
      borderColor: colors.border,
    },
    qrPlaceholderText: { fontSize: 12, color: colors.mutedForeground, marginTop: 8 },
    bottomPad: { height: Platform.OS === "web" ? 100 : 80 + insets.bottom },
  });

  if (activeSection === "wifi") {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <Pressable style={styles.backBtn} onPress={() => setActiveSection("main")}>
            <Feather name="arrow-left" size={22} color={colors.foreground} />
          </Pressable>
          <Text style={styles.headerTitle}>WiFi Management</Text>
        </View>
        <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
          {wifiNetworks.map((wifi) => (
            <View key={wifi.id} style={styles.wifiCard}>
              <View style={styles.wifiTop}>
                <Text style={styles.wifiName}>{wifi.ssid}</Text>
                <Switch
                  value={wifi.isActive}
                  onValueChange={(v) => updateWifi(wifi.id, { isActive: v })}
                  trackColor={{ false: colors.border, true: colors.primary + "60" }}
                  thumbColor={wifi.isActive ? colors.primary : colors.mutedForeground}
                  style={{ transform: [{ scale: 0.8 }] }}
                />
              </View>
              <Text style={styles.wifiArea}>{wifi.area}</Text>
              <Text style={styles.wifiPass}>Password: {wifi.password}</Text>
              <View style={styles.wifiActions}>
                <Pressable style={styles.wifiBtnSm} onPress={() => setQrWifi(wifi)}>
                  <Feather name="maximize" size={14} color={colors.primary} />
                  <Text style={[styles.wifiBtnSmText, { color: colors.primary }]}>View QR</Text>
                </Pressable>
                <Pressable style={styles.wifiBtnSm} onPress={() => handleUploadQr(wifi)}>
                  <Feather name="upload" size={14} color={colors.statusInProgress} />
                  <Text style={[styles.wifiBtnSmText, { color: colors.statusInProgress }]}>
                    {wifi.qrImage ? "Change QR" : "Upload QR"}
                  </Text>
                </Pressable>
                <Pressable
                  style={styles.wifiBtnSm}
                  onPress={() => {
                    Alert.alert("Delete WiFi", `Remove "${wifi.ssid}"?`, [
                      { text: "Cancel", style: "cancel" },
                      { text: "Delete", style: "destructive", onPress: () => deleteWifi(wifi.id) },
                    ]);
                  }}
                >
                  <Feather name="trash-2" size={14} color={colors.statusNew} />
                  <Text style={[styles.wifiBtnSmText, { color: colors.statusNew }]}>Delete</Text>
                </Pressable>
              </View>
            </View>
          ))}
          <Pressable style={styles.addWifiBtn} onPress={() => setShowAddWifi(true)}>
            <Feather name="plus" size={20} color="#fff" />
            <Text style={styles.addWifiBtnText}>Add WiFi Network</Text>
          </Pressable>
          <View style={styles.bottomPad} />
        </ScrollView>

        <Modal visible={showAddWifi} transparent animationType="slide">
          <View style={styles.modalOverlay}>
            <View style={styles.modalCard}>
              <Text style={styles.modalTitle}>Add WiFi Network</Text>
              <Text style={styles.inputLabel}>NETWORK NAME (SSID)</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g. Omana_Hotel"
                placeholderTextColor={colors.mutedForeground}
                value={wifiForm.ssid}
                onChangeText={(t) => setWifiForm((f) => ({ ...f, ssid: t }))}
              />
              <Text style={styles.inputLabel}>PASSWORD</Text>
              <TextInput
                style={styles.input}
                placeholder="Network password"
                placeholderTextColor={colors.mutedForeground}
                value={wifiForm.password}
                onChangeText={(t) => setWifiForm((f) => ({ ...f, password: t }))}
              />
              <Text style={styles.inputLabel}>COVERAGE AREA</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g. All Areas, Restaurant, Lobby"
                placeholderTextColor={colors.mutedForeground}
                value={wifiForm.area}
                onChangeText={(t) => setWifiForm((f) => ({ ...f, area: t }))}
              />
              <Pressable style={styles.saveBtn} onPress={handleAddWifi}>
                <Text style={styles.saveBtnText}>Add Network</Text>
              </Pressable>
              <Pressable style={styles.cancelBtn} onPress={() => setShowAddWifi(false)}>
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </Pressable>
            </View>
          </View>
        </Modal>

        <Modal visible={!!qrWifi} transparent animationType="fade">
          <View style={[styles.modalOverlay, { justifyContent: "center", alignItems: "center", paddingHorizontal: 24 }]}>
            <View style={[styles.modalCard, { borderRadius: 20, width: "100%" }]}>
              <Text style={styles.modalTitle}>{qrWifi?.ssid} QR Code</Text>
              {qrWifi?.qrImage ? (
                <Image
                  source={{ uri: qrWifi.qrImage }}
                  style={{
                    width: 200,
                    height: 200,
                    borderRadius: 12,
                    alignSelf: "center",
                    marginVertical: 16,
                    borderWidth: 1,
                    borderColor: colors.border,
                  }}
                  resizeMode="contain"
                />
              ) : (
                <View style={styles.qrPlaceholder}>
                  <Feather name="upload" size={40} color={colors.primary} />
                  <Text style={styles.qrPlaceholderText}>No QR uploaded yet</Text>
                  <Pressable
                    style={{ marginTop: 10, paddingHorizontal: 16, paddingVertical: 8, backgroundColor: colors.primary + "15", borderRadius: 8 }}
                    onPress={() => { setQrWifi(null); if (qrWifi) handleUploadQr(qrWifi); }}
                  >
                    <Text style={{ fontSize: 13, color: colors.primary, fontWeight: "600" }}>Upload QR Image</Text>
                  </Pressable>
                </View>
              )}
              <Text style={[styles.inputLabel, { textAlign: "center", marginBottom: 4 }]}>{qrWifi?.ssid}</Text>
              <Text style={[styles.wifiPass, { textAlign: "center", marginBottom: 20 }]}>Password: {qrWifi?.password}</Text>
              <View style={{ flexDirection: "row", gap: 10 }}>
                {qrWifi?.qrImage && (
                  <Pressable
                    style={[styles.saveBtn, { flex: 1, backgroundColor: colors.muted, borderWidth: 1, borderColor: colors.border }]}
                    onPress={() => { const w = qrWifi; setQrWifi(null); if (w) handleUploadQr(w); }}
                  >
                    <Text style={[styles.saveBtnText, { color: colors.foreground }]}>Change QR</Text>
                  </Pressable>
                )}
                <Pressable style={[styles.saveBtn, { flex: 1 }]} onPress={() => setQrWifi(null)}>
                  <Text style={styles.saveBtnText}>Close</Text>
                </Pressable>
              </View>
            </View>
          </View>
        </Modal>
      </View>
    );
  }

  if (activeSection === "staff") {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <Pressable style={styles.backBtn} onPress={() => setActiveSection("main")}>
            <Feather name="arrow-left" size={22} color={colors.foreground} />
          </Pressable>
          <Text style={styles.headerTitle}>Staff Management</Text>
        </View>
        <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
          {staff.map((s) => (
            <View key={s.id} style={styles.staffCard}>
              <View style={styles.staffAvatar}>
                <Text style={styles.staffAvatarText}>{s.name.charAt(0)}</Text>
              </View>
              <View style={styles.staffInfo}>
                <Text style={styles.staffName}>{s.name}</Text>
                <Text style={styles.staffRole}>{s.role} · {s.department}</Text>
              </View>
              <View style={[styles.activeDot, { backgroundColor: s.isActive ? colors.statusCompleted : colors.border }]} />
            </View>
          ))}
          <View style={styles.bottomPad} />
        </ScrollView>
      </View>
    );
  }

  const MENU_ITEMS = [
    {
      group: "Operations",
      items: [
        { icon: "wifi", label: "WiFi Management", action: () => setActiveSection("wifi") },
        { icon: "users", label: "Staff Management", action: () => setActiveSection("staff") },
        { icon: "box", label: "Inventory", action: () => setActiveSection("inventory") },
        { icon: "list", label: "Menu Management", action: () => router.push("/(tabs)/menu") },
      ],
    },
    {
      group: "Reports",
      items: [
        { icon: "bar-chart-2", label: "Daily Reports", action: () => router.push("/(tabs)/reports") },
        { icon: "pie-chart", label: "Analytics", action: () => router.push("/(tabs)/reports") },
      ],
    },
    {
      group: "Preferences",
      items: [
        { icon: "bell", label: "Notifications", action: () => {} },
        { icon: "shield", label: "Security", action: () => {} },
        { icon: "help-circle", label: "Help & Support", action: () => {} },
      ],
    },
    {
      group: "Account",
      items: [
        { icon: "log-out", label: "Logout", action: handleLogout, danger: true },
      ],
    },
  ];

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>More</Text>
      </View>
      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.profileCard}>
          <View style={styles.avatarBig}>
            <Text style={styles.avatarText}>{staffName.charAt(0).toUpperCase()}</Text>
          </View>
          <View style={styles.profileInfo}>
            <Text style={styles.profileName}>{staffName}</Text>
            <Text style={styles.profileRole}>Hotel Staff · Operations</Text>
          </View>
          <View style={styles.onlineDot} />
        </View>

        {MENU_ITEMS.map((group) => (
          <View key={group.group} style={styles.menuGroup}>
            <Text style={styles.groupTitle}>{group.group.toUpperCase()}</Text>
            {group.items.map((item, idx) => (
              <Pressable key={idx} style={styles.menuItem} onPress={item.action}>
                <View style={styles.menuItemIcon}>
                  <Feather
                    name={item.icon as any}
                    size={18}
                    color={(item as any).danger ? colors.statusNew : colors.primary}
                  />
                </View>
                <Text style={[styles.menuItemLabel, (item as any).danger && { color: colors.statusNew }]}>
                  {item.label}
                </Text>
                <Feather name="chevron-right" size={18} color={colors.mutedForeground} style={styles.menuItemChevron} />
              </Pressable>
            ))}
          </View>
        ))}

        <View style={styles.bottomPad} />
      </ScrollView>
    </View>
  );
}
