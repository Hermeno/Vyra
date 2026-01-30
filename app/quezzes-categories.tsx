import { Header } from "@/components/Header"; // ajuste o caminho
import { useRouter } from "expo-router";
import { ScrollView, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

type Category = {
  id: string;
  name: string;
  icon: string;
  color: string;
  count: number;
};

const categories: Category[] = [
  {
    id: "1",
    name: "Amor & Relacionamentos",
    icon: "❤️",
    color: "bg-rose-500",
    count: 12,
  },
  {
    id: "2",
    name: "Carreira & Dinheiro",
    icon: "💼",
    color: "bg-emerald-500",
    count: 8,
  },
  {
    id: "3",
    name: "Viagens & Aventura",
    icon: "✈️",
    color: "bg-blue-500",
    count: 15,
  },
  {
    id: "4",
    name: "Humor & Memes",
    icon: "😂",
    color: "bg-amber-500",
    count: 22,
  },
  {
    id: "5",
    name: "Autoconhecimento",
    icon: "🧠",
    color: "bg-violet-500",
    count: 9,
  },
];

export default function QuezzesCategoriesScreen() {
  const router = useRouter();

  return (
    <SafeAreaView className="flex-1 bg-white">
      {/* Header com logo + ícone de quezzes */}
      <Header
        // title="Quezzes"
        showBackButton={true}
        rightIcon="quezzes"
        onRightPress={() => router.push("/quezzes-create")}
      />

      <ScrollView className="flex-1 px-4 py-4 bg-gray-50">
        <Text className="mb-4 text-lg font-bold text-gray-800">
          Escolha por categoria
        </Text>

        {categories.map((cat) => (
          <TouchableOpacity
            key={cat.id}
            className="flex-row items-center p-4 mb-3 bg-white rounded-2xl active:bg-gray-50 shadow-sm"
            onPress={() => router.push(`/quezzes/${cat.id}`)}
          >
            {/* Ícone circular colorido */}
            <View
              className={`items-center justify-center w-12 h-12 rounded-full ${cat.color}`}
            >
              <Text className="text-xl">{cat.icon}</Text>
            </View>

            {/* Nome e contagem */}
            <View className="flex-1 ml-4">
              <Text className="text-base font-medium text-gray-800">
                {cat.name}
              </Text>
              <Text className="mt-0.5 text-sm text-gray-500">
                {cat.count} quezzes
              </Text>
            </View>

            {/* Setinha */}
            <Text className="text-xl text-gray-500">›</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}
