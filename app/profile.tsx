import { Header } from "@/components/Header";
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, Alert, Image, ScrollView, Text, TextInput, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useUser } from "../contexts/UserContext";
import firebaseDb from "../src/services/firebaseDb.service";

export default function ProfileScreen() {
  const router = useRouter();
  const { user } = useUser();

  const [profile, setProfile] = useState<any | null>(null);
  const [followersCount, setFollowersCount] = useState<number>(0);
  const [followingCount, setFollowingCount] = useState<number>(0);
  const [postsCount, setPostsCount] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(true);
  const [editing, setEditing] = useState<boolean>(false);
  const [bioDraft, setBioDraft] = useState<string>('');
  const [saving, setSaving] = useState<boolean>(false);

  useEffect(() => {
    let mounted = true;
    (async () => {
      if (!user || !user.id) {
        setLoading(false);
        return;
      }

      setLoading(true);
      try {
        const p = await firebaseDb.getUserByUid(user.id);
        if (!mounted) return;
        setProfile(p || null);
        setBioDraft((p && p.bio) || '');

        const [followers, following, posts] = await Promise.all([
          firebaseDb.getFollowers(user.id),
          firebaseDb.getFollowing(user.id),
          firebaseDb.getUserPostsCount(user.id),
        ]);

        if (!mounted) return;
        setFollowersCount(Array.isArray(followers) ? followers.length : 0);
        setFollowingCount(Array.isArray(following) ? following.length : 0);
        setPostsCount(typeof posts === 'number' ? posts : 0);
      } catch (e) {
        console.warn('Profile load failed', e);
      } finally {
        if (mounted) setLoading(false);
      }
    })();

    return () => { mounted = false; };
  }, [user]);

  const pickAvatar = async () => {
    if (!user || !user.id) return;
    try {
      // Use modern API (canceled + assets)
      const pickerOptions: any = { quality: 0.75, allowsEditing: true };
      // Support different expo-image-picker versions: prefer MediaType, fallback to MediaTypeOptions, else omit
      try {
        const mt = (ImagePicker as any).MediaType?.Images ?? (ImagePicker as any).MediaTypeOptions?.Images;
        if (mt) pickerOptions.mediaTypes = mt;
      } catch (err) {
        // ignore - we'll proceed without mediaTypes if not available
      }

      const res = await ImagePicker.launchImageLibraryAsync(pickerOptions);
      if ((res as any).canceled) return;
      const asset = (res as any).assets ? (res as any).assets[0] : null;
      const uri = asset?.uri || (res as any).uri || null;
      if (!uri) {
        Alert.alert('Não foi possível obter a imagem selecionada');
        return;
      }

      setSaving(true);
      const up = await firebaseDb.uploadAvatar(user.id, uri);
      if (up && (up as any).url) {
        setProfile((prev:any) => ({ ...(prev || {}), avatar_url: (up as any).url }));
        Alert.alert('Avatar atualizado');
      } else {
        console.warn('uploadAvatar returned error', up);
        Alert.alert('Falha ao enviar avatar', String((up as any).error || 'Erro'));
      }
    } catch (e) {
      console.warn('pickAvatar error', e);
      Alert.alert('Erro ao escolher imagem');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveBio = async () => {
    if (!user || !user.id) return;
    setSaving(true);
    try {
      const res = await firebaseDb.updateUserProfile(user.id, { bio: bioDraft });
      if ((res as any).error) {
        Alert.alert('Erro ao salvar bio', String((res as any).error));
      } else {
        setProfile((prev:any) => ({ ...(prev || {}), bio: bioDraft }));
        setEditing(false);
      }
    } catch (e) {
      console.warn('save bio failed', e);
      Alert.alert('Erro ao salvar bio');
    } finally {
      setSaving(false);
    }
  };

  const stats = [
    { label: "Posts", value: String(postsCount) },
    { label: "Seguidores", value: String(followersCount) },
    { label: "Seguindo", value: String(followingCount) },
  ];

  const menuItems = [
    { icon: "person-outline", label: "Perfil público" },
    { icon: "heart-outline", label: "Favoritos" },
    { icon: "settings-outline", label: "Configurações" },
    { icon: "help-circle-outline", label: "Ajuda" },
    { icon: "log-out-outline", label: "Sair da conta" },
  ];

  if (loading) {
    return (
      <SafeAreaView className="flex-1 bg-white">
        <Header showBackButton={true} />
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-white">
      <Header
        // title="Perfil"
        showBackButton={true}
        rightIcon="heart"
        onRightPress={() => router.push("/favorites" as any)}
      />

      <ScrollView className="flex-1 bg-gray-50">
        {/* Capa + avatar */}
        <View className="relative">
          <Image source={{ uri: (profile && profile.cover_url) || 'https://picsum.photos/800/300' }} className="h-40 w-full" />
          <View className="absolute bottom-0 left-0 right-0 flex-row items-end justify-between px-4 pb-4">
            <View className="relative">
              <Image
                source={{ uri: (profile && profile.avatar_url) || 'https://randomuser.me/api/portraits/lego/1.jpg' }}
                className="w-20 h-20 rounded-full border-4 border-white"
              />
              <TouchableOpacity
                onPress={pickAvatar}
                className="absolute -bottom-1 -right-1 flex items-center justify-center w-7 h-7 bg-emerald-500 rounded-full"
              >
                <Text className="text-white text-xs">✏️</Text>
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              onPress={() => setEditing(true)}
              className="px-6 py-2 bg-emerald-500 rounded-full active:bg-emerald-600"
            >
              <Text className="font-medium text-white">Editar perfil</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Nome, username e bio */}
        <View className="px-4 pt-2 pb-4 bg-white border-b border-gray-100">
          <Text className="text-xl font-bold text-gray-800">{(profile && profile.name) || 'Seu nome'}</Text>
          <Text className="text-sm text-gray-500">{(profile && profile.contact) ? `@${profile.contact}` : ''}</Text>

          {!editing ? (
            <Text className="mt-2 text-base text-gray-700">{(profile && profile.bio) || ''}</Text>
          ) : (
            <View className="mt-2">
              <TextInput
                value={bioDraft}
                onChangeText={setBioDraft}
                multiline
                numberOfLines={3}
                className="p-2 border border-gray-200 rounded"
                placeholder="Escreva sua bio"
              />
              <View className="flex-row mt-2">
                <TouchableOpacity onPress={handleSaveBio} className="px-4 py-2 bg-emerald-500 rounded mr-2">
                  <Text className="text-white">{saving ? 'Salvando...' : 'Salvar'}</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => { setEditing(false); setBioDraft((profile && profile.bio) || ''); }} className="px-4 py-2 bg-gray-200 rounded">
                  <Text>Cancelar</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}

          <View className="flex-row items-center mt-2">
            <Text className="text-sm text-gray-500">{(profile && profile.location) || ''} {((profile && profile.location) && (profile && profile.website)) ? ' • ' : ''}</Text>
            <Text className="text-sm text-gray-500">{(profile && profile.website) || ''}</Text>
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
