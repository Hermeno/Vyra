import { Header } from "@/components/Header";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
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
import { useUser } from "../contexts/UserContext.js";
import { addFollow, getFollowers, getFollowing, removeFollow } from "../src/services/follow.service";
import { getUsers } from "../src/services/user.service";

type Profile = {
  id: string;
  display_name: string;
  phone?: string;
  avatar?: string;
  bio?: string;
};

export default function SearchProfilesScreen() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Profile[]>([]);
  const [isTyping, setIsTyping] = useState(false);
  const [allUsers, setAllUsers] = useState<Profile[]>([]);
  const [following, setFollowing] = useState<Record<string, boolean>>({});
  const [counts, setCounts] = useState<Record<string, { followers: number; following: number }>>({});
  const { user } = useUser();

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const list = await getUsers();
        if (!mounted) return;
        const normalized = list.map((u: any) => ({
          id: u.id?.toString() || String(u._id || u.usuarioId || ""),
          display_name: u.display_name || u.name || u.nome || "Usuário",
          phone: u.phone || "",
          avatar: u.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(u.display_name || u.name || "")}`,
          bio: u.bio || u.tipo || "",
        } as Profile));
        setAllUsers(normalized);

        if (user?.id) {
          try {
            const ids = await getFollowing(user.id);
            const map: Record<string, boolean> = {};
            for (const id of ids) map[id] = true;
            if (!mounted) return;
            setFollowing(map);
          } catch (e) {
            // ignore
          }
        }
      } catch (e) {
        console.warn("SearchProfiles: failed to load users from getUsers", e);
      }
    })();

    return () => {
      mounted = false;
    };
  }, [user?.id]);

  // debounce and search (remote first, fallback local)
  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      setIsTyping(false);
      return;
    }

    setIsTyping(true);
    const q = query.trim();
    const t = setTimeout(() => {
      (async () => {
        try {
          const db = await import("../src/services/firebaseDb.service");
          const remote = await db.searchUsers(q);
          if (remote && remote.length > 0) {
            const normalized = remote.map((u: any) => ({
              id: u.id?.toString() || String(u._id || u.usuarioId || ""),
              display_name: u.name || u.display_name || u.nome || "Usuário",
              phone: u.contact || u.phone || "",
              avatar: u.avatar_url || u.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(u.name || u.display_name || "")}`,
              bio: u.bio || u.tipo || "",
            } as Profile));
            setResults(normalized);
            setIsTyping(false);
            return;
          }
        } catch (e) {
          console.warn("SearchProfiles: remote search failed, falling back to local", e);
        }

        // fallback to client-side filter
        try {
          const ql = q.toLowerCase();
          const filtered = allUsers.filter((p) => (p.display_name || "").toLowerCase().includes(ql) || (p.phone || "").toLowerCase().includes(ql));
          setResults(filtered);
        } catch (e) {
          console.warn("SearchProfiles: local filter failed", e);
          setResults([]);
        } finally {
          setIsTyping(false);
        }
      })();
    }, 250);

    return () => clearTimeout(t);
  }, [query, allUsers]);

  // fetch follower/following counts for visible results
  useEffect(() => {
    let mounted = true;
    if (!results || results.length === 0) return;

    (async () => {
      try {
            const pairs = await Promise.all(
          results.map(async (p) => {
            try {
              const [folls, fwing] = await Promise.all([getFollowers(p.id), getFollowing(p.id)]);
              return {
                id: p.id,
                    followers: Array.isArray(folls) ? (folls as any).length : ((folls as any)?.length || 0),
                    following: Array.isArray(fwing) ? (fwing as any).length : ((fwing as any)?.length || 0),
              };
            } catch (e) {
              return { id: p.id, followers: 0, following: 0 };
            }
          })
        );
        if (!mounted) return;
        const map: Record<string, { followers: number; following: number }> = {};
        for (const item of pairs) map[item.id] = { followers: item.followers, following: item.following };
        setCounts(map);
      } catch (e) {
        console.warn("SearchProfiles: failed to load follower counts", e);
      }
    })();

    return () => {
      mounted = false;
    };
  }, [results]);

  const handlePressProfile = (profile: Profile) => router.push(`/profile/${profile.id}` as any);
  const openChat = (profile: Profile) => router.push(`/chat/${profile.id}` as any);

  const toggleFollow = async (id: string) => {
    if (!user?.id) {
      alert("Você precisa entrar para seguir usuários.");
      return;
    }

    const currently = !!following[id];
    setFollowing((s) => ({ ...s, [id]: !s[id] }));
    try {
      if (currently) {
        await removeFollow(user.id, id);
      } else {
        await addFollow(user.id, id);
      }
    } catch (e) {
      setFollowing((s) => ({ ...s, [id]: currently }));
      console.warn("toggleFollow failed", e);
    }
  };

  return (
    <View className="flex-1 bg-white" style={{ paddingTop: 40 }}>
      <View className="px-4 pt-2 pb-4 bg-white border-b border-gray-200">
  <Header title="Pesquisar" showBackButton rightIcon="heart" onRightPress={() => router.push("/favorites" as any)} />

        <View className="mt-2 flex-row items-center bg-gray-50 border border-gray-300 rounded-3xl px-4 py-1">
          <Ionicons name="search-outline" size={20} color="#9CA3AF" />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Pesquisar perfis ou conversar com a Vyra..."
            placeholderTextColor="#9CA3AF"
            className="flex-1 px-3 text-base text-gray-800 bg-transparent ml-2"
            returnKeyType="search"
            style={{ paddingVertical: 12 }}
          />
          <TouchableOpacity className="p-2 bg-emerald-500 rounded-2xl ml-2">
            <Ionicons name="send" size={20} color="white" />
          </TouchableOpacity>
        </View>
      </View>

      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} className="flex-1">
        <ScrollView className="flex-1 px-4 py-4 bg-gray-50">
          {results.length > 0 && (
            <View className="mb-6">
              <Text className="mb-4 text-lg font-bold text-gray-800 px-1">Perfis</Text>
              <View className="flex-row flex-wrap justify-between">
                {results.map((profile) => (
                  <View key={profile.id} className="w-[48.5%] mb-4 bg-white border border-gray-100 rounded-3xl p-4 active:bg-gray-50" style={{ borderWidth: 1, borderColor: "#e5e7eb" }}>
                    <TouchableOpacity onPress={() => handlePressProfile(profile)} className="items-center mb-3" activeOpacity={0.7}>
                      {profile.avatar ? (
                        <Image source={{ uri: profile.avatar }} className="w-28 h-28 rounded-full border-2 border-gray-100" />
                      ) : (
                        <View className="w-20 h-20 bg-gradient-to-br from-blue-500 via-purple-500 to-pink-500 rounded-3xl items-center justify-center relative overflow-hidden shadow-2xl border-4 border-white/50">
                          <View className="absolute inset-0 bg-gradient-to-r from-white/10 to-white/5 animate-pulse" />
                          <Ionicons name="person" size={32} color="white" />
                          <View className="absolute inset-0 bg-gradient-to-r from-blue-400/50 via-purple-400/50 to-pink-400/50 rounded-3xl blur-xl animate-ping" />
                          <Text className="absolute text-xs font-bold text-white uppercase tracking-widest -bottom-1">JD</Text>
                        </View>
                      )}
                    </TouchableOpacity>

                    <TouchableOpacity onPress={() => handlePressProfile(profile)} className="mb-2" activeOpacity={0.7}>
                      <Text className="text-base font-bold text-gray-800 text-center leading-tight">{profile.display_name}</Text>
                    </TouchableOpacity>

                    {profile.phone && <Text className="text-sm text-gray-500 text-center">{profile.phone}</Text>}
                    <Text className="text-sm text-gray-500 mt-1 text-center">{counts[profile.id] ? `${counts[profile.id].followers} seguidores • ${counts[profile.id].following} seguindo` : "— seguidores • — seguindo"}</Text>
                    {profile.bio && <Text className="mt-1 text-sm text-gray-600 text-center">{profile.bio}</Text>}

                    <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "center", marginTop: 12 }}>
                      <TouchableOpacity onPress={() => toggleFollow(profile.id)} className="mr-2 px-3 py-2 rounded-xl" style={{ backgroundColor: following[profile.id] ? "#efefef" : "#10B981" }}>
                        <Text style={{ color: following[profile.id] ? "#333" : "#fff", fontWeight: "700", fontSize: 12 }}>{following[profile.id] ? "Seguindo" : "Seguir"}</Text>
                      </TouchableOpacity>

                      <TouchableOpacity onPress={() => openChat(profile)} className="px-3 py-2 rounded-xl ml-1 bg-emerald-50 border border-emerald-100" activeOpacity={0.7}>
                        <Ionicons name="chatbubble-ellipses-outline" size={18} color="#10B981" />
                      </TouchableOpacity>
                    </View>
                  </View>
                ))}
              </View>
            </View>
          )}

          {isTyping && (
            <View className="p-4 mb-4 bg-white border border-gray-100 rounded-2xl">
              <Text className="text-sm text-gray-600">Vyra está procurando perfis relacionados a <Text className="font-medium text-emerald-600">"{query}"</Text>...</Text>
            </View>
          )}

          {!isTyping && query.trim() && results.length === 0 && (
            <View className="p-4 mb-4 bg-white border border-gray-100 rounded-2xl">
              <Text className="text-sm text-gray-600">Nenhum perfil encontrado para <Text className="font-medium text-emerald-600">"{query}"</Text>. Tente outro nome.</Text>
            </View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}
