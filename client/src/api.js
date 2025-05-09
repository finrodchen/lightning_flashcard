// src/api.js
import axios from 'axios';

// 設定 axios 預設連線後端
const apiClient = axios.create({
  baseURL: 'http://localhost:3000', // 後端伺服器位置
  headers: {
    'Content-Type': 'application/json',
  },
});

// --- Cards API ---

export const getCards = () => apiClient.get('/cards');

export const addCard = (card) => apiClient.post('/cards', card);

export const batchImportCards = (cards) => apiClient.post('/cards/batch', { cards });

export const updateCard = (id, card) => apiClient.put(`/cards/${id}`, card);

export const deleteCard = (id) => apiClient.delete(`/cards/${id}`);

export const clearAllCards = () => apiClient.delete('/cards');

// --- History API ---

export const getHistory = () => apiClient.get('/history');

export const addHistory = (record) => apiClient.post('/history', record);

// --- Wrong Cards API ---

export const getWrongCards = () => apiClient.get('/wrong-cards');

export const addWrongCards = (cardIds) => apiClient.post('/wrong-cards', { cardIds });

export const clearWrongCards = () => apiClient.delete('/wrong-cards');
