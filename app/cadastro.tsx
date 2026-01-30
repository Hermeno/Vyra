import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, Text, TextInput, TouchableOpacity, View } from "react-native";
import { useUser } from '../contexts/UserContext.js';
import { cadastroUsuario } from "../services/auth.js";
import { addUser, initDB } from "../services/sqlite.js";


export default function CadastroScreen() {
  const router = useRouter();
  const { setUser } = useUser();
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const handleCadastro = async () => {
    const newUser = {
      nome,
      email,
      password,
    };
    if (!nome || !email || !password) {
      alert("Por favor, preencha todos os campos.");
      return;
    }

    try {
      const response = await cadastroUsuario(newUser);
      alert("Cadastro realizado com sucesso!");

      // Best-effort: persist the user locally in SQLite (if available)
      try {
        const dbReady = await initDB();
        // response from local cadastroUsuario is { usuario } - use any to be permissive
        const usuario = (response && ((response as any).usuario || (response as any).user || response)) as any;
        if (dbReady && usuario && usuario.id) {
          await addUser({
            id: usuario.id.toString(),
            email: usuario.email || email,
            name: usuario.nome || usuario.name || nome || "",
            password: password as any,
            avatar: usuario?.avatar || null,
            tipo: usuario?.tipo || null,
          });
          // eslint-disable-next-line no-console
          console.log('User saved locally in SQLite');
        } else if (!dbReady && usuario) {
          // fallback: store user list in AsyncStorage so login works on web or when SQLite missing
          try {
            const raw = await AsyncStorage.getItem('local_users');
            const list = raw ? JSON.parse(raw) : [];
            list.unshift({ id: usuario.id.toString(), email: usuario.email || email, name: usuario.nome || usuario.name || nome || '', password });
            await AsyncStorage.setItem('local_users', JSON.stringify(list));
            console.log('User saved to AsyncStorage fallback');
          } catch (e) {
            console.warn('Failed to save fallback user to AsyncStorage', e);
          }
        }
      } catch (localErr) {
        // Don't block the flow; just warn
        // eslint-disable-next-line no-console
        console.warn('Could not save user locally after register:', localErr);
      }

        // set global user context so other pages can read the logged-in user
        try {
          const usuario = (response && ((response as any).usuario || (response as any).user || response)) as any;
          if (usuario && usuario.id) {
            try {
              setUser({ id: usuario.id.toString(), name: usuario.nome || usuario.name || nome || undefined, email: usuario.email || email || undefined });
            } catch (e) {}
          }
        } catch (e) {
          // ignore
        }

        router.push("/");
    } catch (error) {
      console.error("Erro no cadastro:", error);
      alert("Erro ao cadastrar. Verifique seus dados e tente novamente.");
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      className="flex-1 bg-background-light"
    >
      <ScrollView
        contentContainerStyle={{ flexGrow: 1, justifyContent: "center", paddingHorizontal: 24, paddingVertical: 40 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View className="items-center mb-10">
          <Text className="text-4xl font-bold text-primary mb-2">Criar Conta</Text>
          <Text className="text-text-light text-base opacity-70">Preencha seus dados para continuar 🚀</Text>
        </View>

        {/* Nome */}
        <View className="w-full mb-6">
          <Text className="text-text-light mb-2 font-semibold">Nome completo</Text>
          <TextInput
            className="border border-subtle-light bg-white rounded-xl px-4 py-5 text-text-light focus:border-primary"
            placeholder="Seu nome completo"
            placeholderTextColor="#9ca3af"
            value={nome}
            onChangeText={setNome}
          />
        </View>

        {/* Email */}
        <View className="w-full mb-6">
          <Text className="text-text-light mb-2 font-semibold">Email</Text>
          <TextInput
            className="border border-subtle-light bg-white rounded-xl px-4 py-5 text-text-light focus:border-primary"
            placeholder="seu@email.com"
            placeholderTextColor="#9ca3af"
            keyboardType="email-address"
            autoCapitalize="none"
            value={email}
            onChangeText={setEmail}
          />
        </View>

        {/* Senha */}
        <View className="w-full mb-8">
          <Text className="text-text-light mb-2 font-semibold">Senha</Text>
          <View className="flex-row items-center border border-subtle-light bg-white rounded-xl px-4">
            <TextInput
              className="flex-1 py-5 text-text-light"
              placeholder="••••••••"
              placeholderTextColor="#9ca3af"
              secureTextEntry={!showPassword}
              value={password}
              onChangeText={setPassword}
            />
            <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
              <Ionicons
                name={showPassword ? "eye-off-outline" : "eye-outline"}
                size={22}
                color="#6b7280"
              />
            </TouchableOpacity>
          </View>
        </View>

        {/* Botão de Cadastro */}
        <TouchableOpacity
          className="bg-primary py-3.5 rounded-xl mb-4 shadow-md shadow-primary/30"
          onPress={handleCadastro}
          activeOpacity={0.8}
        >
          <Text className="text-white text-center font-bold text-lg">Cadastrar</Text>
        </TouchableOpacity>

        {/* Voltar para Login */}
        <View className="flex-row justify-center mt-2">
          <Text className="text-text-light">Já tem uma conta? </Text>
          <TouchableOpacity onPress={() => router.push("/")}>
            <Text className="text-primary font-semibold">Entrar</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
