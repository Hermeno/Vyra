import React, { useState, useEffect } from "react";
import { View, Text, TouchableOpacity, ScrollView, StatusBar } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

import { NavigationTab, Quiz, Chat, Message, UserProfile } from "./types";

import AISearchBar from "./components/AISearchBar";
import QuizCard from "./components/QuizCard";
import QuizPlayer from "./components/QuizPlayer";
import ChatList from "./components/ChatList";
import ChatRoom from "./components/ChatRoom";
import ProfileView from "./components/ProfileView";

const MOCK_QUIZZES: Quiz[] = [
  {
    id: "1",
    title: "Explorando o Cosmos",
    description: "Teste seus conhecimentos sobre as estrelas, planetas e galáxias distantes.",
    category: "Ciência",
    image: "https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?auto=format&fit=crop&q=80&w=400",
    questions: [
      { id: "q1", text: "Qual é o maior planeta do nosso sistema solar?", options: ["Marte", "Saturno", "Júpiter", "Netuno"], correctAnswer: 2 },
      { id: "q2", text: "Qual galáxia é a vizinha mais próxima da Via Láctea?", options: ["Andrômeda", "Triângulo", "Sombreiro", "Redemoinho"], correctAnswer: 0 },
      { id: "q3", text: "Quem foi o primeiro homem a pisar na Lua?", options: ["Buzz Aldrin", "Yuri Gagarin", "Neil Armstrong", "John Glenn"], correctAnswer: 2 },
      { id: "q4", text: "O que é um Buraco Negro?", options: ["Estrela morta", "Região de gravidade infinita", "Planeta sem luz", "Nuvem de gás"], correctAnswer: 1 },
      { id: "q5", text: "Qual planeta é o Planeta Vermelho?", options: ["Vênus", "Marte", "Mercúrio", "Plutão"], correctAnswer: 1 }
    ]
  },
  {
    id: "2",
    title: "Império Romano",
    description: "Mergulhe na história de uma das civilizações mais influentes.",
    category: "História",
    image: "https://images.unsplash.com/photo-1552832230-c0197dd311b5?auto=format&fit=crop&q=80&w=400",
    questions: [
      { id: "h1", text: "Quem foi o primeiro imperador romano?", options: ["Júlio César", "Augusto", "Nero", "Trajano"], correctAnswer: 1 },
      { id: "h2", text: "Onde ocorriam as lutas de gladiadores?", options: ["Panteão", "Fórum", "Coliseu", "Circo Máximo"], correctAnswer: 2 },
      { id: "h3", text: "Qual rio banha a cidade de Roma?", options: ["Rio Pó", "Rio Tibre", "Rio Arno", "Rio Rubicão"], correctAnswer: 1 },
      { id: "h4", text: "Qual era a língua oficial de Roma?", options: ["Grego", "Italiano", "Latim", "Espanhol"], correctAnswer: 2 },
      { id: "h5", text: "Rômulo e Remo foram criados por:", options: ["Um urso", "Uma loba", "Um pastor", "Um leão"], correctAnswer: 1 }
    ]
  }
];

const MOCK_CHATS: Chat[] = [
  { id: "c1", userName: "Ana Silva", lastMessage: "Ei, o quiz de física tá animal!", avatar: "https://i.pravatar.cc/150?u=ana", messages: [] },
  { id: "c2", userName: "Marcos Oliveira", lastMessage: "Venci o torneio de ontem!", avatar: "https://i.pravatar.cc/150?u=marcos", messages: [] }
];

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<NavigationTab>(NavigationTab.QUIZZES);
  const [selectedQuiz, setSelectedQuiz] = useState<Quiz | null>(null);
  const [activeChat, setActiveChat] = useState<Chat | null>(null);

  const [theme, setTheme] = useState<"light" | "dark">("light");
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
      const savedTheme = await AsyncStorage.getItem("app_theme");
      const savedProfile = await AsyncStorage.getItem("user_profile");

      if (savedTheme) setTheme(savedTheme as "light" | "dark");
      if (savedProfile) setProfile(JSON.parse(savedProfile));
    })();
  }, []);

  useEffect(() => {
    AsyncStorage.setItem("app_theme", theme);
  }, [theme]);

  useEffect(() => {
    AsyncStorage.setItem("user_profile", JSON.stringify(profile));
  }, [profile]);

  const toggleTheme = () => setTheme((prev) => (prev === "light" ? "dark" : "light"));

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
      quizzesCompleted: p.quizzesCompleted + 1,
      points: p.points + 100,
      level: Math.floor((p.points + 100) / 500) + 1
    }));
  };

  return (
    <View className={`${theme === "dark" ? "dark" : ""} flex-1`}>
      <StatusBar barStyle={theme === "dark" ? "light-content" : "dark-content"} />

      {/* Header */}
      {activeTab !== NavigationTab.CHAT_ROOM && !selectedQuiz && (
        <View className="px-6 pt-10 pb-4 flex-row justify-between items-center bg-white dark:bg-slate-900 border-b border-gray-100 dark:border-slate-800">
          <View>
            <Text className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400 dark:text-gray-500">
              Status: Online
            </Text>
            <Text className="text-2xl font-black text-gray-900 dark:text-white">
              QuizMaster <Text className="text-indigo-600">AI</Text>
            </Text>
          </View>

          <View className="flex-row items-center gap-3">
            <TouchableOpacity onPress={toggleTheme} className="p-3 rounded-2xl bg-gray-50 dark:bg-slate-800 border border-gray-100 dark:border-slate-700">
              <Text className="text-gray-600 dark:text-amber-400">
                {theme === "light" ? "🌙" : "☀️"}
              </Text>
            </TouchableOpacity>

            <View className="bg-amber-50 dark:bg-amber-900/20 px-4 py-2 rounded-2xl border border-amber-100 dark:border-amber-900/40 flex-row items-center">
              <Text className="font-black text-sm text-amber-600 dark:text-amber-500 mr-2">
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
        ) : activeTab === NavigationTab.QUIZZES ? (
          <ScrollView className="p-6 space-y-8">
            <View className="bg-indigo-600 rounded-2xl p-6">
              <Text className="text-white font-black text-2xl mb-2">Mestre do Sistema Solar</Text>
              <Text className="text-indigo-100 text-xs mb-4">5 questões • +100 Pontos</Text>
              <TouchableOpacity onPress={() => setSelectedQuiz(MOCK_QUIZZES[0])} className="bg-white px-6 py-3 rounded-2xl">
                <Text className="text-indigo-600 font-black text-xs">Jogar Agora</Text>
              </TouchableOpacity>
            </View>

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
        ) : activeTab === NavigationTab.CHAT ? (
          <ChatList chats={MOCK_CHATS} onSelectChat={handleSelectChat} />
        ) : activeTab === NavigationTab.CHAT_ROOM && activeChat ? (
          <ChatRoom chat={activeChat} onBack={() => setActiveTab(NavigationTab.CHAT)} />
        ) : (
          <ProfileView profile={profile} onUpdateAvatar={updateAvatar} />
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
            { tab: NavigationTab.QUIZZES, label: "Quiz" },
            { tab: NavigationTab.CHAT, label: "Chat" },
            { tab: NavigationTab.PROFILE, label: "Perfil" },
          ].map(({ tab, label }) => {
            const active = activeTab === tab || (tab === NavigationTab.CHAT && activeTab === NavigationTab.CHAT_ROOM);
            return (
              <TouchableOpacity
                key={tab}
                onPress={() => {
                  setActiveTab(tab);
                  setSelectedQuiz(null);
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
