import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  Alert,
  FlatList,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useColors } from "@/hooks/useColors";

type BookingStatus = "new" | "confirmed" | "done" | "cancelled";
type BookingType = "new_booking" | "extension" | "early_checkin" | "late_checkout";

interface BookingRequest {
  id: string;
  roomNumber: string;
  guestName: string;
  type: BookingType;
  checkIn: string;
  checkOut: string;
  nights: number;
  guests: number;
  ratePlan: string;
  pricePerNight: number;
  taxes: number;
  totalAmount: number;
  status: BookingStatus;
  requestedAt: string;
  note: string;
  bookingId?: string;
}

interface RoomAvailability {
  roomNumber: string;
  type: string;
  floor: number;
  isAvailable: boolean;
  pricePerNight: number;
  amenities: string[];
}

const INITIAL_BOOKINGS: BookingRequest[] = [
  {
    id: "b1",
    roomNumber: "203",
    guestName: "Arjun Mehta",
    type: "extension",
    checkIn: "22 May 2025",
    checkOut: "23 May 2025",
    nights: 1,
    guests: 2,
    ratePlan: "Standard Room",
    pricePerNight: 5000,
    taxes: 900,
    totalAmount: 5900,
    status: "new",
    requestedAt: new Date(Date.now() - 8 * 60000).toISOString(),
    note: "Please extend my stay by 1 night",
    bookingId: "RBK20250622-01",
  },
  {
    id: "b2",
    roomNumber: "305",
    guestName: "Priya Sharma",
    type: "extension",
    checkIn: "22 May 2025",
    checkOut: "25 May 2025",
    nights: 3,
    guests: 2,
    ratePlan: "Deluxe Room",
    pricePerNight: 6500,
    taxes: 1170,
    totalAmount: 20670,
    status: "new",
    requestedAt: new Date(Date.now() - 15 * 60000).toISOString(),
    note: "Extend stay by 3 nights",
  },
  {
    id: "b3",
    roomNumber: "101",
    guestName: "Rahul Gupta",
    type: "new_booking",
    checkIn: "23 May 2025",
    checkOut: "25 May 2025",
    nights: 2,
    guests: 1,
    ratePlan: "Standard Room",
    pricePerNight: 4500,
    taxes: 810,
    totalAmount: 9810,
    status: "confirmed",
    requestedAt: new Date(Date.now() - 60 * 60000).toISOString(),
    note: "",
    bookingId: "RBK20250623-02",
  },
  {
    id: "b4",
    roomNumber: "407",
    guestName: "Sunita Verma",
    type: "early_checkin",
    checkIn: "23 May 2025",
    checkOut: "24 May 2025",
    nights: 1,
    guests: 2,
    ratePlan: "Suite",
    pricePerNight: 9000,
    taxes: 1620,
    totalAmount: 10620,
    status: "new",
    requestedAt: new Date(Date.now() - 3 * 60000).toISOString(),
    note: "Requesting early check-in at 9 AM",
  },
  {
    id: "b5",
    roomNumber: "210",
    guestName: "Vikram Nair",
    type: "new_booking",
    checkIn: "20 May 2025",
    checkOut: "22 May 2025",
    nights: 2,
    guests: 3,
    ratePlan: "Family Room",
    pricePerNight: 7500,
    taxes: 1350,
    totalAmount: 16350,
    status: "done",
    requestedAt: new Date(Date.now() - 3 * 24 * 60 * 60000).toISOString(),
    note: "",
    bookingId: "RBK20250620-05",
  },
];

const ROOMS: RoomAvailability[] = [
  { roomNumber: "101", type: "Standard", floor: 1, isAvailable: true, pricePerNight: 4500, amenities: ["AC", "TV", "WiFi"] },
  { roomNumber: "102", type: "Standard", floor: 1, isAvailable: false, pricePerNight: 4500, amenities: ["AC", "TV", "WiFi"] },
  { roomNumber: "201", type: "Deluxe", floor: 2, isAvailable: true, pricePerNight: 6500, amenities: ["AC", "TV", "WiFi", "Balcony"] },
  { roomNumber: "203", type: "Deluxe", floor: 2, isAvailable: false, pricePerNight: 6500, amenities: ["AC", "TV", "WiFi", "Balcony"] },
  { roomNumber: "204", type: "Deluxe", floor: 2, isAvailable: true, pricePerNight: 6500, amenities: ["AC", "TV", "WiFi", "Balcony"] },
  { roomNumber: "301", type: "Suite", floor: 3, isAvailable: true, pricePerNight: 9000, amenities: ["AC", "TV", "WiFi", "Jacuzzi", "Balcony"] },
  { roomNumber: "305", type: "Suite", floor: 3, isAvailable: false, pricePerNight: 9000, amenities: ["AC", "TV", "WiFi", "Jacuzzi", "Balcony"] },
  { roomNumber: "401", type: "Family", floor: 4, isAvailable: true, pricePerNight: 7500, amenities: ["AC", "2 TV", "WiFi", "Extra Beds"] },
  { roomNumber: "407", type: "Family", floor: 4, isAvailable: false, pricePerNight: 7500, amenities: ["AC", "2 TV", "WiFi", "Extra Beds"] },
  { roomNumber: "501", type: "Presidential", floor: 5, isAvailable: true, pricePerNight: 15000, amenities: ["AC", "4K TV", "WiFi", "Jacuzzi", "Kitchen", "Butler"] },
];

