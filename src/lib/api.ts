// src/lib/api.ts

// Usamos a porta HTTPS que o seu C# disponibilizou
const BASE_URL = 'https://localhost:44314/api';

/**
 * Função auxiliar que verifica se o usuário já fez login
 * e pega o token salvo para enviar nas próximas requisições.
 */
const getAuthHeaders = () => {
    const token = localStorage.getItem('ecoar_token');
    return token
        ? {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}` // Padrão JWT que o C# espera
        }
        : { 'Content-Type': 'application/json' };
};

export const api = {
    // ---------------------------------------------
    // AUTENTICAÇÃO E USUÁRIOS
    // ---------------------------------------------

    login: async (email: string, password: string) => {
        const response = await fetch(`${BASE_URL}/Auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });

        if (!response.ok) {
            throw new Error('Falha no login. Verifique suas credenciais.');
        }

        const data = await response.json();
        // Salva o token gerado pelo C# no navegador
        localStorage.setItem('ecoar_token', data.token);
        return data;
    },

    register: async (fullName: string, email: string, password: string) => {
        const response = await fetch(`${BASE_URL}/Auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ fullName, email, password })
        });

        if (!response.ok) {
            throw new Error('Falha ao registrar usuário.');
        }

        const data = await response.json();
        localStorage.setItem('ecoar_token', data.token);
        return data;
    },

    logout: () => {
        // Para deslogar, basta destruir o token local
        localStorage.removeItem('ecoar_token');
    },

    // ---------------------------------------------
    // ATIVIDADES
    // ---------------------------------------------

    getActivities: async () => {
        // Note que usamos getAuthHeaders() para enviar o Token caso a rota seja protegida
        const response = await fetch(`${BASE_URL}/Activities`, {
            method: 'GET',
            headers: getAuthHeaders()
        });

        if (!response.ok) {
            throw new Error('Erro ao buscar as atividades do banco de dados.');
        }

        return await response.json();
    }
};