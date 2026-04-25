import { Feather } from "@expo/vector-icons";
import React, { useState } from "react";
import {
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";
import { formatTimeAgo } from "@/utils/serviceHelpers";

export default function ChatScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { chatMessages, sendChatMessage, markChatRead } = useApp();
  const [selectedRoom, setSelectedRoom] = useState<string | null>(null);
  const [inputText, setInputText] = useState("");

  const topPad = Platform.OS === "web" ? 67 : insets.top;

  const conversations = Array.from(
    chatMessages.reduce((acc, msg) => {
      if (!acc.has(msg.roomNumber)) {
        acc.set(msg.roomNumber, { roomNumber: msg.roomNumber, guestName: msg.guestName, messages: [] });
      }
      acc.get(msg.roomNumber)!.messages.push(msg);
      return acc;
    }, new Map<string, { roomNumber: string; guestName: string; messages: typeof chatMessages }>())
  ).map(([, v]) => v);

  const selectedConvo = selectedRoom
    ? conversations.find((c) => c.roomNumber === selectedRoom)
    : null;

  const unreadCount = (roomNumber: string) =>
    chatMessages.filter((m) => m.roomNumber === roomNumber && !m.isRead && !m.isStaff).length;

  const handleSend = () => {
    if (!inputText.trim() || !selectedRoom) return;
    const convo = conversations.find((c) => c.roomNumber === selectedRoom);
    sendChatMessage(selectedRoom, convo?.guestName || "Guest", inputText.trim(), true);
    setInputText("");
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
    headerTitle: { fontSize: 20, fontWeight: "800" as const, color: colors.foreground },
    headerSub: { fontSize: 12, color: colors.mutedForeground },
    convItem: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: colors.background,
      paddingHorizontal: 16,
      paddingVertical: 14,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    avatar: {
      width: 46,
      height: 46,
      borderRadius: 23,
      backgroundColor: colors.primary + "20",
      justifyContent: "center",
      alignItems: "center",
      marginRight: 12,
    },
    avatarText: { fontSize: 18, fontWeight: "700" as const, color: colors.primary },
    convInfo: { flex: 1 },
    convRoom: { fontSize: 15, fontWeight: "700" as const, color: colors.foreground },
    convName: { fontSize: 12, color: colors.mutedForeground },
    convLastMsg: { fontSize: 13, color: colors.mutedForeground, marginTop: 2 },
    convMeta: { alignItems: "flex-end", gap: 4 },
    convTime: { fontSize: 11, color: colors.mutedForeground },
    unreadBadge: {
      minWidth: 20,
      height: 20,
      borderRadius: 10,
      backgroundColor: colors.primary,
      justifyContent: "center",
      alignItems: "center",
      paddingHorizontal: 5,
    },
    unreadText: { fontSize: 11, color: "#fff", fontWeight: "700" as const },
    chatContainer: { flex: 1 },
    msgList: { flex: 1, paddingHorizontal: 16, paddingVertical: 8 },
    msgBubble: {
      maxWidth: "75%",
      padding: 12,
      borderRadius: 16,
      marginBottom: 8,
    },
    guestBubble: {
      alignSelf: "flex-start",
      backgroundColor: colors.background,
      borderBottomLeftRadius: 4,
      borderWidth: 1,
      borderColor: colors.border,
    },
    staffBubble: {
      alignSelf: "flex-end",
      backgroundColor: colors.primary,
      borderBottomRightRadius: 4,
    },
    msgText: { fontSize: 14, lineHeight: 20 },
    guestMsgText: { color: colors.foreground },
    staffMsgText: { color: "#fff" },
    msgTime: { fontSize: 10, marginTop: 4 },
    guestMsgTime: { color: colors.mutedForeground },
    staffMsgTime: { color: "rgba(255,255,255,0.7)" },
    senderLabel: { fontSize: 11, fontWeight: "600" as const, marginBottom: 2 },
    inputArea: {
      backgroundColor: colors.background,
      borderTopWidth: 1,
      borderTopColor: colors.border,
      paddingHorizontal: 16,
      paddingVertical: 10,
      paddingBottom: Platform.OS === "web" ? 34 : insets.bottom + 10,
      flexDirection: "row",
      alignItems: "center",
      gap: 10,
    },
    textInput: {
      flex: 1,
      backgroundColor: colors.muted,
      borderRadius: 20,
      paddingHorizontal: 16,
      paddingVertical: 10,
      fontSize: 14,
      color: colors.foreground,
      maxHeight: 100,
    },
    sendBtn: {
      width: 40,
      height: 40,
      borderRadius: 20,
      backgroundColor: colors.primary,
      justifyContent: "center",
      alignItems: "center",
    },
    emptyChatState: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
      gap: 12,
    },
    emptyChatText: {
      fontSize: 16,
      fontWeight: "600" as const,
      color: colors.foreground,
    },
    emptyChatSub: {
      fontSize: 13,
      color: colors.mutedForeground,
    },
  });

  if (selectedConvo) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <Pressable style={styles.backBtn} onPress={() => setSelectedRoom(null)}>
            <Feather name="arrow-left" size={22} color={colors.foreground} />
          </Pressable>
          <View>
            <Text style={styles.headerTitle}>Room {selectedConvo.roomNumber}</Text>
            <Text style={styles.headerSub}>{selectedConvo.guestName}</Text>
          </View>
        </View>
        <KeyboardAvoidingView
          style={styles.chatContainer}
          behavior={Platform.OS === "ios" ? "padding" : undefined}
        >
          <FlatList
            data={selectedConvo.messages}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.msgList}
            renderItem={({ item }) => (
              <View style={[styles.msgBubble, item.isStaff ? styles.staffBubble : styles.guestBubble]}>
                {!item.isStaff && (
                  <Text style={[styles.senderLabel, { color: colors.primary }]}>
                    {item.guestName}
                  </Text>
                )}
                <Text style={[styles.msgText, item.isStaff ? styles.staffMsgText : styles.guestMsgText]}>
                  {item.message}
                </Text>
                <Text style={[styles.msgTime, item.isStaff ? styles.staffMsgTime : styles.guestMsgTime]}>
                  {formatTimeAgo(item.timestamp)}
                </Text>
              </View>
            )}
          />
          <View style={styles.inputArea}>
            <TextInput
              style={styles.textInput}
              placeholder="Type a message..."
              placeholderTextColor={colors.mutedForeground}
              value={inputText}
              onChangeText={setInputText}
              multiline
            />
            <Pressable style={styles.sendBtn} onPress={handleSend}>
              <Feather name="send" size={16} color="#fff" />
            </Pressable>
          </View>
        </KeyboardAvoidingView>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Chat / Messages</Text>
          <Text style={styles.headerSub}>{conversations.length} conversations</Text>
        </View>
      </View>

      {conversations.length === 0 ? (
        <View style={styles.emptyChatState}>
          <Feather name="message-circle" size={48} color={colors.border} />
          <Text style={styles.emptyChatText}>No conversations yet</Text>
          <Text style={styles.emptyChatSub}>Guest messages will appear here</Text>
        </View>
      ) : (
        <FlatList
          data={conversations}
          keyExtractor={(item) => item.roomNumber}
          renderItem={({ item }) => {
            const lastMsg = item.messages[item.messages.length - 1];
            const count = unreadCount(item.roomNumber);
            return (
              <Pressable
                style={styles.convItem}
                onPress={() => {
                  setSelectedRoom(item.roomNumber);
                  markChatRead(item.roomNumber);
                }}
              >
                <View style={styles.avatar}>
                  <Text style={styles.avatarText}>{item.guestName.charAt(0)}</Text>
                </View>
                <View style={styles.convInfo}>
                  <Text style={styles.convRoom}>Room {item.roomNumber}</Text>
                  <Text style={styles.convName}>{item.guestName}</Text>
                  <Text style={styles.convLastMsg} numberOfLines={1}>
                    {lastMsg?.message}
                  </Text>
                </View>
                <View style={styles.convMeta}>
                  <Text style={styles.convTime}>{formatTimeAgo(lastMsg?.timestamp)}</Text>
                  {count > 0 && (
                    <View style={styles.unreadBadge}>
                      <Text style={styles.unreadText}>{count}</Text>
                    </View>
                  )}
                </View>
              </Pressable>
            );
          }}
        />
      )}
    </View>
  );
}
