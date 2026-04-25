import { Feather } from "@expo/vector-icons";
import React, { useState } from "react";
import {
  Alert,
  FlatList,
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
import { MenuItem, useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

const CATEGORIES = ["All", "Main Course", "Breakfast", "Fast Food", "Beverages", "Desserts", "Snacks"];

export default function MenuScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { menuItems, addMenuItem, updateMenuItem, deleteMenuItem } = useApp();
  const [activeCategory, setActiveCategory] = useState("All");
  const [showModal, setShowModal] = useState(false);
  const [editItem, setEditItem] = useState<MenuItem | null>(null);
  const [form, setForm] = useState({ name: "", category: "Main Course", price: "", description: "" });

  const topPad = Platform.OS === "web" ? 67 : insets.top;

  const filtered = activeCategory === "All"
    ? menuItems
    : menuItems.filter((m) => m.category === activeCategory);

  const openAdd = () => {
    setEditItem(null);
    setForm({ name: "", category: "Main Course", price: "", description: "" });
    setShowModal(true);
  };

  const openEdit = (item: MenuItem) => {
    setEditItem(item);
    setForm({ name: item.name, category: item.category, price: item.price.toString(), description: item.description });
    setShowModal(true);
  };

  const handleSave = () => {
    if (!form.name.trim() || !form.price.trim()) {
      Alert.alert("Error", "Name and price are required");
      return;
    }
    if (editItem) {
      updateMenuItem(editItem.id, {
        name: form.name,
        category: form.category,
        price: parseFloat(form.price),
        description: form.description,
      });
    } else {
      addMenuItem({
        name: form.name,
        category: form.category,
        price: parseFloat(form.price),
        description: form.description,
        available: true,
      });
    }
    setShowModal(false);
  };

  const handleDelete = (item: MenuItem) => {
    Alert.alert("Delete Item", `Remove "${item.name}" from menu?`, [
      { text: "Cancel", style: "cancel" },
      { text: "Delete", style: "destructive", onPress: () => deleteMenuItem(item.id) },
    ]);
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
    headerTitle: { fontSize: 20, fontWeight: "800" as const, color: colors.foreground, flex: 1 },
    addBtn: {
      width: 38,
      height: 38,
      borderRadius: 12,
      backgroundColor: colors.primary,
      justifyContent: "center",
      alignItems: "center",
    },
    categoryScroll: { paddingHorizontal: 16, paddingVertical: 10 },
    chip: {
      paddingHorizontal: 14,
      borderRadius: 20,
      backgroundColor: colors.background,
      borderWidth: 1,
      borderColor: colors.border,
      marginRight: 8,
    },
    chipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
    chipText: { fontSize: 13, fontWeight: "600" as const, color: colors.mutedForeground },
    chipTextActive: { color: "#fff" },
    list: { flex: 1 },
    item: {
      flexDirection: "row",
      backgroundColor: colors.background,
      marginHorizontal: 16,
      marginBottom: 10,
      borderRadius: 14,
      padding: 14,
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.06,
      shadowRadius: 8,
      elevation: 3,
      borderWidth: 1,
      borderColor: colors.border,
    },
    itemInfo: { flex: 1 },
    itemName: { fontSize: 15, fontWeight: "700" as const, color: colors.foreground, marginBottom: 2 },
    itemCat: { fontSize: 12, color: colors.primary, fontWeight: "600" as const, marginBottom: 4 },
    itemDesc: { fontSize: 12, color: colors.mutedForeground },
    itemRight: { alignItems: "flex-end", gap: 8 },
    itemPrice: { fontSize: 16, fontWeight: "800" as const, color: colors.foreground },
    itemActions: { flexDirection: "row", gap: 6 },
    iconBtn: {
      width: 30,
      height: 30,
      borderRadius: 8,
      backgroundColor: colors.muted,
      justifyContent: "center",
      alignItems: "center",
    },
    availSwitch: { flexDirection: "row", alignItems: "center", gap: 6 },
    availText: { fontSize: 11, color: colors.mutedForeground },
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
    catRow: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 16 },
    saveBtn: {
      backgroundColor: colors.primary,
      borderRadius: 14,
      paddingVertical: 15,
      alignItems: "center",
    },
    saveBtnText: { color: "#fff", fontSize: 16, fontWeight: "700" as const },
    cancelBtn: {
      alignItems: "center",
      paddingVertical: 12,
      marginTop: 8,
    },
    cancelBtnText: { color: colors.mutedForeground, fontSize: 14 },
    bottomPad: { height: Platform.OS === "web" ? 100 : 80 + insets.bottom },
  });

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Menu Management</Text>
        <Pressable style={styles.addBtn} onPress={openAdd}>
          <Feather name="plus" size={20} color="#fff" />
        </Pressable>
      </View>

      <View style={{ height: 52, overflow: "hidden" }}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ height: 52 }}>
          <View style={{ flexDirection: "row", alignItems: "center", height: 52, paddingHorizontal: 16 }}>
            {CATEGORIES.map((cat) => (
              <Pressable
                key={cat}
                style={[styles.chip, activeCategory === cat && styles.chipActive, { height: 32, justifyContent: "center" }]}
                onPress={() => setActiveCategory(cat)}
              >
                <Text style={[styles.chipText, activeCategory === cat && styles.chipTextActive]}>{cat}</Text>
              </Pressable>
            ))}
          </View>
        </ScrollView>
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingTop: 4 }}
        style={styles.list}
        ListFooterComponent={<View style={styles.bottomPad} />}
        renderItem={({ item }) => (
          <View style={styles.item}>
            <View style={styles.itemInfo}>
              <Text style={styles.itemName}>{item.name}</Text>
              <Text style={styles.itemCat}>{item.category}</Text>
              <Text style={styles.itemDesc}>{item.description}</Text>
            </View>
            <View style={styles.itemRight}>
              <Text style={styles.itemPrice}>₹{item.price}</Text>
              <View style={styles.itemActions}>
                <Pressable style={styles.iconBtn} onPress={() => openEdit(item)}>
                  <Feather name="edit-2" size={14} color={colors.primary} />
                </Pressable>
                <Pressable style={styles.iconBtn} onPress={() => handleDelete(item)}>
                  <Feather name="trash-2" size={14} color={colors.statusNew} />
                </Pressable>
              </View>
              <View style={styles.availSwitch}>
                <Text style={styles.availText}>{item.available ? "Available" : "Unavailable"}</Text>
                <Switch
                  value={item.available}
                  onValueChange={(v) => updateMenuItem(item.id, { available: v })}
                  trackColor={{ false: colors.border, true: colors.primary + "60" }}
                  thumbColor={item.available ? colors.primary : colors.mutedForeground}
                  style={{ transform: [{ scale: 0.75 }] }}
                />
              </View>
            </View>
          </View>
        )}
      />

      <Modal visible={showModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>{editItem ? "Edit Menu Item" : "Add Menu Item"}</Text>

            <Text style={styles.inputLabel}>ITEM NAME</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. Veg Biryani"
              placeholderTextColor={colors.mutedForeground}
              value={form.name}
              onChangeText={(t) => setForm((f) => ({ ...f, name: t }))}
            />

            <Text style={styles.inputLabel}>PRICE (₹)</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. 250"
              placeholderTextColor={colors.mutedForeground}
              value={form.price}
              onChangeText={(t) => setForm((f) => ({ ...f, price: t }))}
              keyboardType="numeric"
            />

            <Text style={styles.inputLabel}>CATEGORY</Text>
            <View style={styles.catRow}>
              {CATEGORIES.filter((c) => c !== "All").map((cat) => (
                <Pressable
                  key={cat}
                  style={[styles.chip, form.category === cat && styles.chipActive]}
                  onPress={() => setForm((f) => ({ ...f, category: cat }))}
                >
                  <Text style={[styles.chipText, form.category === cat && styles.chipTextActive]}>{cat}</Text>
                </Pressable>
              ))}
            </View>

            <Text style={styles.inputLabel}>DESCRIPTION</Text>
            <TextInput
              style={[styles.input, { minHeight: 60 }]}
              placeholder="Short description"
              placeholderTextColor={colors.mutedForeground}
              value={form.description}
              onChangeText={(t) => setForm((f) => ({ ...f, description: t }))}
              multiline
            />

            <Pressable style={styles.saveBtn} onPress={handleSave}>
              <Text style={styles.saveBtnText}>Save Changes</Text>
            </Pressable>
            <Pressable style={styles.cancelBtn} onPress={() => setShowModal(false)}>
              <Text style={styles.cancelBtnText}>Cancel</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </View>
  );
}
