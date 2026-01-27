import React from 'react';
import {
  View,
  Text,
  Image,
  Pressable,
  ScrollView,
  Alert,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { UserProfile } from '../types';

interface ProfileViewProps {
  profile: UserProfile;
  onUpdateAvatar: (newAvatar: string) => void;
}

const ProfileView: React.FC<ProfileViewProps> = ({
  profile,
  onUpdateAvatar,
}) => {
  const pickFromGallery = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.8,
      base64: true,
    });

    if (!result.canceled && result.assets[0].base64) {
      onUpdateAvatar(`data:image/jpeg;base64,${result.assets[0].base64}`);
    }
  };

  const openCamera = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permissão negada', 'Permita acesso à câmera.');
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      quality: 0.8,
      base64: true,
    });

    if (!result.canceled && result.assets[0].base64) {
      onUpdateAvatar(`data:image/jpeg;base64,${result.assets[0].base64}`);
    }
  };

  return (
    <ScrollView
      className="flex-1 bg-white dark:bg-slate-900"
      contentContainerClassName="items-center p-8 pb-32"
      showsVerticalScrollIndicator={false}
    >
      {/* Avatar */}
      <View className="relative mb-10">
        <View className="w-44 h-44 rounded-[3.5rem] overflow-hidden bg-indigo-50 dark:bg-slate-800 ring-[12px] ring-white dark:ring-slate-800">
          <Image
            source={{ uri: profile.avatar }}
            className="w-full h-full"
          />
        </View>

        {/* Actions */}
        <View className="absolute -bottom-2 -right-2 space-y-3">
          <Pressable
            onPress={openCamera}
            className="bg-indigo-600 dark:bg-indigo-500 p-4 rounded-2xl border-4 border-white dark:border-slate-900"
          >
            <Ionicons name="camera" size={22} color="white" />
          </Pressable>

          <Pressable
            onPress={pickFromGallery}
            className="bg-white dark:bg-slate-700 p-4 rounded-2xl border-4 border-white dark:border-slate-900"
          >
            <Ionicons
              name="images"
              size={22}
              color="#6366F1"
            />
          </Pressable>
        </View>
      </View>

      {/* Name & Level */}
      <View className="items-center mb-10">
        <Text className="text-3xl font-black text-gray-900 dark:text-white mb-2">
          {profile.name}
        </Text>

        <View className="flex-row items-center gap-3">
          <Text className="bg-indigo-600 dark:bg-indigo-500 text-white text-[10px] font-black px-4 py-1 rounded-full uppercase tracking-widest">
            Nível {profile.level}
          </Text>
          <Text className="text-gray-400 dark:text-gray-500 font-black text-[10px] uppercase tracking-widest">
            Explorador Pro
          </Text>
        </View>
      </View>

      {/* Stats */}
      <View className="w-full flex-row justify-between mb-12">
        {[
          {
            label: 'Pontos',
            value: profile.points,
            color: 'text-amber-500',
            bg: 'bg-amber-50 dark:bg-amber-900/10',
          },
          {
            label: 'Quizzes',
            value: profile.quizzesCompleted,
            color: 'text-indigo-600 dark:text-indigo-400',
            bg: 'bg-indigo-50 dark:bg-indigo-900/10',
          },
          {
            label: 'Ranking',
            value: '#12',
            color: 'text-emerald-500',
            bg: 'bg-emerald-50 dark:bg-emerald-900/10',
          },
        ].map((stat, i) => (
          <View
            key={i}
            className={`${stat.bg} flex-1 mx-1 p-5 rounded-3xl items-center`}
          >
            <Text className={`text-2xl font-black ${stat.color}`}>
              {stat.value}
            </Text>
            <Text className="text-[9px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest mt-2">
              {stat.label}
            </Text>
          </View>
        ))}
      </View>

      {/* Menu */}
      <View className="w-full space-y-4">
        <Text className="text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-[0.3em] ml-4 mb-4">
          Conta & Configurações
        </Text>

        {[
          { label: 'Dados Pessoais', icon: 'person' },
          { label: 'Privacidade & Segurança', icon: 'lock-closed' },
        ].map((item, i) => (
          <Pressable
            key={i}
            className="bg-gray-50 dark:bg-slate-800 p-5 rounded-3xl flex-row items-center justify-between"
          >
            <View className="flex-row items-center">
              <View className="w-10 h-10 rounded-2xl bg-white dark:bg-slate-700 items-center justify-center mr-4">
                <Ionicons
                  name={item.icon as any}
                  size={18}
                  color="#6366F1"
                />
              </View>
              <Text className="font-black text-gray-800 dark:text-gray-200 text-sm">
                {item.label}
              </Text>
            </View>

            <Ionicons
              name="chevron-forward"
              size={18}
              color="#9CA3AF"
            />
          </Pressable>
        ))}

        {/* Logout */}
        <Pressable className="bg-red-50 dark:bg-red-900/10 p-5 rounded-3xl items-center mt-8">
          <Text className="text-red-600 dark:text-red-400 font-black text-xs uppercase tracking-[0.3em]">
            Encerrar Sessão
          </Text>
        </Pressable>
      </View>
    </ScrollView>
  );
};

export default ProfileView;
