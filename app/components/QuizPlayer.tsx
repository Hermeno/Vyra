import React, { useState } from "react";
import { View, Text, TouchableOpacity, ScrollView } from "react-native";
import { Quiz } from "../types";

interface QuizPlayerProps {
  quiz: Quiz;
  onClose: () => void;
}

const QuizPlayer: React.FC<QuizPlayerProps> = ({ quiz, onClose }) => {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [showResult, setShowResult] = useState(false);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isAnswering, setIsAnswering] = useState(false);

  const currentQuestion = quiz.questions[currentIdx];

  const handleAnswer = (idx: number) => {
    if (isAnswering) return;

    setSelectedOption(idx);
    setIsAnswering(true);

    const correct = idx === currentQuestion.correctAnswer;
    if (correct) setScore((prev) => prev + 1);

    setTimeout(() => {
      if (currentIdx < quiz.questions.length - 1) {
        setCurrentIdx((prev) => prev + 1);
        setSelectedOption(null);
        setIsAnswering(false);
      } else {
        setShowResult(true);
      }
    }, 1200);
  };

  if (showResult) {
    return (
      <View className="flex-1 items-center justify-center bg-white dark:bg-slate-900 px-6">
        <Text className="text-3xl font-black text-gray-900 dark:text-white mb-2">
          Quiz Completo!
        </Text>
        <Text className="text-gray-500 dark:text-gray-400 mb-10">
          {quiz.title}
        </Text>

        <View className="bg-gray-50 dark:bg-slate-800 rounded-2xl p-10 mb-10 w-full max-w-sm border border-gray-100 dark:border-slate-700">
          <Text className="text-6xl font-black text-indigo-600 dark:text-indigo-400 mb-2">
            {score}/{quiz.questions.length}
          </Text>
          <Text className="text-xs font-black text-gray-400 dark:text-gray-500 uppercase tracking-[0.3em]">
            Sua Pontuação Final
          </Text>
        </View>

        <TouchableOpacity
          onPress={onClose}
          className="w-full max-w-sm bg-indigo-600 dark:bg-indigo-500 py-4 rounded-3xl"
        >
          <Text className="text-white font-black text-center uppercase tracking-widest text-xs">
            Voltar ao Início
          </Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-white dark:bg-slate-900">
      {/* Header */}
      <View className="flex-row items-center justify-between p-4 border-b border-gray-100 dark:border-slate-800">
        <TouchableOpacity onPress={onClose} className="p-2">
          <Text className="text-gray-400 dark:text-gray-300 text-lg">✕</Text>
        </TouchableOpacity>

        <Text className="font-black text-gray-900 dark:text-white text-sm uppercase tracking-widest">
          {quiz.title}
        </Text>

        <Text className="text-indigo-600 dark:text-indigo-400 font-black text-xs bg-indigo-50 dark:bg-indigo-900/30 px-3 py-2 rounded-xl">
          {currentIdx + 1}/{quiz.questions.length}
        </Text>
      </View>

      {/* Progress Bar */}
      <View className="w-full bg-gray-100 dark:bg-slate-800 h-2">
        <View
          className="h-full bg-indigo-500 dark:bg-indigo-400"
          style={{ width: `${((currentIdx + 1) / quiz.questions.length) * 100}%` }}
        />
      </View>

      {/* Question */}
      <ScrollView className="flex-1 p-5">
        <View className="bg-gray-50 dark:bg-slate-800 rounded-2xl p-6 mb-8 border border-gray-100 dark:border-slate-700">
          <Text className="text-xl font-black text-gray-900 dark:text-white">
            {currentQuestion.text}
          </Text>
        </View>

        {currentQuestion.options.map((option, idx) => {
          const isSelected = selectedOption === idx;
          const isCorrect = idx === currentQuestion.correctAnswer;

          let style =
            "w-full p-5 rounded-2xl border-2 font-black text-gray-800 dark:text-gray-200 text-sm mb-4 ";

          if (!isAnswering) {
            style += "bg-white dark:bg-slate-800 border-gray-100 dark:border-slate-700";
          } else {
            if (isSelected) {
              style += isCorrect
                ? "bg-green-50 dark:bg-green-900/20 border-green-500 text-green-700 dark:text-green-400"
                : "bg-red-50 dark:bg-red-900/20 border-red-500 text-red-700 dark:text-red-400";
            } else if (isCorrect) {
              style +=
                "bg-green-50 dark:bg-green-900/20 border-green-500 text-green-700 dark:text-green-400";
            } else {
              style += "bg-white dark:bg-slate-800 border-gray-100 dark:border-slate-700 opacity-40";
            }
          }

          return (
            <TouchableOpacity
              key={idx}
              disabled={isAnswering}
              onPress={() => handleAnswer(idx)}
              className={style}
            >
              <Text className="text-base">
                {String.fromCharCode(65 + idx)}. {option}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
};

export default QuizPlayer;
