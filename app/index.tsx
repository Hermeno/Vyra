import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import * as SecureStore from "expo-secure-store";
import React, { useRef, useState } from "react";
import { Image, KeyboardAvoidingView, Platform, Text, TextInput, TouchableOpacity, View } from "react-native";
import PhoneInput from 'react-native-phone-number-input';
import { useUser } from '../contexts/UserContext.js';
import { loginUsuario } from "../src/services/auth.firebase.wrapper";

export default function LoginScreen() {
  const router = useRouter();
  const { setUser } = useUser();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const handleLogin = async () => {
    if (!email || !password) {
      alert("Por favor, preencha todos os campos.");
      return;
    }

    try {
      // legacy: email variable is used as phone in phone-login flow
      const phone = email;
      const data = await loginUsuario({ phone, password });

      // defensive checks: loginUsuario returns an object even on failure
      if ((data as any)?.error) {
        console.error('Login failed (auth wrapper):', (data as any).error);
        // Treat auth/invalid-credential and similar as generic login failure
        alert('Contacto ou senha inválidos.');
        return;
      }

      const usuario = (data as any)?.usuario;
      if (!usuario) {
        // No user returned — treat as login failure
        console.error('Login did not return a usuario object:', data);
        alert('Contacto ou senha inválidos.');
        return;
      }

      // Successful login: set global user context and persist id
      try {
        setUser({ id: usuario.id?.toString(), name: usuario.nome || usuario.name || undefined, email: undefined });
        try {
          await SecureStore.setItemAsync('local_user_id', usuario.id?.toString());
        } catch (e) {
          console.warn('SecureStore.setItemAsync failed', e);
        }
      } catch (e) {
        console.warn('Failed to set user after login:', e);
      }

      router.replace('/home' as any);
    } catch (error) {
  console.error("Erro no login:", error);
  const msg = (error as any)?.message || String(error);
  alert(msg || "Falha no login. Verifique suas credenciais.");
    }
  };

  const handleGuest = async () => {
    // Allow entry without login — store a guest marker and navigate to home
    try {
      await SecureStore.setItemAsync("token", "guest");
      await SecureStore.setItemAsync("nome", "Convidado");
      try {
        setUser({ id: 'guest', name: 'Convidado', email: undefined });
      } catch (e) {}
      router.replace("/home" as any);
    } catch (err) {
      console.error("Erro ao entrar como convidado:", err);
      alert("Não foi possível entrar como convidado.");
    }
  };


  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      className="flex-1 bg-background-light justify-center px-6"
    >
      {/* Header */}
      <View className="items-center mb-12">
        <Image
          source={require("../assets/images/ccc.png")}
          className="w-48 h-48 mb-2"
          resizeMode="contain"
        />
        <Text className="text-text-light text-base opacity-70">Bem-vindo de volta 👋</Text>
      </View>

      {/* Inputs */}
      <View className="w-full mb-6">
        <Text className="text-text-light mb-2 font-semibold">Telefone</Text>
        <PhoneInput
          ref={useRef(null)}
          defaultValue={email}
          defaultCode="BR"
          layout="first"
          onChangeFormattedText={(text) => setEmail(text)}
          containerStyle={{ width: '100%', borderRadius: 12 }}
          textContainerStyle={{ paddingVertical: 0, borderRadius: 12 }}
          textInputProps={{ placeholder: '(99) 99999-9999' }}
        />
      </View>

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

      {/* Button */}
      <TouchableOpacity
        className="bg-primary py-3.5 rounded-xl mb-4 shadow-md shadow-primary/30"
        onPress={handleLogin}
        activeOpacity={0.8}
      >
        <Text className="text-white text-center font-bold text-lg">Entrar</Text>
      </TouchableOpacity>

      {/* Guest entry */}
      <TouchableOpacity
        className="bg-secondary py-3.5 rounded-xl mb-4 border border-primary"
        onPress={handleGuest}
        activeOpacity={0.8}
      >
        <Text className="text-primary text-center font-bold text-lg">Entrar como convidado</Text>
      </TouchableOpacity>

      {/* Links */}
      <TouchableOpacity className="mb-4" onPress={() => router.push("/recuperarSenha")}>
        <Text className="text-center text-primary font-medium">Esqueceu a senha?</Text>
      </TouchableOpacity>

      <View className="flex-row justify-center">
        <Text className="text-text-light">Ainda não tem conta? </Text>
        <TouchableOpacity onPress={() => router.push("/cadastro")}>
          <Text className="text-primary font-semibold">Cadastre-se</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}
