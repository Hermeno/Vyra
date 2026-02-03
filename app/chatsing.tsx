import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useEffect, useRef, useState } from "react"; // <-- IMPORT ESSENCIAL
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useUser } from "../contexts/UserContext";

// Tipagem de mensagem
type Message = {
  id: string;
  text: string;
  time: string;
  isMe: boolean;
  seen?: boolean;
};

// Tipagem do contato
type Contact = {
  id: string;
  name: string;
  avatar: string;
  online: boolean;
};

// messages state will be driven by Firestore

export default function ChatScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();

  const [contactState, setContactState] = useState<Contact | null>(null);
  const [input, setInput] = React.useState("");
  const { user } = useUser();

  const [messagesState, setMessagesState] = useState<Message[]>([]);
  const scrollRef = useRef<any>(null);
  const chatIdRef = useRef<string | null>(null);
  const unsubRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    let mounted = true;
    (async () => {
      if (!id) return;
      try {
        const db = await import("../src/services/firebaseDb.service");

        // Try to load param as a user uid first
        const p: any = await db.getUserByUid(id as string);
        if (!mounted) return;
        if (p) {
          setContactState({ id: p.id || id, name: p.name || p.display_name || p.nome || "Usuário", avatar: p.avatar_url || p.avatar || "" , online: false });
          return;
        }

        // If no user found, try treating `id` as a chatId
        const chat: any = await db.getChatById(id as string);
        if (chat) {
          // determine other participant
          const otherId = chat.user1_id === (user?.id) ? chat.user2_id : chat.user1_id;
          const other: any = await db.getUserByUid(otherId);
          if (!mounted) return;
          if (other) {
            setContactState({ id: other.id || otherId, name: other.name || other.display_name || other.nome || "Usuário", avatar: other.avatar_url || other.avatar || "", online: false });
            // store chatId so subscription can use it directly
            chatIdRef.current = chat.id;
          }
        }
      } catch (e) {
        console.warn("chatsing: failed to load contact or chat", e);
      }
    })();
    return () => { mounted = false; };
  }, [id]);

  // subscribe to messages for this chat (create chat if needed)
  useEffect(() => {
    let mounted = true;
    const start = async () => {
      if (!id || !user?.id) return;
      const db = await import("../src/services/firebaseDb.service");

      // If a chatId was already stored (we opened via chat id), use it.
      if (chatIdRef.current) {
        const chatId = chatIdRef.current;
        const unsub = db.listenMessages(chatId, (docs: any[]) => {
          if (!mounted) return;
          const mapped: Message[] = docs.map((d) => ({
            id: d.id,
            text: d.content || d.text || "",
            time: d.sent_at ? (d.sent_at?.toDate ? d.sent_at.toDate().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : new Date(d.sent_at.seconds * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })) : "",
            isMe: (d.sender_id || d.sender) === user.id,
            seen: !!d.seen,
          }));
          setMessagesState(mapped);
          setTimeout(() => scrollRef.current?.scrollToEnd?.({ animated: true }), 80);
        });
        unsubRef.current = unsub;
        return;
      }

      // find existing chat between current user and the id param (treat id as other user id)
      const chat = await db.getChatBetween(user.id, id as string);
      let chatId = chat?.id || null;
      if (!chatId) {
        // create chat document
        const created: any = await db.createChat(user.id, id as string);
        chatId = created?.id || null;
      }

      if (!chatId) return;
      chatIdRef.current = chatId;

      // subscribe
      const unsub = db.listenMessages(chatId, (docs: any[]) => {
        if (!mounted) return;
        const mapped: Message[] = docs.map((d) => ({
          id: d.id,
          text: d.content || d.text || "",
          time: d.sent_at ? (d.sent_at?.toDate ? d.sent_at.toDate().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : new Date(d.sent_at.seconds * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })) : "",
          isMe: (d.sender_id || d.sender) === user.id,
          seen: !!d.seen,
        }));
        setMessagesState(mapped);
        // scroll to end shortly after render
        setTimeout(() => scrollRef.current?.scrollToEnd?.({ animated: true }), 80);
      });
      unsubRef.current = unsub;
    };

    start().catch((e) => console.warn('chatsing subscribe failed', e));

    return () => {
      mounted = false;
      if (unsubRef.current) unsubRef.current();
      unsubRef.current = null;
    };
  }, [id, user?.id]);

  const handleSend = async () => {
    if (!input.trim()) return;
    const text = input.trim();
    setInput("");

    try {
      const db = await import("../src/services/firebaseDb.service");
      let chatId = chatIdRef.current;
      if (!chatId) {
        const created: any = await db.createChat(user?.id || 'unknown', id as string);
        chatId = created?.id;
        chatIdRef.current = chatId;
        // ensure listener is set when chat was just created
        if (chatId && !unsubRef.current) {
          const unsub = db.listenMessages(chatId, (docs: any[]) => {
            const mapped: Message[] = docs.map((d) => ({
              id: d.id,
              text: d.content || d.text || "",
              time: d.sent_at ? (d.sent_at?.toDate ? d.sent_at.toDate().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : new Date(d.sent_at.seconds * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })) : "",
              isMe: (d.sender_id || d.sender) === user?.id,
              seen: !!d.seen,
            }));
            setMessagesState(mapped);
            setTimeout(() => scrollRef.current?.scrollToEnd?.({ animated: true }), 80);
          });
          unsubRef.current = unsub;
        }
      }

      if (chatId) {
        await db.sendMessage(chatId, user?.id || 'unknown', text);
      } else {
        console.warn('chatsing: failed to obtain chatId to send message');
      }
    } catch (e) {
      console.warn('chatsing send failed', e);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-white">
      {/* Header com nome do contato e status */}
      <View className="flex-row items-center justify-between px-4 py-4 border-b border-gray-100 bg-white">
        <View className="flex-row items-center">
          <TouchableOpacity
            onPress={() => router.back()}
            className="p-2 mr-2"
          >
            <Ionicons name="arrow-back" size={24} color="#4B5563" />
          </TouchableOpacity>
          {(() => {
            const uri = (contactState && contactState.avatar && typeof contactState.avatar === 'string' && contactState.avatar.trim()) ? contactState.avatar : 'https://randomuser.me/api/portraits/lego/1.jpg';
            return <Image source={{ uri }} className="w-10 h-10 rounded-full" />;
          })()}
          <View className="ml-3">
            <Text className="text-lg font-bold text-gray-800">
              {contactState?.name || ''}
            </Text>
            <View className="flex-row items-center">
              <View
                className={`w-2 h-2 rounded-full ${
                  (contactState?.online ? "bg-green-500" : "bg-gray-400")
                }`}
              />
              <Text className="ml-1 text-xs text-gray-500">
                {contactState?.online ? "online" : "offline"}
              </Text>
            </View>
          </View>
        </View>

        {/* Ícone de quezzes à direita */}
        <TouchableOpacity className="p-2">
          <Ionicons name="sparkles-outline" size={24} color="#4B5563" />
        </TouchableOpacity>
      </View>

      {/* Mensagens */}
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="flex-1"
      >
        <ScrollView
          ref={scrollRef}
          className="flex-1 px-4 py-4 bg-gray-50"
          contentContainerStyle={{ paddingBottom: 80 }}
        >
          {messagesState.map((msg) => (
            <View
              key={msg.id}
              className={`mb-3 ${msg.isMe ? "items-end" : "items-start"}`}
            >
              <View className={`max-w-[75%] rounded-2xl px-4 py-3 ${msg.isMe ? "bg-emerald-500" : "bg-white border border-gray-100"}`}>
                <Text className={`text-base ${msg.isMe ? "text-white" : "text-gray-800"}`}>
                  {msg.text}
                </Text>
                <View className={`flex-row items-center mt-1 ${msg.isMe ? "justify-end" : "justify-start"}`}>
                  <Text className={`text-xs ${msg.isMe ? "text-emerald-100" : "text-gray-500"}`}>{msg.time}</Text>
                  {msg.isMe && msg.seen && (
                    <Ionicons name="checkmark-done-outline" size={14} color="#E5E7EB" className="ml-1" />
                  )}
                </View>
              </View>
            </View>
          ))}
        </ScrollView>

        {/* Input de mensagem */}
        <View className="absolute bottom-0 left-0 right-0 flex-row items-center px-4 py-3 bg-white border-t border-gray-100">
          <TouchableOpacity className="p-2">
            <Ionicons name="attach-outline" size={24} color="#4B5563" />
          </TouchableOpacity>
          <TextInput
            value={input}
            onChangeText={setInput}
            placeholder="Escreva uma mensagem..."
            placeholderTextColor="#9CA3AF"
            className="flex-1 px-3 py-2 mx-2 text-base text-gray-800 bg-gray-100 rounded-full"
            onSubmitEditing={handleSend}
            returnKeyType="send"
          />
          <TouchableOpacity
            onPress={handleSend}
            className="p-2"
          >
            <Ionicons
              name="send-outline"
              size={24}
              color={input.trim() ? "#10B981" : "#D1D5DB"}
            />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
