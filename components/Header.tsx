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
  showBackButton?: boolean; // nova prop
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

  const logoUri = "https://via.placeholder.com/40x40"; // substitua pelo seu logo

  return (
    <View className="flex-row items-center justify-between px-4 py-4 border-b border-gray-100 bg-white">
      {/* Botão voltar + logo Vyra à esquerda */}
      <View className="flex-row items-center">
        {showBackButton && (
          <TouchableOpacity
            onPress={handleBack}
            className="p-2 mr-2"
          >
            {/* <Ionicons name="arrow-back" size={24} color="#4B5563" /> */}
            <Ionicons name="chevron-back" size={24} color="#4B5563" />
          </TouchableOpacity>
        )}
        {/* <Image source={{ uri: logoUri }} className="w-10 h-10 rounded-lg" /> */}
        <Text className="text-xl font-bold text-gray-800">Vyra</Text>
      </View>

      {/* Título opcional no centro */}
      {title ? (
        <Text className="flex-1 text-xl font-bold text-center text-gray-800">
          {title}
        </Text>
      ) : (
        <View className="flex-1" />
      )}

      {/* Ícones à direita */}
      {showHomeIcons ? (
        <View className="flex-row items-center">
          <TouchableOpacity
            onPress={onHeartPress ?? (() => {})}
            className="p-2"
          >
            {/* <AntDesign name="heart" size={24} color="black" />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={onSearchPress ?? (() => {})}
            className="p-2"
          > */}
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
  );
}
