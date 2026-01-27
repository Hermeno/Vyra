import React, { useState } from 'react';
import { View, TextInput, Pressable, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
// import { askAI } from '../services/geminiService';

interface AISearchBarProps {
  onResponse: (response: string, query: string) => void;
}

const AISearchBar: React.FC<AISearchBarProps> = ({ onResponse }) => {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!query.trim() || loading) return;

    setLoading(true);
    const userQuery = query;
    setQuery('');

    const response = await askAI(userQuery);
    onResponse(response, userQuery);

    setLoading(false);
  };

  return (
    <View className="bg-white dark:bg-slate-900 border-t border-gray-100 dark:border-slate-800 p-4">
      <View className="relative flex-row items-center max-w-3xl mx-auto w-full">
        
        {/* Ícone esquerdo */}
        <View className="absolute left-4 z-10">
          <Ionicons
            name="information-circle"
            size={20}
            className="text-indigo-500 dark:text-indigo-400"
          />
        </View>

        {/* Input */}
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Pergunte qualquer coisa para a IA..."
          placeholderTextColor="#9CA3AF"
          className="flex-1 pl-12 pr-12 py-4 bg-gray-50 dark:bg-slate-800 rounded-full text-gray-900 dark:text-white"
        />

        {/* Botão */}
        <Pressable
          onPress={handleSubmit}
          disabled={loading}
          className="absolute right-3 p-3 rounded-2xl"
        >
          {loading ? (
            <ActivityIndicator size="small" color="#6366F1" />
          ) : (
            <Ionicons
              name="arrow-forward"
              size={24}
              className="text-indigo-600 dark:text-indigo-400"
            />
          )}
        </Pressable>

      </View>
    </View>
  );
};

export default AISearchBar;
