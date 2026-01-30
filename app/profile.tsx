import { Header } from "@/components/Header";
import { useRouter } from "expo-router";
import { Image, ScrollView, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function ProfileScreen() {
  const router = useRouter();

  const user = {
    name: "Ana Silva",
    username: "@anasilva",
    bio: "Criadora de conteúdo | Amante de viagens e boas conversas.",
    location: "São Paulo, Brasil",
    website: "anasilva.com",
    followers: "1.2K",
    following: "347",
    posts: "89",
    avatar: "https://randomuser.me/api/portraits/women/44.jpg",
    cover: "https://picsum.photos/800/300",
  };

  const stats = [
    { label: "Posts", value: user.posts },
    { label: "Seguidores", value: user.followers },
    { label: "Seguindo", value: user.following },
  ];

  const menuItems = [
    { icon: "person-outline", label: "Perfil público" },
    { icon: "heart-outline", label: "Favoritos" },
    { icon: "settings-outline", label: "Configurações" },
    { icon: "help-circle-outline", label: "Ajuda" },
    { icon: "log-out-outline", label: "Sair da conta" },
  ];

  return (
    <SafeAreaView className="flex-1 bg-white">
      <Header
        // title="Perfil"
        showBackButton={true}
        rightIcon="heart"
        onRightPress={() => router.push("/favorites")}
      />

      <ScrollView className="flex-1 bg-gray-50">
        {/* Capa + avatar */}
        <View className="relative">
          <Image source={{ uri: user.cover }} className="h-40 w-full" />
          <View className="absolute bottom-0 left-0 right-0 flex-row items-end justify-between px-4 pb-4">
            <View className="relative">
              <Image
                source={{ uri: user.avatar }}
                className="w-20 h-20 rounded-full border-4 border-white"
              />
              <TouchableOpacity
                className="absolute -bottom-1 -right-1 flex items-center justify-center w-7 h-7 bg-emerald-500 rounded-full"
              >
                <Text className="text-white text-xs">✏️</Text>
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              className="px-6 py-2 bg-emerald-500 rounded-full active:bg-emerald-600"
            >
              <Text className="font-medium text-white">Editar perfil</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Nome, username e bio */}
        <View className="px-4 pt-2 pb-4 bg-white border-b border-gray-100">
          <Text className="text-xl font-bold text-gray-800">{user.name}</Text>
          <Text className="text-sm text-gray-500">{user.username}</Text>

          <Text className="mt-2 text-base text-gray-700">{user.bio}</Text>

          <View className="flex-row items-center mt-2">
            <Text className="text-sm text-gray-500">{user.location} • </Text>
            <Text className="text-sm text-gray-500">{user.website}</Text>
          </View>
        </View>

        {/* Estatísticas */}
        <View className="flex-row justify-around px-4 py-4 bg-white border-b border-gray-100">
          {stats.map((stat) => (
            <View key={stat.label} className="items-center">
              <Text className="text-lg font-bold text-gray-800">{stat.value}</Text>
              <Text className="text-sm text-gray-500">{stat.label}</Text>
            </View>
          ))}
        </View>

        {/* Lista de posts (simulação) */}
        <View className="px-4 py-4 bg-white border-b border-gray-100">
          <Text className="mb-3 text-lg font-bold text-gray-800">Seus Quezzes</Text>

          {Array.from({ length: 5 }).map((_, i) => (
            <TouchableOpacity
              key={i}
              className="flex-row items-center p-3 mb-2 bg-gray-50 rounded-2xl active:bg-gray-100"
            >
              <View className="w-10 h-10 bg-gray-300 rounded-full" />
              <View className="flex-1 ml-3">
                <Text className="text-sm font-medium text-gray-800">
                  Quezze #{i + 1}
                </Text>
                <Text className="mt-0.5 text-xs text-gray-500">
                  Respondido há 2 horas
                </Text>
              </View>
              <Text className="text-gray-500">›</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Menu de ações */}
        <View className="px-4 py-4 bg-white">
          {menuItems.map((item, i) => (
            <TouchableOpacity
              key={item.label}
              className={`flex-row items-center py-3 px-2 border-b border-gray-100 active:bg-gray-50 ${
                i === menuItems.length - 1 ? "border-b-0" : ""
              }`}
            >
              {/* <Ionicons name={item.icon} size={22} color="#4B5563" /> */}
              <Text className="ml-3 text-base text-gray-800">{item.label}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
