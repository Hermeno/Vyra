import { Header } from "@/components/Header";
import { AntDesign } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React, { useEffect, useState } from "react";
import { Image, ScrollView, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useUser } from "../contexts/UserContext";

type SimpleProfile = {
  id: string;
  name?: string;
  avatar?: string;
};

type Conversation = {
  id: string;
  name: string;
  lastMessage: string;
  time: string;
  unread: boolean;
  avatar: string;
};

export default function ConversationsScreen() {
  const router = useRouter();
  const { user } = useUser();

  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [loadingConvs, setLoadingConvs] = useState(false);

  useEffect(() => {
    let mounted = true;
    if (!user?.id) {
      setConversations([]);
      return;
    }

    (async () => {
      setLoadingConvs(true);
      try {
        const firebaseDb = await import('../src/services/firebaseDb.service');
        // fetch chats where current user participates
        const chats: any[] = await firebaseDb.getChatsForUser(user.id);

        // For each chat, determine the other participant, load their profile and last message
        const convs = await Promise.all(chats.map(async (c) => {
          try {
            const otherId = (c.user1_id === user.id) ? c.user2_id : c.user1_id;
            const profile: any = await firebaseDb.getUserByUid(otherId);
            const last: any = await firebaseDb.getLastMessageForChat(c.id);
            const lastText = last ? (last.content || last.text || '') : '';
            const isMe = last ? ((last.sender_id || last.sender) === user.id) : false;
            // format time
            let time = '';
            if (last && last.sent_at) {
              try {
                const sent = last.sent_at?.toDate ? last.sent_at.toDate() : (last.sent_at.seconds ? new Date(last.sent_at.seconds * 1000) : new Date(last.sent_at));
                time = sent.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
              } catch (err) {
                time = '';
              }
            }
            return {
              id: c.id,
              name: profile ? (profile.name || profile.display_name || profile.nome || 'Usuário') : 'Usuário',
              lastMessage: isMe ? `Você: ${lastText}` : lastText,
              time,
              unread: !!last && !(last.seen) && !isMe,
              avatar: profile ? (profile.avatar_url || profile.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(profile.name || profile.display_name || '')}`) : `https://ui-avatars.com/api/?name=Usu%C3%A1rio`,
            } as Conversation;
          } catch (e) {
            return null;
          }
        }));

        const filtered = convs.filter((c) => c) as Conversation[];
        if (!mounted) return;
        setConversations(filtered);
      } catch (e) {
        console.warn('loadConversations failed', e);
      } finally {
        if (mounted) setLoadingConvs(false);
      }
    })();

    return () => { mounted = false; };
  }, [user?.id]);

  return (
    <SafeAreaView className="flex-1 bg-white">
      <StatusBar style="dark" />
      <Header
        // title="Vyra"
        showHomeIcons={true}
        // onHeartPress={() => router.push("/favorites")}
        onSearchPress={() => router.push("/search")}
        onUserPress={() => router.push("/profile")}
      />


        <View className="flex-row items-center justify-between px-4 py-4 border-b border-gray-100 bg-white">
          {/* Botão principal (maior, borda apenas) */}
          <TouchableOpacity
            onPress={() => router.push("/quezzes-categories")}
            className="flex-1 px-6 py-5 mr-2 rounded-2xl border-2 border-emerald-500 bg-transparent active:bg-emerald-50"
          >
            <Text className="text-center font-medium text-emerald-600">Comece Quezzes</Text>
          </TouchableOpacity>

          {/* Botão secundário (menor, borda apenas) */}
          <TouchableOpacity
            onPress={() => router.push("/search-profiles")}
            className="w-28 px-4 py-5 rounded-2xl border-2 border-emerald-500 bg-transparent active:bg-emerald-50"
          >
            <View className=" flex-row justify-center  items-center">
              <Text className="text-center font-medium text-emerald-600 text-xs">Add</Text>
              <AntDesign name="user-add" size={16} color="#059669" />
            </View>
          </TouchableOpacity>
        </View>

        {/* Seguindo (rendered using the same conversation row design) */}
        {/* Conversations (fetched from Firestore) */}

      {/* Lista de conversas (um pouco mais altas) */}
          <ScrollView className="flex-1 bg-gray-50">
        {conversations.map((conv) => (
          <TouchableOpacity
            key={conv.id}
            className="flex-row items-center px-4 py-4 bg-white border-b border-gray-100 active:bg-gray-50"
            onPress={() => router.push(`/chatsing?id=${conv.id}` as any)}
          >
            {/* Avatar */}
            <View className="relative">
              {(() => {
                const candidate = conv.avatar;
                const uri = (candidate && typeof candidate === 'string' && candidate.trim()) ? candidate : `https://ui-avatars.com/api/?name=${encodeURIComponent(conv.name || '')}`;
                return <Image source={{ uri }} className="w-14 h-14 rounded-full" />;
              })()}
              {conv.unread && (
                <View className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full border-2 border-white" />
              )}
            </View>

            {/* Conteúdo da conversa */}
            <View className="flex-1 ml-3">
              <View className="flex-row items-center justify-between">
                <Text
                  className={`text-base font-medium ${
                    conv.unread ? "text-gray-800" : "text-gray-600"
                  }`}
                >
                  {conv.name}
                </Text>
                <Text className="text-xs text-gray-500">{conv.time}</Text>
              </View>
              <Text
                className={`text-sm mt-0.5 ${
                  conv.unread ? "text-gray-700 font-medium" : "text-gray-500"
                }`}
                numberOfLines={1}
              >
                {conv.lastMessage}
              </Text>
            </View>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}
