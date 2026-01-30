import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { useEffect, useState } from "react";
import { ScrollView, Text, TouchableOpacity, View } from "react-native";

import { QUIZZES } from "../services/quezz";
import { Chat, Message, NavigationTab, Quiz, UserProfile } from "../types";

import AISearchBar from "./components/AISearchBar";
import ChatList from "./components/ChatList";
import ChatRoom from "./components/ChatRoom";
import QuizCard from "./components/QuizCard";
import QuizPlayer from "./components/QuizPlayer";
import ProfileView from "./ProfileView";

// Use centralized quizzes from services/quezz
const MOCK_QUIZZES: Quiz[] = QUIZZES;

const MOCK_CHATS: Chat[] = [
  { id: "c1", userName: "Ana Silva", lastMessage: "Ei, o quiz de física tá animal!", avatar: "https://i.pravatar.cc/150?u=ana", messages: [] },
  { id: "c2", userName: "Marcos Oliveira", lastMessage: "Venci o torneio de ontem!", avatar: "https://i.pravatar.cc/150?u=marcos", messages: [] }
];

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<NavigationTab>(NavigationTab.QUIZZES);
  const [selectedQuiz, setSelectedQuiz] = useState<Quiz | null>(null);
  const [activeChat, setActiveChat] = useState<Chat | null>(null);
  const [showQuizzesPage, setShowQuizzesPage] = useState(false);

  // light-only mode: remove theme switching
  const [profile, setProfile] = useState<UserProfile>({
    name: "Mestre dos Quizzes",
    level: 12,
    points: 1250,
    avatar: "https://i.pravatar.cc/150?u=me",
    quizzesCompleted: 42
  });

  const [aiResponses, setAiResponses] = useState<Message[]>([]);
  const [isAiOverlayOpen, setIsAiOverlayOpen] = useState(false);

  useEffect(() => {
    (async () => {
      const savedProfile = await AsyncStorage.getItem("user_profile");
      if (savedProfile) setProfile(JSON.parse(savedProfile));
    })();
  }, []);

  useEffect(() => {
    AsyncStorage.setItem("user_profile", JSON.stringify(profile));
  }, [profile]);

  // theme toggle removed

  const handleAIResponse = (response: string, query: string) => {
    const newUserMsg: Message = { id: Date.now().toString(), senderId: "user", senderName: "Você", text: query, timestamp: Date.now() };
    const newAiMsg: Message = { id: (Date.now() + 1).toString(), senderId: "ai", senderName: "IA", text: response, timestamp: Date.now(), isAi: true };
    setAiResponses((prev) => [newUserMsg, newAiMsg, ...prev]);
    setIsAiOverlayOpen(true);
  };

  const handleSelectChat = (chat: Chat) => {
    setActiveChat(chat);
    setActiveTab(NavigationTab.CHAT_ROOM);
  };

  const updateAvatar = (newAvatar: string) => {
    setProfile((prev) => ({ ...prev, avatar: newAvatar }));
  };

  const completeQuiz = () => {
    setSelectedQuiz(null);
    setProfile((p) => ({
      ...p,
      quizzesCompleted: (p.quizzesCompleted ?? 0) + 1,
      points: p.points + 100,
      level: Math.floor((p.points + 100) / 500) + 1
    }));
  };

  return (
    <View className={`flex-1`}>

      {/* Header */}
      {activeTab !== NavigationTab.CHAT_ROOM && !selectedQuiz && (
        <View className="px-4 pt-4 pb-2 flex-row justify-between items-center bg-white dark:bg-slate-900 border-b border-gray-100 dark:border-slate-800">
          <View>
            <Text className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400 dark:text-gray-500">
              Status: Online
            </Text>
            <Text className="text-2xl font-black text-gray-900 dark:text-white">
              VYRA <Text className="text-indigo-600">AI</Text>
            </Text>
          </View>

          <View className="flex-row items-center gap-3">
            <View className="bg-amber-50 px-4 py-2 rounded-2xl border border-amber-100 flex-row items-center">
              <Text className="font-black text-sm text-amber-600 mr-2">
                {profile.points}
              </Text>
              <Text>⭐</Text>
            </View>
          </View>
        </View>
      )}

      {/* Main Content */}
      <View className="flex-1 bg-white dark:bg-slate-900">
        {selectedQuiz ? (
          <QuizPlayer quiz={selectedQuiz} onClose={completeQuiz} />
        ) : activeTab === NavigationTab.PROFILE ? (
          <ProfileView profile={profile} onUpdateAvatar={updateAvatar} />
        ) : showQuizzesPage ? (
          // Full quizzes page
          <ScrollView className="p-6 space-y-8">
            <View className="space-y-4">
              <View className="flex-row justify-between items-center">
                <Text className="text-xl font-black text-gray-900 dark:text-white">Categorias</Text>
                <TouchableOpacity className="bg-indigo-50 dark:bg-indigo-900/20 px-4 py-1.5 rounded-full">
                  <Text className="text-indigo-600 dark:text-indigo-400 text-[10px] font-black uppercase tracking-widest">Ver Mais</Text>
                </TouchableOpacity>
              </View>

              <View className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {MOCK_QUIZZES.map((quiz) => (
                  <QuizCard key={quiz.id} quiz={quiz} onClick={setSelectedQuiz} />
                ))}
              </View>
            </View>
          </ScrollView>
        ) : (
          // Home view: featured quiz button + chat area below
          <ScrollView className="p-6 space-y-6">
              {!activeChat && (
                <View className="bg-indigo-600 rounded-3xl p-6 items-center">
                  <TouchableOpacity onPress={() => { setShowQuizzesPage(true); setSelectedQuiz(null); }} className="w-full items-center">
                    <Text className="text-white font-black text-2xl mb-2">Mestre do Sistema Solar</Text>
                    <Text className="text-indigo-100 text-xs mb-4">5 questões • +100 Pontos</Text>
                    <View className="bg-white px-6 py-2 rounded-2xl w-56 items-center">
                      <Text className="text-indigo-600 font-black text-xs">Ver Quizzes</Text>
                    </View>
                  </TouchableOpacity>
                </View>
              )}

            <View className="space-y-4 items-center">
              <View className="w-full">
                {activeChat ? (
                  <ChatRoom chat={activeChat} onBack={() => setActiveChat(null)} />
                ) : (
                  <ChatList chats={MOCK_CHATS} onSelectChat={handleSelectChat} />
                )}
              </View>
            </View>
          </ScrollView>
        )}
      </View>

      {/* AI Overlay */}
      {isAiOverlayOpen && (
        <View className="absolute inset-0 bg-white/90 dark:bg-slate-900/95">
          <ScrollView className="flex-1 p-6">
            {aiResponses.map((msg) => (
              <View key={msg.id} className={`mb-4 ${msg.isAi ? "items-start" : "items-end"}`}>
                <View className={`p-4 rounded-2xl ${msg.isAi ? "bg-white dark:bg-slate-800" : "bg-indigo-600"}`}>
                  <Text className={`${msg.isAi ? "text-gray-800 dark:text-gray-100" : "text-white"}`}>
                    {msg.text}
                  </Text>
                </View>
              </View>
            ))}
          </ScrollView>

          <View className="p-4 border-t border-gray-100 dark:border-slate-800">
            <TouchableOpacity onPress={() => setIsAiOverlayOpen(false)} className="bg-gray-50 dark:bg-slate-800 py-4 rounded-2xl">
              <Text className="text-center text-gray-400 dark:text-gray-500 uppercase tracking-[0.2em] font-black">
                Fechar Assistente
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Bottom Nav */}
      <View className="bg-white dark:bg-slate-900 border-t border-gray-50 dark:border-slate-800">
        <View className="p-4">
          <AISearchBar onResponse={handleAIResponse} />
        </View>

        <View className="flex-row justify-around pb-6 pt-2">
          {[
            // Note: we reuse existing NavigationTab values for highlighting only.
            // Home -> show default home view (featured + chat area)
            { tab: NavigationTab.QUIZZES, label: "HOME" },
            // Quiz -> show full quizzes page
            { tab: NavigationTab.CHAT, label: "QUIZ" },
            // Perfil -> show profile view
            { tab: NavigationTab.PROFILE, label: "PERFIL" },
          ].map(({ tab, label }) => {
            const active = activeTab === tab || (tab === NavigationTab.CHAT && activeTab === NavigationTab.CHAT_ROOM);
            return (
              <TouchableOpacity
                key={tab}
                onPress={() => {
                  // Map footer buttons to the intended views without changing overall structure
                  if (tab === NavigationTab.QUIZZES) {
                    // HOME: show featured/home view
                    setShowQuizzesPage(false);
                    setSelectedQuiz(null);
                    setActiveTab(NavigationTab.QUIZZES);
                  } else if (tab === NavigationTab.CHAT) {
                    // QUIZ: show quizzes listing
                    setShowQuizzesPage(true);
                    setSelectedQuiz(null);
                    setActiveTab(NavigationTab.CHAT);
                  } else if (tab === NavigationTab.PROFILE) {
                    // PERFIL: open profile view
                    setShowQuizzesPage(false);
                    setSelectedQuiz(null);
                    setActiveTab(NavigationTab.PROFILE);
                  }
                }}
                className="items-center"
              >
                <Text className={`text-xs font-black uppercase ${active ? "text-indigo-600" : "text-gray-400"}`}>
                  {label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>
    </View>
  );
};

export default App;
