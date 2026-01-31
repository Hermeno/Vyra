import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, Text, TextInput, TouchableOpacity, View } from "react-native";
import { useUser } from '../contexts/UserContext.js';
import { cadastroUsuario } from "../src/services/auth.wrapper";


export default function CadastroScreen() {
  const router = useRouter();
  const { setUser } = useUser();
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [loading, setLoading] = useState(false);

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
    if (!acceptedTerms) {
      alert('Você precisa aceitar os termos e a política de privacidade para continuar.');
      return;
    }
    setLoading(true);
    try {
      const response = await cadastroUsuario(newUser);

      // cadastroUsuario returns { usuario, warning } or throws on network auth error
      const usuario = (response && ((response as any).usuario || (response as any).user || response)) as any;

      if (response && (response as any).warning) {
        alert('Cadastro efetuado, mas houve uma advertência: ' + (response as any).warning);
      } else if (response && (response as any).error) {
        // our wrapper may return an error string when profile insert failed
        alert('Cadastro efetuado, porém: ' + (response as any).error);
      } else {
        alert('Cadastro realizado com sucesso!');
      }

      // Update context with minimal info; the Supabase auth listener will populate full user when available
      try {
        if (usuario && usuario.id) {
          setUser({ id: usuario.id.toString(), name: usuario.nome || usuario.name || nome || undefined, email: usuario.email || email || undefined });
        }
      } catch (e) {
        console.warn('setUser failed', e);
      }

      router.push('/');
    } catch (error: any) {
      console.error('Erro no cadastro:', error);
      alert(error?.message || 'Erro ao cadastrar. Verifique seus dados e tente novamente.');
    } finally {
      setLoading(false);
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

        {/* Aceitar termos */}
        <View className="flex-row items-center mb-4">
          <TouchableOpacity onPress={() => setAcceptedTerms(!acceptedTerms)} className="mr-3">
            <View style={{ width: 24, height: 24, borderRadius: 4, borderWidth: 1, borderColor: '#d1d5db', backgroundColor: acceptedTerms ? '#0ea5a4' : '#ffffff' }} />
          </TouchableOpacity>
          <Text className="text-text-light">Eu aceito os <Text className="text-primary">termos</Text> e a <Text className="text-primary">política de privacidade</Text></Text>
        </View>

        {/* Botão de Cadastro */}
        <TouchableOpacity
          className={`py-3.5 rounded-xl mb-4 shadow-md ${acceptedTerms ? 'bg-primary shadow-primary/30' : 'bg-gray-300'}`}
          onPress={handleCadastro}
          activeOpacity={0.8}
          disabled={!acceptedTerms || loading}
        >
          <Text className="text-white text-center font-bold text-lg">{loading ? 'Cadastrando...' : 'Cadastrar'}</Text>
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
