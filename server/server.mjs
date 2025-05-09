// server.js
import express from 'express';
import cors from 'cors';
import sqlite3 from 'sqlite3';
import { open } from 'sqlite';
import path from 'path';
import { fileURLToPath } from 'url';

const app = express();
const port = 3000;

// for ESModule __dirname
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Middleware
app.use(cors());
app.use(express.json());

// Database
let db;
(async () => {
  db = await open({
    filename: './flashcards.db',
    driver: sqlite3.Database
  });

  // 建立資料表（如果不存在）
  await db.exec(`
    CREATE TABLE IF NOT EXISTS cards (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      question TEXT,
      answer TEXT,
      category TEXT
    );

    CREATE TABLE IF NOT EXISTS history (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      timestamp INTEGER,
      type TEXT,
      total INTEGER,
      answered INTEGER,
      correct INTEGER
    );

    CREATE TABLE IF NOT EXISTS wrong_cards (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      card_id INTEGER,
      FOREIGN KEY (card_id) REFERENCES cards(id)
    );
  `);
})();

// --- Cards API ---

// 取得所有字卡
app.get('/cards', async (req, res) => {
  const cards = await db.all('SELECT * FROM cards');
  res.json(cards);
});

// 單筆新增字卡
app.post('/cards', async (req, res) => {
  const { question, answer, category } = req.body;
  const result = await db.run('INSERT INTO cards (question, answer, category) VALUES (?, ?, ?)', [question, answer, category]);
  res.json({ id: result.lastID });
});

// 批次匯入字卡
app.post('/cards/batch', async (req, res) => {
  const { cards } = req.body;
  if (!cards || !Array.isArray(cards)) {
    return res.status(400).send('Invalid data');
  }
  try {
    await db.exec('BEGIN TRANSACTION');
    for (const card of cards) {
      await db.run('INSERT INTO cards (question, answer, category) VALUES (?, ?, ?)', [card.question, card.answer, card.category]);
    }
    await db.exec('COMMIT');
    res.json({ success: true });
  } catch (error) {
    await db.exec('ROLLBACK');
    console.error('Batch insert error', error);
    res.status(500).send('Batch insert failed');
  }
});

// 修改字卡
app.put('/cards/:id', async (req, res) => {
  const { id } = req.params;
  const { question, answer, category } = req.body;
  await db.run('UPDATE cards SET question = ?, answer = ?, category = ? WHERE id = ?', [question, answer, category, id]);
  res.json({ success: true });
});

// 刪除單筆字卡
app.delete('/cards/:id', async (req, res) => {
  const { id } = req.params;
  await db.run('DELETE FROM cards WHERE id = ?', [id]);
  res.json({ success: true });
});

// 清空所有字卡 (測試用，小心)
app.delete('/cards', async (req, res) => {
  await db.run('DELETE FROM cards');
  res.json({ success: true });
});

// --- History API ---

// 取得歷史紀錄
app.get('/history', async (req, res) => {
  const history = await db.all('SELECT * FROM history ORDER BY timestamp DESC');
  res.json(history);
});

// 新增練習歷史
app.post('/history', async (req, res) => {
  const { timestamp, type, total, answered, correct } = req.body;
  const result = await db.run(
    'INSERT INTO history (timestamp, type, total, answered, correct) VALUES (?, ?, ?, ?, ?)',
    [timestamp, type, total, answered, correct]
  );
  res.json({ id: result.lastID });
});

// --- Wrong Cards API ---

// 取得錯題清單
app.get('/wrong-cards', async (req, res) => {
  const wrongCards = await db.all('SELECT card_id FROM wrong_cards');
  res.json(wrongCards.map(w => w.card_id));
});

// 批次新增錯題
app.post('/wrong-cards', async (req, res) => {
  const { cardIds } = req.body;
  if (!cardIds || !Array.isArray(cardIds)) {
    return res.status(400).send('Invalid data');
  }
  await Promise.all(cardIds.map(cardId => db.run('INSERT INTO wrong_cards (card_id) VALUES (?)', [cardId])));
  res.json({ success: true });
});

// 清空錯題
app.delete('/wrong-cards', async (req, res) => {
  await db.run('DELETE FROM wrong_cards');
  res.json({ success: true });
});

// Serve static files
app.use(express.static(path.join(__dirname, '../client/dist')));

// 所有未知路徑一律回 index.html
app.get(/^\/(?!api\/).*/, (req, res) => {
  res.sendFile(path.join(__dirname, '../client/dist', 'index.html'));
});

// --- 啟動伺服器 ---
app.listen(port, () => {
  console.log(`🚀 FlashCard 後端已啟動：http://localhost:${port}`);
});