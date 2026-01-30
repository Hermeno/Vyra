import AsyncStorage from "@react-native-async-storage/async-storage";
import * as SecureStore from "expo-secure-store";
import { addUser, getUserByEmail, initDB } from "./sqlite.js";

async function getAuthToken() {
  try {
    const token = await SecureStore.getItemAsync("token");
    return token;
  } catch (error) {
    console.error("Erro ao obter token:", error);
    return null;
  }
}



export const  cadastroUsuario = async ({ nome, email, password }) => {
    const tipo = "aluno"
    try {
        // Use local SQLite only: create user locally and return the user object.
        const dbReady = await initDB();
        const id = Date.now().toString();
        const usuario = {
            id,
            nome: nome,
            name: nome,
            email,
            tipo,
        };

        if (dbReady) {
            await addUser({ id: id.toString(), email, name: nome, password, avatar: null, tipo });
        }

        return { usuario };
    } catch (error) {
        throw error;
    }
};


export const loginUsuario = async ({ email, password }) => {
    try {
        // Local login: check SQLite for user and validate password
        const dbReady = await initDB();
        let user = null;
        if (dbReady) {
            user = await getUserByEmail(email);
        } else {
            // fallback to AsyncStorage users list
            try {
                const raw = await AsyncStorage.getItem('local_users');
                const list = raw ? JSON.parse(raw) : [];
                user = list.find((u) => u.email === email) || null;
            } catch (e) {
                // ignore parse errors
                user = null;
            }
        }
        if (!user) {
            throw new Error('Usuário não encontrado');
        }

        // Note: passwords are stored as plain text in this simple local-only flow.
        if (user.password !== password) {
            throw new Error('Senha incorreta');
        }

        const token = `local-${user.id}`;

        try {
            await SecureStore.setItemAsync('token', token);
            await SecureStore.setItemAsync('nome', user.name || user.nome || '');
            await SecureStore.setItemAsync('email', user.email || '');
            await SecureStore.setItemAsync('usuarioId', user.id.toString() || '');
            await SecureStore.setItemAsync('tipo', user.tipo || '');
            await SecureStore.setItemAsync('avatar', user.avatar || '');
        } catch (storeErr) {
            console.error('Erro ao salvar dados no SecureStore:', storeErr);
        }

        // return a shape similar to previous API: { token, usuario }
        return { token, usuario: { ...user, nome: user.name || user.nome } };
    } catch (error) {
        console.error('Erro no login:', error);
        throw error;
    }
};




// recuperar senha verificando token pra envio de email

export const recuperarSenha = async (email) => {
    // Local-only flow: if user exists, indicate success; no email sent.
    const user = await getUserByEmail(email);
    if (!user) throw new Error('Usuário não encontrado');
    return { ok: true, message: 'Usuário encontrado localmente' };
};
 