const CALENDAR_DATES = Array.from({ length: 14 }, (_, i) => {
  const d = new Date();
  d.setDate(d.getDate() + i);
  return d;
});

const OCCUPIED_DATES = [2, 5, 8, 11];

type TabType = "new" | "confirmed" | "done";

export default function BookingScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const [bookings, setBookings] = useState<BookingRequest[]>(INITIAL_BOOKINGS);
  const [activeTab, setActiveTab] = useState<TabType>("new");
  const [selectedBooking, setSelectedBooking] = useState<BookingRequest | null>(null);
  const [showAvailability, setShowAvailability] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [selectedCheckIn, setSelectedCheckIn] = useState(0);
  const [selectedCheckOut, setSelectedCheckOut] = useState(2);
  const [checkedAvailability, setCheckedAvailability] = useState(false);
  const [confirmedBooking, setConfirmedBooking] = useState<BookingRequest | null>(null);

  const topPad = Platform.OS === "web" ? 67 : insets.top;

  const tabs: { key: TabType; label: string }[] = [
    { key: "new", label: "New" },
    { key: "confirmed", label: "Confirmed" },
    { key: "done", label: "Done" },
  ];

  const filtered = bookings.filter((b) => {
    if (activeTab === "new") return b.status === "new";
    if (activeTab === "confirmed") return b.status === "confirmed";
    return b.status === "done" || b.status === "cancelled";
  });

  const counts = {
    new: bookings.filter((b) => b.status === "new").length,
    confirmed: bookings.filter((b) => b.status === "confirmed").length,
    done: bookings.filter((b) => b.status === "done" || b.status === "cancelled").length,
  };

  const getTypeLabel = (type: BookingType) => {
    switch (type) {
      case "new_booking": return "New Booking";
      case "extension": return "Stay Extension";
      case "early_checkin": return "Early Check-in";
      case "late_checkout": return "Late Check-out";
    }
  };

  const getTypeColor = (type: BookingType) => {
    switch (type) {
      case "new_booking": return colors.primary;
      case "extension": return colors.statusInProgress;
      case "early_checkin": return colors.statusCompleted;
      case "late_checkout": return colors.statusNew;
    }
  };

  const handleConfirmBooking = (booking: BookingRequest) => {
    if (Platform.OS !== "web") Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    const newBookingId = `RBK${Date.now().toString().slice(-8)}`;
    setBookings((prev) =>
      prev.map((b) =>
        b.id === booking.id
          ? { ...b, status: "confirmed", bookingId: newBookingId }
          : b
      )
    );
    setSelectedBooking(null);
    setShowConfirm(false);
    setConfirmedBooking({ ...booking, status: "confirmed", bookingId: newBookingId });
    setTimeout(() => setConfirmedBooking(null), 3000);
  };

  const handleDeclineBooking = (booking: BookingRequest) => {
    Alert.alert("Decline Booking", `Decline request from Room ${booking.roomNumber}?`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Decline",
        style: "destructive",
        onPress: () => {
          setBookings((prev) =>
            prev.map((b) => (b.id === booking.id ? { ...b, status: "cancelled" } : b))
          );
          setSelectedBooking(null);
        },
      },
    ]);
  };

  const formatDate = (d: Date) =>
    d.toLocaleDateString("en-IN", { day: "2-digit", month: "short" });

  const dayName = (d: Date) =>
    d.toLocaleDateString("en-IN", { weekday: "short" });

  const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: "#f5f5fa" },
    header: {
      backgroundColor: colors.background,
      paddingTop: topPad + 10,
      paddingHorizontal: 16,
      paddingBottom: 0,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    headerRow: {
      flexDirection: "row",
      alignItems: "center",
      marginBottom: 12,
    },
    backBtn: { marginRight: 12 },
    headerTitle: { fontSize: 20, fontWeight: "800" as const, color: colors.foreground, flex: 1 },
    tabsRow: { flexDirection: "row" },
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
    tabActive: { borderBottomColor: colors.primary },
    tabText: { fontSize: 13, fontWeight: "600" as const, color: colors.mutedForeground },
    tabTextActive: { color: colors.primary },
    tabBadge: {
      minWidth: 20,
      height: 20,
      borderRadius: 10,
      backgroundColor: colors.muted,
      justifyContent: "center",
      alignItems: "center",
      paddingHorizontal: 5,
    },
    tabBadgeActive: { backgroundColor: colors.primary },
    tabBadgeText: { fontSize: 10, fontWeight: "700" as const, color: colors.mutedForeground },
    tabBadgeTextActive: { color: "#fff" },
    list: { flex: 1 },
    card: {
      backgroundColor: colors.background,
      marginHorizontal: 16,
      marginTop: 12,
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
    cardTop: {
      flexDirection: "row",
      alignItems: "center",
      marginBottom: 10,
    },
    typeBadge: {
      paddingHorizontal: 8,
      paddingVertical: 3,
      borderRadius: 6,
      marginRight: 8,
    },
    typeBadgeText: {
      fontSize: 10,
      fontWeight: "700" as const,
    },
    statusBadge: {
      paddingHorizontal: 8,
      paddingVertical: 3,
      borderRadius: 6,
      backgroundColor: colors.muted,
    },
    statusBadgeText: {
      fontSize: 10,
      fontWeight: "700" as const,
      color: colors.mutedForeground,
    },
    cardTime: {
      marginLeft: "auto",
      fontSize: 11,
      color: colors.mutedForeground,
    },
    cardRoom: {
      fontSize: 17,
      fontWeight: "800" as const,
      color: colors.foreground,
      marginBottom: 2,
    },
    cardGuest: {
      fontSize: 13,
      color: colors.mutedForeground,
      marginBottom: 8,
    },
    datesRow: {
      flexDirection: "row",
      gap: 12,
      marginBottom: 10,
      backgroundColor: colors.muted,
      borderRadius: 10,
      padding: 10,
    },
    dateItem: { flex: 1, alignItems: "center" },
    dateLabel: { fontSize: 10, color: colors.mutedForeground, fontWeight: "600" as const, marginBottom: 2 },
    dateValue: { fontSize: 13, fontWeight: "700" as const, color: colors.foreground },
    nightsBadge: {
      paddingHorizontal: 10,
      paddingVertical: 4,
      backgroundColor: colors.primary + "20",
      borderRadius: 8,
      alignSelf: "center",
    },
    nightsText: { fontSize: 12, fontWeight: "700" as const, color: colors.primary },
    cardAmount: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: 12,
    },
    guestCount: { fontSize: 12, color: colors.mutedForeground },
    totalAmount: { fontSize: 16, fontWeight: "800" as const, color: colors.foreground },
    cardActions: { flexDirection: "row", gap: 8 },
    viewBtn: {
      flex: 1,
      paddingVertical: 10,
      borderRadius: 10,
      borderWidth: 1,
      borderColor: colors.border,
      alignItems: "center",
    },
    viewBtnText: { fontSize: 13, fontWeight: "600" as const, color: colors.foreground },
    availBtn: {
      flex: 1.2,
      paddingVertical: 10,
      borderRadius: 10,
      backgroundColor: colors.secondary,
      alignItems: "center",
    },
    availBtnText: { fontSize: 13, fontWeight: "600" as const, color: colors.primary },
    confirmBtn: {
      flex: 1.4,
      paddingVertical: 10,
      borderRadius: 10,
      backgroundColor: colors.primary,
      alignItems: "center",
    },
    confirmBtnText: { fontSize: 13, fontWeight: "700" as const, color: "#fff" },
    emptyState: { flex: 1, justifyContent: "center", alignItems: "center", paddingVertical: 60 },
    emptyText: { fontSize: 15, fontWeight: "600" as const, color: colors.foreground, marginTop: 12 },
    emptySubtext: { fontSize: 13, color: colors.mutedForeground, marginTop: 4 },
    bottomPad: { height: Platform.OS === "web" ? 100 : 80 + insets.bottom },
    overlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.5)" },
    detailSheet: {
      backgroundColor: colors.background,
      borderTopLeftRadius: 24,
      borderTopRightRadius: 24,
      maxHeight: "90%",
    },
    sheetHandle: {
      width: 40,
      height: 4,
      borderRadius: 2,
      backgroundColor: colors.border,
      alignSelf: "center",
      marginTop: 12,
      marginBottom: 16,
    },
    sheetHeader: {
      flexDirection: "row",
      alignItems: "center",
      paddingHorizontal: 20,
      marginBottom: 16,
    },
    sheetTitle: { fontSize: 18, fontWeight: "800" as const, color: colors.foreground, flex: 1 },
    closeBtn: {
      width: 32,
      height: 32,
      borderRadius: 16,
      backgroundColor: colors.muted,
      justifyContent: "center",
      alignItems: "center",
    },
    detailSection: {
      marginHorizontal: 20,
      marginBottom: 14,
      backgroundColor: colors.muted,
      borderRadius: 12,
      padding: 14,
    },
    detailRow: {
      flexDirection: "row",
      justifyContent: "space-between",
      marginBottom: 8,
    },
    detailLabel: { fontSize: 13, color: colors.mutedForeground },
    detailValue: { fontSize: 13, fontWeight: "600" as const, color: colors.foreground },
    detailTotal: { fontSize: 16, fontWeight: "800" as const, color: colors.primary },
    dividerRow: {
      height: 1,
      backgroundColor: colors.border,
      marginVertical: 8,
    },
    sheetActions: {
      flexDirection: "row",
      paddingHorizontal: 20,
      paddingBottom: insets.bottom + 20,
      gap: 10,
      paddingTop: 4,
    },
    declineSheetBtn: {
      flex: 1,
      paddingVertical: 14,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: colors.statusNew + "60",
      alignItems: "center",
      backgroundColor: colors.statusNew + "10",
    },
    declineSheetBtnText: { fontSize: 14, fontWeight: "600" as const, color: colors.statusNew },
    confirmSheetBtn: {
      flex: 2,
      paddingVertical: 14,
      borderRadius: 12,
      backgroundColor: colors.primary,
      alignItems: "center",
    },
    confirmSheetBtnText: { fontSize: 14, fontWeight: "700" as const, color: "#fff" },
    availOverlay: {
      flex: 1,
      backgroundColor: "rgba(0,0,0,0.5)",
      justifyContent: "flex-end",
    },
    availSheet: {
      backgroundColor: colors.background,
      borderTopLeftRadius: 24,
      borderTopRightRadius: 24,
      maxHeight: "85%",
    },
    calendarRow: {
      paddingBottom: 12,
    },
    calendarContent: {
      paddingHorizontal: 16,
      gap: 8,
      flexDirection: "row",
      alignItems: "center",
    },
    dateCell: {
      width: 52,
      height: 64,
      borderRadius: 12,
      borderWidth: 1.5,
      borderColor: colors.border,
      backgroundColor: colors.background,
      alignItems: "center",
      justifyContent: "center",
      gap: 2,
    },
    dateCellSelected: {
      backgroundColor: colors.primary,
      borderColor: colors.primary,
    },
    dateCellRange: {
      backgroundColor: colors.primary + "20",
      borderColor: colors.primary + "40",
    },
    dateCellOccupied: {
      backgroundColor: colors.muted,
      borderColor: colors.border,
      opacity: 0.5,
    },
    dateCellDay: {
      fontSize: 10,
      color: colors.mutedForeground,
      fontWeight: "500" as const,
    },
    dateCellDaySelected: { color: "#fff" },
    dateCellNum: {
      fontSize: 16,
      fontWeight: "700" as const,
      color: colors.foreground,
    },
    dateCellNumSelected: { color: "#fff" },
    roomGrid: {
      paddingHorizontal: 16,
      gap: 10,
    },
    roomRow: {
      flexDirection: "row",
      gap: 10,
    },
    roomCell: {
      flex: 1,
      borderRadius: 12,
      padding: 12,
      borderWidth: 1.5,
      borderColor: colors.border,
      backgroundColor: colors.background,
    },
    roomCellAvail: {
      borderColor: colors.statusCompleted + "60",
      backgroundColor: colors.statusCompleted + "08",
    },
    roomCellUnavail: {
      borderColor: colors.border,
      backgroundColor: colors.muted,
      opacity: 0.6,
    },
    roomNum: {
      fontSize: 16,
      fontWeight: "800" as const,
      color: colors.foreground,
      marginBottom: 2,
    },
    roomType: {
      fontSize: 11,
      color: colors.mutedForeground,
      marginBottom: 6,
    },
    availIndicator: {
      flexDirection: "row",
      alignItems: "center",
      gap: 4,
    },
    availDot: {
      width: 7,
      height: 7,
      borderRadius: 4,
    },
    availText: {
      fontSize: 11,
      fontWeight: "600" as const,
    },
    sectionLabel: {
      fontSize: 13,
      fontWeight: "700" as const,
      color: colors.mutedForeground,
      paddingHorizontal: 20,
      paddingTop: 16,
      paddingBottom: 8,
      letterSpacing: 0.5,
    },
    checkAvailBtn: {
      marginHorizontal: 20,
      marginTop: 4,
      marginBottom: 8,
      paddingVertical: 13,
      borderRadius: 12,
      backgroundColor: colors.primary,
      alignItems: "center",
    },
    checkAvailBtnText: { color: "#fff", fontSize: 15, fontWeight: "700" as const },
    legendRow: {
      flexDirection: "row",
      gap: 16,
      paddingHorizontal: 20,
      paddingBottom: 12,
    },
    legendItem: { flexDirection: "row", alignItems: "center", gap: 5 },
    legendDot: { width: 10, height: 10, borderRadius: 5 },
    legendText: { fontSize: 12, color: colors.mutedForeground },
    successBanner: {
      position: "absolute",
      top: topPad + 10,
      left: 16,
      right: 16,
      backgroundColor: colors.statusCompleted,
      borderRadius: 14,
      padding: 14,
      flexDirection: "row",
      alignItems: "center",
      gap: 10,
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.2,
      shadowRadius: 10,
      elevation: 10,
    },
    successBannerText: { color: "#fff", fontSize: 14, fontWeight: "700" as const, flex: 1 },
    successBannerSub: { color: "rgba(255,255,255,0.8)", fontSize: 12, flex: 1 },
    confirmedSection: {
      marginHorizontal: 20,
      marginBottom: 14,
      padding: 14,
      borderRadius: 12,
      backgroundColor: colors.statusCompleted + "12",
      borderWidth: 1,
      borderColor: colors.statusCompleted + "30",
      flexDirection: "row",
      alignItems: "center",
      gap: 10,
    },
    confirmedLabel: { fontSize: 12, color: colors.statusCompleted, fontWeight: "600" as const },
    confirmedId: { fontSize: 13, fontWeight: "800" as const, color: colors.foreground },
  });

  const formatTimeAgo = (iso: string) => {
    const diff = Math.floor((Date.now() - new Date(iso).getTime()) / 60000);
    if (diff < 1) return "Just now";
    if (diff < 60) return `${diff}m ago`;
    return `${Math.floor(diff / 60)}h ago`;
  };

  const renderCard = ({ item }: { item: BookingRequest }) => (
    <View style={styles.card}>
      <View style={styles.cardTop}>
        <View style={[styles.typeBadge, { backgroundColor: getTypeColor(item.type) + "20" }]}>
          <Text style={[styles.typeBadgeText, { color: getTypeColor(item.type) }]}>
            {getTypeLabel(item.type).toUpperCase()}
          </Text>
        </View>
        <Text style={styles.cardTime}>{formatTimeAgo(item.requestedAt)}</Text>
      </View>

      <Text style={styles.cardRoom}>Room {item.roomNumber}</Text>
      <Text style={styles.cardGuest}>{item.guestName} · {item.guests} Guest{item.guests > 1 ? "s" : ""}</Text>

      <View style={styles.datesRow}>
        <View style={styles.dateItem}>
          <Text style={styles.dateLabel}>CHECK-IN</Text>
          <Text style={styles.dateValue}>{item.checkIn}</Text>
        </View>
        <View style={styles.nightsBadge}>
          <Text style={styles.nightsText}>{item.nights}N</Text>
        </View>
        <View style={styles.dateItem}>
          <Text style={styles.dateLabel}>CHECK-OUT</Text>
          <Text style={styles.dateValue}>{item.checkOut}</Text>
        </View>
      </View>

      <View style={styles.cardAmount}>
        <Text style={styles.guestCount}>{item.ratePlan}</Text>
        <Text style={styles.totalAmount}>₹{item.totalAmount.toLocaleString("en-IN")}</Text>
      </View>

      {item.status === "new" && (
        <View style={styles.cardActions}>
          <Pressable style={styles.viewBtn} onPress={() => setSelectedBooking(item)}>
            <Text style={styles.viewBtnText}>Details</Text>
          </Pressable>
          <Pressable style={styles.availBtn} onPress={() => { setSelectedBooking(item); setShowAvailability(true); }}>
            <Text style={styles.availBtnText}>Check Avail.</Text>
          </Pressable>
          <Pressable style={styles.confirmBtn} onPress={() => { setSelectedBooking(item); setShowConfirm(true); }}>
            <Text style={styles.confirmBtnText}>Confirm</Text>
          </Pressable>
        </View>
      )}

      {item.status === "confirmed" && (
        <View style={styles.confirmedSection}>
          <Feather name="check-circle" size={20} color={colors.statusCompleted} />
          <View>
            <Text style={styles.confirmedLabel}>BOOKING CONFIRMED</Text>
            <Text style={styles.confirmedId}>{item.bookingId}</Text>
          </View>
        </View>
      )}
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerRow}>
          <Pressable style={styles.backBtn} onPress={() => router.back()}>
            <Feather name="arrow-left" size={22} color={colors.foreground} />
          </Pressable>
          <Text style={styles.headerTitle}>Room Booking</Text>
          <Feather name="calendar" size={20} color={colors.mutedForeground} />
        </View>
        <View style={styles.tabsRow}>
          {tabs.map((t) => (
            <Pressable
              key={t.key}
              style={[styles.tab, activeTab === t.key && styles.tabActive]}
              onPress={() => setActiveTab(t.key)}
            >
              <Text style={[styles.tabText, activeTab === t.key && styles.tabTextActive]}>
                {t.label}
              </Text>
              <View style={[styles.tabBadge, activeTab === t.key && styles.tabBadgeActive]}>
                <Text style={[styles.tabBadgeText, activeTab === t.key && styles.tabBadgeTextActive]}>
                  {counts[t.key]}
                </Text>
              </View>
            </Pressable>
          ))}
        </View>
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        style={styles.list}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Feather name="calendar" size={48} color={colors.border} />
            <Text style={styles.emptyText}>No {activeTab} bookings</Text>
            <Text style={styles.emptySubtext}>Booking requests will appear here</Text>
          </View>
        }
        ListFooterComponent={<View style={styles.bottomPad} />}
        renderItem={renderCard}
      />

      {/* Detail Sheet */}
      <Modal visible={!!selectedBooking && !showAvailability && !showConfirm} transparent animationType="slide">
        <Pressable style={styles.overlay} onPress={() => setSelectedBooking(null)} />
        {selectedBooking && (
          <View style={styles.detailSheet}>
            <View style={styles.sheetHandle} />
            <View style={styles.sheetHeader}>
              <Text style={styles.sheetTitle}>Booking Details</Text>
              <Pressable style={styles.closeBtn} onPress={() => setSelectedBooking(null)}>
                <Feather name="x" size={16} color={colors.foreground} />
              </Pressable>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              <View style={styles.detailSection}>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Room</Text>
                  <Text style={styles.detailValue}>Room {selectedBooking.roomNumber}</Text>
                </View>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Guest</Text>
                  <Text style={styles.detailValue}>{selectedBooking.guestName}</Text>
                </View>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Type</Text>
                  <Text style={[styles.detailValue, { color: getTypeColor(selectedBooking.type) }]}>
                    {getTypeLabel(selectedBooking.type)}
                  </Text>
                </View>
                <View style={styles.dividerRow} />
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Check-in</Text>
                  <Text style={styles.detailValue}>{selectedBooking.checkIn}</Text>
                </View>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Check-out</Text>
                  <Text style={styles.detailValue}>{selectedBooking.checkOut}</Text>
                </View>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Nights</Text>
                  <Text style={styles.detailValue}>{selectedBooking.nights}</Text>
                </View>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Guests</Text>
                  <Text style={styles.detailValue}>{selectedBooking.guests} Adults</Text>
                </View>
              </View>

              <View style={styles.detailSection}>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Rate Plan</Text>
                  <Text style={styles.detailValue}>{selectedBooking.ratePlan}</Text>
                </View>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Price / Night</Text>
                  <Text style={styles.detailValue}>₹{selectedBooking.pricePerNight.toLocaleString("en-IN")}</Text>
                </View>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Taxes & Charges</Text>
                  <Text style={styles.detailValue}>₹{selectedBooking.taxes.toLocaleString("en-IN")}</Text>
                </View>
                <View style={styles.dividerRow} />
                <View style={styles.detailRow}>
                  <Text style={[styles.detailLabel, { fontWeight: "700" as const }]}>Total Amount</Text>
                  <Text style={styles.detailTotal}>₹{selectedBooking.totalAmount.toLocaleString("en-IN")}</Text>
                </View>
              </View>

              {selectedBooking.note ? (
                <View style={styles.detailSection}>
                  <Text style={styles.detailLabel}>Note from Guest</Text>
                  <Text style={[styles.detailValue, { marginTop: 4 }]}>{selectedBooking.note}</Text>
                </View>
              ) : null}

              {selectedBooking.bookingId ? (
                <View style={[styles.detailSection, { backgroundColor: colors.statusCompleted + "12", borderWidth: 1, borderColor: colors.statusCompleted + "30" }]}>
                  <Text style={[styles.detailLabel, { color: colors.statusCompleted }]}>Booking ID</Text>
                  <Text style={[styles.detailValue, { color: colors.statusCompleted, fontSize: 15 }]}>{selectedBooking.bookingId}</Text>
                </View>
              ) : null}
            </ScrollView>

            {selectedBooking.status === "new" && (
              <View style={styles.sheetActions}>
                <Pressable style={styles.declineSheetBtn} onPress={() => handleDeclineBooking(selectedBooking)}>
                  <Text style={styles.declineSheetBtnText}>Decline</Text>
                </Pressable>
                <Pressable
                  style={styles.confirmSheetBtn}
                  onPress={() => { setShowConfirm(true); }}
                >
                  <Text style={styles.confirmSheetBtnText}>Confirm Booking</Text>
                </Pressable>
              </View>
            )}
          </View>
        )}
      </Modal>

      {/* Availability Check Modal */}
      <Modal visible={showAvailability} transparent animationType="slide">
        <View style={styles.availOverlay}>
          <View style={styles.availSheet}>
            <View style={styles.sheetHandle} />
            <View style={styles.sheetHeader}>
              <Text style={styles.sheetTitle}>Availability Check</Text>
              <Pressable style={styles.closeBtn} onPress={() => { setShowAvailability(false); setCheckedAvailability(false); }}>
                <Feather name="x" size={16} color={colors.foreground} />
              </Pressable>
            </View>

            <Text style={styles.sectionLabel}>SELECT DATES</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={styles.calendarRow}
            >
              <View style={styles.calendarContent}>
                {CALENDAR_DATES.map((d, i) => {
                  const isOccupied = OCCUPIED_DATES.includes(i);
                  const isCheckIn = selectedCheckIn === i;
                  const isCheckOut = selectedCheckOut === i;
                  const isInRange = i > selectedCheckIn && i < selectedCheckOut;
                  const isSelected = isCheckIn || isCheckOut;
                  return (
                    <Pressable
                      key={i}
                      style={[
                        styles.dateCell,
                        isOccupied && !isSelected && styles.dateCellOccupied,
                        isInRange && styles.dateCellRange,
                        isSelected && styles.dateCellSelected,
                      ]}
                      onPress={() => {
                        if (isOccupied) return;
                        setCheckedAvailability(false);
                        if (i <= selectedCheckIn) {
                          setSelectedCheckIn(i);
                          setSelectedCheckOut(Math.max(i + 1, selectedCheckOut));
                        } else if (i <= selectedCheckOut) {
                          setSelectedCheckOut(i);
                        } else {
                          setSelectedCheckOut(i);
                        }
                      }}
                    >
                      <Text style={[styles.dateCellDay, isSelected && styles.dateCellDaySelected]}>
                        {dayName(d)}
                      </Text>
                      <Text style={[styles.dateCellNum, isSelected && styles.dateCellNumSelected]}>
                        {d.getDate()}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </ScrollView>

            <View style={styles.legendRow}>
              <View style={styles.legendItem}>
                <View style={[styles.legendDot, { backgroundColor: colors.primary }]} />
                <Text style={styles.legendText}>Selected</Text>
              </View>
              <View style={styles.legendItem}>
                <View style={[styles.legendDot, { backgroundColor: colors.statusCompleted }]} />
                <Text style={styles.legendText}>Available</Text>
              </View>
              <View style={styles.legendItem}>
                <View style={[styles.legendDot, { backgroundColor: colors.border }]} />
                <Text style={styles.legendText}>Occupied</Text>
              </View>
            </View>

            <Pressable
              style={styles.checkAvailBtn}
              onPress={() => {
                if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                setCheckedAvailability(true);
              }}
            >
              <Text style={styles.checkAvailBtnText}>Check Availability</Text>
            </Pressable>

            {checkedAvailability && (
              <>
                <Text style={[styles.sectionLabel, { paddingTop: 4 }]}>
                  ROOMS — {formatDate(CALENDAR_DATES[selectedCheckIn])} to {formatDate(CALENDAR_DATES[selectedCheckOut])}
                </Text>
                <ScrollView showsVerticalScrollIndicator={false} style={{ maxHeight: 220 }}>
                  <View style={styles.roomGrid}>
                    {Array.from({ length: Math.ceil(ROOMS.length / 2) }, (_, i) => (
                      <View style={styles.roomRow} key={i}>
                        {ROOMS.slice(i * 2, i * 2 + 2).map((room) => (
                          <View
                            key={room.roomNumber}
                            style={[
                              styles.roomCell,
                              room.isAvailable ? styles.roomCellAvail : styles.roomCellUnavail,
                            ]}
                          >
                            <Text style={styles.roomNum}>Room {room.roomNumber}</Text>
                            <Text style={styles.roomType}>{room.type} · Fl.{room.floor}</Text>
                            <View style={styles.availIndicator}>
                              <View style={[styles.availDot, { backgroundColor: room.isAvailable ? colors.statusCompleted : colors.border }]} />
                              <Text style={[styles.availText, { color: room.isAvailable ? colors.statusCompleted : colors.mutedForeground }]}>
                                {room.isAvailable ? "Available" : "Occupied"}
                              </Text>
                            </View>
                            {room.isAvailable && (
                              <Text style={[styles.roomType, { marginTop: 4 }]}>₹{room.pricePerNight.toLocaleString("en-IN")}/night</Text>
                            )}
                          </View>
                        ))}
                      </View>
                    ))}
                    <View style={{ height: insets.bottom + 16 }} />
                  </View>
                </ScrollView>
              </>
            )}
          </View>
        </View>
      </Modal>

      {/* Confirm Booking Modal */}
      <Modal visible={showConfirm} transparent animationType="slide">
        <View style={styles.availOverlay}>
          <View style={styles.detailSheet}>
            <View style={styles.sheetHandle} />
            <View style={styles.sheetHeader}>
              <Text style={styles.sheetTitle}>Confirm Booking</Text>
              <Pressable style={styles.closeBtn} onPress={() => setShowConfirm(false)}>
                <Feather name="x" size={16} color={colors.foreground} />
              </Pressable>
            </View>

            {selectedBooking && (
              <ScrollView showsVerticalScrollIndicator={false}>
                <View style={styles.detailSection}>
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Guest</Text>
                    <Text style={styles.detailValue}>{selectedBooking.guestName}</Text>
                  </View>
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Room</Text>
                    <Text style={styles.detailValue}>Room {selectedBooking.roomNumber}</Text>
                  </View>
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Current Check-out</Text>
                    <Text style={styles.detailValue}>{selectedBooking.checkOut}</Text>
                  </View>
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>New Check-out</Text>
                    <Text style={[styles.detailValue, { color: colors.primary }]}>
                      {formatDate(CALENDAR_DATES[selectedCheckOut])}
                    </Text>
                  </View>
                </View>

                <View style={styles.detailSection}>
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Rate Plan</Text>
                    <Text style={styles.detailValue}>{selectedBooking.ratePlan}</Text>
                  </View>
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Price / Night</Text>
                    <Text style={styles.detailValue}>₹{selectedBooking.pricePerNight.toLocaleString("en-IN")}</Text>
                  </View>
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Taxes</Text>
                    <Text style={styles.detailValue}>₹{selectedBooking.taxes.toLocaleString("en-IN")}</Text>
                  </View>
                  <View style={styles.dividerRow} />
                  <View style={styles.detailRow}>
                    <Text style={[styles.detailLabel, { fontWeight: "700" as const }]}>Total Amount</Text>
                    <Text style={styles.detailTotal}>₹{selectedBooking.totalAmount.toLocaleString("en-IN")}</Text>
                  </View>
                </View>

                <View style={[styles.detailSection, { backgroundColor: colors.statusInProgress + "12", borderWidth: 1, borderColor: colors.statusInProgress + "30" }]}>
                  <Text style={[styles.detailLabel, { color: colors.statusInProgress }]}>CONFIRMING WILL</Text>
                  <Text style={[styles.detailValue, { marginTop: 4, lineHeight: 20 }]}>
                    Extend the stay and send confirmation to the guest. The room will be blocked for the new dates.
                  </Text>
                </View>
              </ScrollView>
            )}

            {selectedBooking && (
              <View style={styles.sheetActions}>
                <Pressable style={styles.declineSheetBtn} onPress={() => setShowConfirm(false)}>
                  <Text style={styles.declineSheetBtnText}>Cancel</Text>
                </Pressable>
                <Pressable style={styles.confirmSheetBtn} onPress={() => handleConfirmBooking(selectedBooking)}>
                  <Text style={styles.confirmSheetBtnText}>Confirm Booking</Text>
                </Pressable>
              </View>
            )}
          </View>
        </View>
      </Modal>

      {/* Success Banner */}
      {confirmedBooking && (
        <View style={styles.successBanner}>
          <Feather name="check-circle" size={22} color="#fff" />
          <View>
            <Text style={styles.successBannerText}>Booking Confirmed!</Text>
            <Text style={styles.successBannerSub}>{confirmedBooking.bookingId}</Text>
          </View>
        </View>
      )}
    </View>
  );
}
