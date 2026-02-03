import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, Image, Text, TouchableOpacity, View } from 'react-native';
import { getUsers } from '../src/services/user.service';

type UserItem = {
  id: string;
  phone?: string;
  display_name?: string;
  avatar?: string | null;
};

export default function SearchUsers() {
  const router = useRouter();
  const [users, setUsers] = useState<UserItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [following, setFollowing] = useState<Record<string, boolean>>({});

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
  const list = await getUsers();
  if (!mounted) return;
  setUsers(list.map((u: any) => ({ id: u.id?.toString() || String(u._id || u.usuarioId || ''), display_name: u.display_name || u.name || '', phone: u.phone || '' , avatar: u.avatar || null })));
      } catch (e) {
        console.warn('SearchUsers: failed to load users from supabase', e);
      } finally {
        if (mounted) setLoading(false);
      }
    })();

    return () => { mounted = false; };
  }, []);

  const toggleFollow = (id: string) => {
    setFollowing((s) => ({ ...s, [id]: !s[id] }));
  };

  const openChat = (id: string) => {
    // navigate to chat route for this user
    router.push(`/chat/${id}` as any);
  };

  if (loading) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator size="large" />
        <Text style={{ marginTop: 10, color: '#666' }}>Carregando usuários...</Text>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: '#fff' }}>
      <View style={{ padding: 12, borderBottomWidth: 1, borderBottomColor: '#eee' }}>
        <Text style={{ fontSize: 18, fontWeight: '700' }}>Procurar usuários</Text>
      </View>

      <FlatList
        data={users}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: 12 }}
        renderItem={({ item }) => (
          <View style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: '#f2f2f2' }}>
            <Image source={{ uri: item.avatar || 'https://via.placeholder.com/64' }} style={{ width: 56, height: 56, borderRadius: 28, marginRight: 12 }} />

            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 16, fontWeight: '600' }}>{item.display_name || 'Usuário'}</Text>
              <Text style={{ color: '#666', marginTop: 4 }}>{item.phone || ''}</Text>
            </View>

            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <TouchableOpacity onPress={() => toggleFollow(item.id)} style={{ paddingHorizontal: 10, paddingVertical: 6, backgroundColor: following[item.id] ? '#efefef' : '#0ea5a4', borderRadius: 8, marginRight: 8 }}>
                <Text style={{ color: following[item.id] ? '#333' : '#fff', fontWeight: '700' }}>{following[item.id] ? 'Seguindo' : 'Seguir'}</Text>
              </TouchableOpacity>

              <TouchableOpacity onPress={() => openChat(item.id)} style={{ padding: 8 }}>
                <Ionicons name="chatbubble-ellipses-outline" size={22} color="#0ea5a4" />
              </TouchableOpacity>
            </View>
          </View>
        )}
      />
    </View>
  );
}
