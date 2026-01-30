import { Header } from "@/components/Header";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
    Image, KeyboardAvoidingView, Platform, ScrollView, Text, TextInput, TouchableOpacity, View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

type Profile = {
  id: string;
  name: string;
  username: string;
  avatar: string;
  bio: string;
};

const mockProfiles: Profile[] = [
  {
    id: "1",
    name: "Ana Silva",
    username: "@anasilva",
    avatar: "https://randomuser.me/api/portraits/women/44.jpg",
    bio: "Criadora de conteúdo e amante de conversas profundas.",
  },
  {
    id: "2",
    name: "Carlos Mendes",
    username: "@carlosmendes",
    avatar: "https://randomuser.me/api/portraits/men/32.jpg",
    bio: "Desenvolvedor apaixonado por redes sociais e inovação.",
  },
  {
    id: "3",
    name: "Larissa Costa",
    username: "@larissa",
    avatar: "https://randomuser.me/api/portraits/women/65.jpg",
    bio: "Especialista em comunicação e storytelling.",
  },
];

export default function SearchProfilesScreen() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Profile[]>([]);
  const [isTyping, setIsTyping] = useState(false);

  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      return;
    }

    setIsTyping(true);

    // Simulação de IA / API
    setTimeout(() => {
      const filtered = mockProfiles.filter(
        (p) =>
          p.name.toLowerCase().includes(query.toLowerCase()) ||
          p.username.toLowerCase().includes(query.toLowerCase())
      );

      setResults(filtered);
      setIsTyping(false);
    }, 300);
  }, [query]);

  const handlePressProfile = (profile: Profile) => {
    // navega para o perfil do usuário
    router.push(`/profile/${profile.id}`);
  };

  return (
    <SafeAreaView className="flex-1 bg-white">
      <Header
        title="Pesquisar"
        showBackButton={true}
        rightIcon="heart"
        onRightPress={() => router.push("/favorites")}
      />

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="flex-1"
      >
        <ScrollView className="flex-1 px-4 py-4 bg-gray-50">
          {/* Resultados de perfis */}
          {results.length > 0 && (
            <View className="mb-4">
              <Text className="mb-3 text-lg font-bold text-gray-800">
                Perfis
              </Text>
              {results.map((profile) => (
                <TouchableOpacity
                  key={profile.id}
                  onPress={() => handlePressProfile(profile)}
                  className="flex-row items-center p-4 mb-3 bg-white rounded-2xl active:bg-gray-50 shadow-sm"
                >
                  <Image
                    source={{ uri: profile.avatar }}
                    className="w-12 h-12 rounded-full"
                  />
                  <View className="flex-1 ml-3">
                    <Text className="text-base font-medium text-gray-800">
                      {profile.name}
                    </Text>
                    <Text className="text-sm text-gray-500">
                      {profile.username}
                    </Text>
                    <Text className="mt-1 text-sm text-gray-600">
                      {profile.bio}
                    </Text>
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          )}

          {/* Resultados de IA (simulados) */}
          {isTyping && (
            <View className="p-4 mb-4 bg-white rounded-2xl shadow-sm">
              <Text className="text-sm text-gray-600">
                Vyra está procurando perfis relacionados a{" "}
                <Text className="font-medium text-emerald-600">
                  "{query}"
                </Text>
                ...
              </Text>
            </View>
          )}

          {!isTyping && query.trim() && results.length === 0 && (
            <View className="p-4 mb-4 bg-white rounded-2xl shadow-sm">
              <Text className="text-sm text-gray-600">
                Nenhum perfil encontrado para{" "}
                <Text className="font-medium text-emerald-600">
                  "{query}"
                </Text>
                . Tente outro nome.
              </Text>
            </View>
          )}
        </ScrollView>

        {/* Campo de busca no footer */}
        <View className="absolute bottom-0 left-0 right-0 flex-row items-center px-4 py-3 bg-white border-t border-gray-100">
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Pesquisar perfis ou conversar com a Vyra..."
            placeholderTextColor="#9CA3AF"
            className="flex-1 px-3 py-2 mx-2 text-base text-gray-800 bg-gray-100 rounded-full"
            returnKeyType="search"
          />
          <TouchableOpacity className="p-2">
            <Ionicons name="send-outline" size={24} color="#10B981" />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
