import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import React from "react"; // <-- IMPORT ESSENCIAL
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

// Dados mock (substitua pela sua API)
const contact: Contact = {
  id: "1",
  name: "Ana Silva",
  avatar: "https://randomuser.me/api/portraits/women/44.jpg",
  online: true,
};

const messages: Message[] = [
  {
    id: "1",
    text: "Oi! Tudo bem com você?",
    time: "10:32",
    isMe: false,
    seen: true,
  },
  {
    id: "2",
    text: "Tudo ótimo, e você? Estava pensando em começar um novo quezze hoje.",
    time: "10:33",
    isMe: true,
    seen: true,
  },
  {
    id: "3",
    text: "Que massa! Me conta mais sobre esse quezze?",
    time: "10:34",
    isMe: false,
    seen: true,
  },
  {
    id: "4",
    text: "É um quezze sobre carreira e propósito. Quero entender o que as pessoas realmente valorizam no trabalho hoje.",
    time: "10:35",
    isMe: true,
    seen: false,
  },
];

export default function ChatScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();

  const [input, setInput] = React.useState("");

  const handleSend = () => {
    if (!input.trim()) return;
    // aqui você envia a mensagem (API / socket)
    setInput("");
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
          <Image
            source={{ uri: contact.avatar }}
            className="w-10 h-10 rounded-full"
          />
          <View className="ml-3">
            <Text className="text-lg font-bold text-gray-800">
              {contact.name}
            </Text>
            <View className="flex-row items-center">
              <View
                className={`w-2 h-2 rounded-full ${
                  contact.online ? "bg-green-500" : "bg-gray-400"
                }`}
              />
              <Text className="ml-1 text-xs text-gray-500">
                {contact.online ? "online" : "offline"}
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
          className="flex-1 px-4 py-4 bg-gray-50"
          contentContainerStyle={{ paddingBottom: 80 }}
        >
          {messages.map((msg) => (
            <View
              key={msg.id}
              className={`mb-3 ${
                msg.isMe ? "items-end" : "items-start"
              }`}
            >
              <View
                className={`max-w-[75%] rounded-2xl px-4 py-3 ${
                  msg.isMe
                    ? "bg-emerald-500"
                    : "bg-white border border-gray-100"
                }`}
              >
                <Text
                  className={`text-base ${
                    msg.isMe ? "text-white" : "text-gray-800"
                  }`}
                >
                  {msg.text}
                </Text>
                <View
                  className={`flex-row items-center mt-1 ${
                    msg.isMe ? "justify-end" : "justify-start"
                  }`}
                >
                  <Text
                    className={`text-xs ${
                      msg.isMe ? "text-emerald-100" : "text-gray-500"
                    }`}
                  >
                    {msg.time}
                  </Text>
                  {msg.isMe && msg.seen && (
                    <Ionicons
                      name="checkmark-done-outline"
                      size={14}
                      color="#E5E7EB"
                      className="ml-1"
                    />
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
