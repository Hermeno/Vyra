import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { Text, TouchableOpacity, View } from "react-native";

type HeaderProps = {
  title?: string;
  rightIcon?: "search" | "heart" | "quezzes";
  onRightPress?: () => void;
  showHomeIcons?: boolean;
  onHeartPress?: () => void;
  onSearchPress?: () => void;
  onUserPress?: () => void;
  showBackButton?: boolean;
  onBackPress?: () => void;
};

export function Header({
  title,
  rightIcon,
  onRightPress,
  showHomeIcons = false,
  onHeartPress,
  onSearchPress,
  onUserPress,
  showBackButton = false,
  onBackPress,
}: HeaderProps) {
  const router = useRouter();

  const handleBack = () => {
    if (onBackPress) {
      onBackPress();
    } else {
      router.back();
    }
  };

  return (
    <View className="flex-row items-center justify-between px-4 py-4 border-b border-gray-100 bg-white">
      {/* Botão voltar à esquerda */}
      {showBackButton && (
        <TouchableOpacity
          onPress={handleBack}
          className="p-2"
        >
          <Ionicons name="chevron-back" size={24} color="#4B5563" />
        </TouchableOpacity>
      )}

      {/* Centro: Logo Vyra + Ícones lado a lado */}
      <View className="flex-row items-center space-x-4">
        {/* Marca Vyra */}
        <Text className="text-xl font-bold text-gray-800">Vyra</Text>
        
        {/* Ícones no centro */}
        {showHomeIcons ? (
          <View className="flex-row items-center space-x-2">
            <TouchableOpacity
              onPress={onSearchPress ?? (() => {})}
              className="p-2"
            >
              <Ionicons name="search-outline" size={24} color="#4B5563" />
            </TouchableOpacity>

            <TouchableOpacity
              onPress={onUserPress ?? (() => {})}
              className="p-2"
            >
              <Ionicons name="person-outline" size={24} color="#4B5563" />
            </TouchableOpacity>
          </View>
        ) : (
          <TouchableOpacity
            onPress={onRightPress ?? (() => {})}
            className="p-2"
          >
            {rightIcon === "search" && (
              <Ionicons name="search-outline" size={24} color="#4B5563" />
            )}
            {rightIcon === "heart" && (
              <Ionicons name="heart-outline" size={24} color="#4B5563" />
            )}
            {rightIcon === "quezzes" && (
              <Ionicons name="sparkles-outline" size={24} color="#4B5563" />
            )}
          </TouchableOpacity>
        )}
      </View>

      {/* Espaço vazio à direita para balancear */}
      <View className="w-10" />
    </View>
  );
}
