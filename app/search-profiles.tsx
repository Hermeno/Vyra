import { Header } from "@/components/Header";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  Image, KeyboardAvoidingView, Platform, ScrollView, Text, TextInput, TouchableOpacity, View,
} from "react-native";
import { useUser } from '../contexts/UserContext.js';
import { addFollow, getFollowing, removeFollow } from '../src/services/follow.service';
import { getUsers } from '../src/services/user.service';

type Profile = {
  id: string;
  name: string;
  username: string;
  avatar: string;
  bio: string;
};

// users are loaded from sqlite via getUsers()

export default function SearchProfilesScreen() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Profile[]>([]);
  const [isTyping, setIsTyping] = useState(false);
  const [allUsers, setAllUsers] = useState<Profile[]>([]);
  const [following, setFollowing] = useState<Record<string, boolean>>({});
  const { user } = useUser();

  // load users from sqlite
  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const list = await getUsers();
        if (!mounted) return;
  const normalized = list.map((u: any) => ({
          id: u.id?.toString() || String(u._id || u.usuarioId || ''),
          name: u.name || u.nome || (u.email || '').split('@')[0] || 'Usuário',
          username: u.email ? `@${(u.email||'').split('@')[0]}` : '',
          avatar: u.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(u.name || u.nome || '')}` ,
          bio: u.tipo || '',
        } as Profile));
        setAllUsers(normalized);
        // if we have a logged user, load their following list
        try {
          if (user?.id) {
            getFollowing(user.id).then((ids) => {
              const map: Record<string, boolean> = {};
              for (const id of ids) map[id] = true;
              setFollowing(map);
            }).catch(() => {});
          }
        } catch (e) {}
      } catch (e) {
        console.warn('SearchProfiles: failed to load users from sqlite', e);
      }
    })();

    return () => { mounted = false; };
  }, []);

  // filter results when query changes
  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      setIsTyping(false);
      return;
    }

    setIsTyping(true);
    const q = query.toLowerCase();
    const filtered = allUsers.filter((p) => (p.name || '').toLowerCase().includes(q) || (p.username || '').toLowerCase().includes(q));
    const t = setTimeout(() => {
      setResults(filtered);
      setIsTyping(false);
    }, 250);

    return () => clearTimeout(t);
  }, [query, allUsers]);

  const handlePressProfile = (profile: Profile) => {
    // navega para o perfil do usuário
    router.push(`/profile/${profile.id}` as any);
  };

  const toggleFollow = async (id: string) => {
    if (!user?.id) {
      // not logged in — optionally prompt login
      alert('Você precisa entrar para seguir usuários.');
      return;
    }

  const currently = !!following[id];
    // optimistic update
    setFollowing((s) => ({ ...s, [id]: !s[id] }));
    try {
      if (currently) {
        await removeFollow(user.id, id);
      } else {
        await addFollow(user.id, id);
      }
    } catch (e) {
      // revert on error
      setFollowing((s) => ({ ...s, [id]: currently }));
      console.warn('toggleFollow failed', e);
    }
  };

  const openChat = (profile: Profile) => {
    router.push(`/chat/${profile.id}` as any);
  };

  return (
    <View className="flex-1 bg-white" style={{ paddingTop: 40 }}>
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
              <Text className="mb-3 text-lg font-bold text-gray-800">Perfis</Text>
              {results.map((profile) => (
                <View key={profile.id} className="flex-row items-center p-4 mb-3 bg-white rounded-2xl active:bg-gray-50 shadow-sm">
                    <TouchableOpacity onPress={() => handlePressProfile(profile)} style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
                    {profile.avatar ? (
                      <Image source={{ uri: profile.avatar }} className="w-12 h-12 rounded-full" />
                    ) : (
                      <View style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: '#e6e6e6', alignItems: 'center', justifyContent: 'center' }}>
                        <Ionicons name="person-outline" size={24} color="#9CA3AF" />
                      </View>
                    )}
                    <View className="flex-1 ml-3">
                      <Text className="text-base font-medium text-gray-800">{profile.name}</Text>
                      <Text className="text-sm text-gray-500">{profile.username}</Text>
                      <Text className="mt-1 text-sm text-gray-600">{profile.bio}</Text>
                    </View>
                  </TouchableOpacity>

                  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <TouchableOpacity onPress={() => toggleFollow(profile.id)} className="mr-2 px-3 py-2 rounded-xl" style={{ backgroundColor: following[profile.id] ? '#efefef' : '#10B981' }}>
                      <Text style={{ color: following[profile.id] ? '#333' : '#fff', fontWeight: '700' }}>{following[profile.id] ? 'Seguindo' : 'Seguir'}</Text>
                    </TouchableOpacity>

                    <TouchableOpacity onPress={() => openChat(profile)} className="px-3 py-2 rounded-xl">
                      <Ionicons name="chatbubble-ellipses-outline" size={22} color="#10B981" />
                    </TouchableOpacity>
                  </View>
                </View>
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
      </View>
  );
}
