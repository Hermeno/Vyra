import { Header } from "@/components/Header";
import { AntDesign } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { Image, ScrollView, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

type Conversation = {
  id: string;
  name: string;
  lastMessage: string;
  time: string;
  unread: boolean;
  avatar: string;
};

const conversations: Conversation[] = [
  {
    id: "1",
    name: "Ana Silva",
    lastMessage: "Que tal aquele projeto que conversamos?",
    time: "10:32",
    unread: true,
    avatar: "https://randomuser.me/api/portraits/women/44.jpg",
  },
  {
    id: "2",
    name: "Carlos Mendes",
    lastMessage: "Vamos marcar o próximo encontro?",
    time: "Ontem",
    unread: false,
    avatar: "https://randomuser.me/api/portraits/men/32.jpg",
  },
  {
    id: "3",
    name: "Quezzes Dev Team",
    lastMessage: "Novo update no app já está no ar 🚀",
    time: "18:45",
    unread: true,
    avatar: "https://randomuser.me/api/portraits/women/65.jpg",
  },
  {
    id: "4",
    name: "Mãe",
    lastMessage: "Não esquece de comprar leite!",
    time: "12:10",
    unread: false,
    avatar: "https://randomuser.me/api/portraits/women/68.jpg",
  },
  {
    id: "5",
    name: "Quezzes Suporte",
    lastMessage: "Seu plano foi atualizado com sucesso.",
    time: "Hoje",
    unread: true,
    avatar: "https://randomuser.me/api/portraits/men/22.jpg",
  },
];

export default function ConversationsScreen() {
  const router = useRouter();

  return (
    <SafeAreaView className="flex-1 bg-white">
      <StatusBar style="dark" />
      <Header
        // title="Vyra"
        showHomeIcons={true}
        onHeartPress={() => router.push("/favorites")}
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




      {/* Lista de conversas (um pouco mais altas) */}
      <ScrollView className="flex-1 bg-gray-50">
        {conversations.map((conv) => (
          <TouchableOpacity
            key={conv.id}
            className="flex-row items-center px-4 py-4 bg-white border-b border-gray-100 active:bg-gray-50"
            onPress={() => router.push(`./chatsing/`)}
          >
            {/* Avatar */}
            <View className="relative">
              <Image
                source={{ uri: conv.avatar }}
                className="w-14 h-14 rounded-full"
              />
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
