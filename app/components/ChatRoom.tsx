import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  Image,
  TextInput,
  Pressable,
  FlatList,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Chat, Message } from '../types';

interface ChatRoomProps {
  chat: Chat;
  onBack: () => void;
}

const ChatRoom: React.FC<ChatRoomProps> = ({ chat, onBack }) => {
  const [messages, setMessages] = useState<Message[]>(
    chat.messages.length > 0
      ? chat.messages
      : [
          {
            id: '1',
            senderId: chat.id,
            senderName: chat.userName,
            text: chat.lastMessage,
            timestamp: Date.now() - 100000,
          },
        ]
  );

  const [inputText, setInputText] = useState('');
  const listRef = useRef<FlatList>(null);

  useEffect(() => {
    listRef.current?.scrollToEnd({ animated: true });
  }, [messages]);

  const handleSend = () => {
    if (!inputText.trim()) return;

    const newMessage: Message = {
      id: Date.now().toString(),
      senderId: 'me',
      senderName: 'Eu',
      text: inputText,
      timestamp: Date.now(),
    };

    setMessages(prev => [...prev, newMessage]);
    setInputText('');
  };

  const renderMessage = ({ item }: { item: Message }) => {
    const isMe = item.senderId === 'me';

    return (
      <View
        className={`flex-row mb-4 ${
          isMe ? 'justify-end' : 'justify-start'
        }`}
      >
        <View
          className={`max-w-[80%] p-4 rounded-3xl ${
            isMe
              ? 'bg-indigo-600 rounded-br-none'
              : 'bg-white dark:bg-slate-800 rounded-bl-none border border-gray-100 dark:border-slate-700'
          }`}
        >
          <Text
            className={`text-sm font-medium leading-relaxed ${
              isMe ? 'text-white' : 'text-gray-800 dark:text-gray-100'
            }`}
          >
            {item.text}
          </Text>

          <Text
            className={`text-[9px] mt-2 font-bold uppercase ${
              isMe
                ? 'text-indigo-200 text-right'
                : 'text-gray-400 dark:text-gray-500'
            }`}
          >
            {new Date(item.timestamp).toLocaleTimeString([], {
              hour: '2-digit',
              minute: '2-digit',
            })}
          </Text>
        </View>
      </View>
    );
  };

  return (
    <KeyboardAvoidingView
      className="flex-1 bg-white dark:bg-slate-900"
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      {/* Header */}
      <View className="flex-row items-center p-5 border-b border-gray-100 dark:border-slate-800">
        <Pressable
          onPress={onBack}
          className="p-3 rounded-2xl bg-gray-50 dark:bg-slate-800 mr-3"
        >
          <Ionicons name="chevron-back" size={20} color="#6366F1" />
        </Pressable>

        <View className="flex-row items-center flex-1">
          <View className="relative">
            <Image
              source={{ uri: chat.avatar }}
              className="w-12 h-12 rounded-2xl"
            />
            <View className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 border-4 border-white dark:border-slate-900 rounded-full" />
          </View>

          <View className="ml-4">
            <Text className="font-black text-gray-900 dark:text-white">
              {chat.userName}
            </Text>
            <Text className="text-[10px] text-green-500 font-black uppercase tracking-widest">
              Ativo Agora
            </Text>
          </View>
        </View>
      </View>

      {/* Messages */}
      <FlatList
        ref={listRef}
        data={messages}
        keyExtractor={item => item.id}
        renderItem={renderMessage}
        contentContainerClassName="p-6"
        showsVerticalScrollIndicator={false}
      />

      {/* Input */}
      <View className="p-4 border-t border-gray-100 dark:border-slate-800">
        <View className="flex-row items-center bg-gray-50 dark:bg-slate-800 rounded-3xl px-2">
          <Pressable className="p-3">
            <Ionicons
              name="ellipsis-vertical"
              size={20}
              color="#9CA3AF"
            />
          </Pressable>

          <TextInput
            value={inputText}
            onChangeText={setInputText}
            placeholder="Digite algo..."
            placeholderTextColor="#9CA3AF"
            className="flex-1 px-2 text-sm text-gray-800 dark:text-white"
            onSubmitEditing={handleSend}
            returnKeyType="send"
          />

          <Pressable
            onPress={handleSend}
            disabled={!inputText.trim()}
            className={`p-4 rounded-2xl ${
              inputText.trim()
                ? 'bg-indigo-600'
                : 'opacity-40'
            }`}
          >
            <Ionicons name="send" size={18} color="white" />
          </Pressable>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
};

export default ChatRoom;
