import React from 'react';
import { View, Text, Image, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Quiz } from '../types';

interface QuizCardProps {
  quiz: Quiz;
  onClick: (quiz: Quiz) => void;
}

const QuizCard: React.FC<QuizCardProps> = ({ quiz, onClick }) => {
  return (
    <Pressable
      onPress={() => onClick(quiz)}
      className="bg-white dark:bg-slate-800 rounded-3xl overflow-hidden border border-gray-100 dark:border-slate-700 active:scale-[0.97]"
    >
      {/* Image Header */}
      <View className="h-44 bg-indigo-50 dark:bg-slate-700 relative">
        <Image
          source={{ uri: quiz.image }}
          className="w-full h-full"
          resizeMode="cover"
        />

        {/* Category */}
        <View className="absolute top-4 left-4 bg-white/90 dark:bg-slate-900/90 px-3 py-1.5 rounded-xl">
          <Text className="text-[10px] font-black uppercase tracking-widest text-indigo-600 dark:text-indigo-400">
            {quiz.category}
          </Text>
        </View>
      </View>

      {/* Content */}
      <View className="p-6 flex-1">
        <Text className="font-black text-gray-800 dark:text-white text-xl mb-2">
          {quiz.title}
        </Text>

        <Text
          numberOfLines={2}
          className="text-gray-500 dark:text-gray-400 text-sm leading-relaxed mb-6"
        >
          {quiz.description}
        </Text>

        {/* Footer */}
        <View className="flex-row items-center justify-between mt-auto">
          <View className="flex-row items-center bg-gray-50 dark:bg-slate-700 px-3 py-1.5 rounded-full">
            <Ionicons
              name="help-circle-outline"
              size={14}
              color="#6366F1"
            />
            <Text className="ml-2 text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest">
              {quiz.questions.length} Questões
            </Text>
          </View>

          <View className="bg-indigo-50 dark:bg-indigo-900/30 p-3 rounded-2xl">
            <Ionicons
              name="arrow-forward"
              size={18}
              color="#6366F1"
            />
          </View>
        </View>
      </View>
    </Pressable>
  );
};

export default QuizCard;
