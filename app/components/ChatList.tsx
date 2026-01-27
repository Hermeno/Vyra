import React from 'react';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  Image,
  Pressable,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Chat } from '../types';

interface ChatListProps {
  chats: Chat[];
  onSelectChat: (chat: Chat) => void;
}

const ChatList: React.FC<ChatListProps> = ({ chats, onSelectChat }) => {
  return (
    <View className="flex-1 bg-white dark:bg-slate-900">
      <ScrollView
        contentContainerClassName="px-6 py-8 pb-24"
        showsVerticalScrollIndicator={false}
      >
        {/* Título */}
        <Text className="text-3xl font-black text-gray-900 dark:text-white mb-8">
          Mensagens
        </Text>

        {/* Search Bar */}
        <View className="relative mb-10">
          <TextInput
            placeholder="Buscar amigos ou grupos..."
            placeholderTextColor="#9CA3AF"
            className="w-full bg-gray-50 dark:bg-slate-800 rounded-3xl py-4 pl-14 pr-6 text-sm text-gray-900 dark:text-white"
          />
          <Ionicons
            name="search"
            size={20}
            className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400"
          />
        </View>

        {/* Lista de chats */}
        <View className="space-y-3">
          {chats.map(chat => (
            <Pressable
              key={chat.id}
              onPress={() => onSelectChat(chat)}
              className="flex-row items-center p-4 bg-white dark:bg-slate-800 rounded-3xl border border-gray-50 dark:border-slate-800 active:scale-[0.98]"
            >
              {/* Avatar */}
              <View className="relative">
                <Image
                  source={{ uri: chat.avatar }}
                  className="w-16 h-16 rounded-3xl"
                />
                <View className="absolute -bottom-1 -right-1 w-5 h-5 bg-green-500 border-4 border-white dark:border-slate-800 rounded-full" />
              </View>

              {/* Conteúdo */}
              <View className="ml-5 flex-1 min-w-0">
                <View className="flex-row justify-between items-center mb-1">
                  <Text
                    numberOfLines={1}
                    className="font-black text-gray-900 dark:text-white text-base"
                  >
                    {chat.userName}
                  </Text>
                  <Text className="text-[10px] text-gray-400 dark:text-gray-500 font-black uppercase">
                    Agora
                  </Text>
                </View>

                <Text
                  numberOfLines={1}
                  className="text-sm text-gray-500 dark:text-gray-400 opacity-80"
                >
                  {chat.lastMessage}
                </Text>
              </View>

              {/* Badge */}
              <View className="ml-4">
                <View className="w-6 h-6 bg-indigo-600 dark:bg-indigo-500 rounded-full items-center justify-center">
                  <Text className="text-[10px] text-white font-black">2</Text>
                </View>
              </View>
            </Pressable>
          ))}
        </View>
      </ScrollView>
    </View>
  );
};

export default ChatList;
