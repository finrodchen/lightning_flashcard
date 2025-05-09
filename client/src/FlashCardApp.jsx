// src/FlashCardApp.jsx

import React, { useState, useEffect, useMemo } from 'react';
import { ThemeProvider, CssBaseline, Box, Stack, Button, Typography, TextField, MenuItem, Paper, Snackbar, Alert, CircularProgress } from '@mui/material';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip, Legend, LineChart, Line, XAxis, YAxis, CartesianGrid } from 'recharts';
import { styled } from '@mui/system';
import { parseCSVFile, exportCSVFile } from './utils/csvHelpers';
import PracticeCard from './components/PracticeCard';
import LogoLanding from './components/LogoLanding';
import PracticeCompleteDialog from './components/PracticeCompleteDialog';
import ImportPreviewDialog from './components/ImportPreviewDialog';
import theme from './theme';
import { shuffle } from './utils/shuffle';
import dayjs from 'dayjs';
import { getCards, getHistory, getWrongCards, addCard, batchImportCards, addHistory, clearWrongCards, addWrongCards } from './api';

const HiddenInput = styled('input')({ display: 'none' });

const FlashCardApp = () => {
  const [currentView, setCurrentView] = useState('main');
  const [isLanding, setIsLanding] = useState(true);

  const [cards, setCards] = useState([]);
  const [history, setHistory] = useState([]);
  const [wrongCards, setWrongCards] = useState([]);

  const [practiceOptions, setPracticeOptions] = useState({ count: 10, pool: [], index: 0, mode: 'menu' });
  const [currentCard, setCurrentCard] = useState(null);
  const [showAnswer, setShowAnswer] = useState(false);

  const [newCard, setNewCard] = useState({ question: '', answer: '', category: '' });
  const [isPracticeComplete, setIsPracticeComplete] = useState(false);
  const [lastSessionResult, setLastSessionResult] = useState(null);

  const [importPreview, setImportPreview] = useState([]);
  const [importErrors, setImportErrors] = useState([]);
  const [isImportDialogOpen, setIsImportDialogOpen] = useState(false);
  const [importSuccessSnackbarOpen, setImportSuccessSnackbarOpen] = useState(false);

  const [correctCount, setCorrectCount] = useState(0);
  const [feedbackType, setFeedbackType] = useState(null); // 'correct' | 'wrong' | null

  const [loading, setLoading] = useState(false);
  const [errorSnackbarOpen, setErrorSnackbarOpen] = useState(false);
  const [errorSnackbarMsg, setErrorSnackbarMsg] = useState('');

  const callApi = async (apiFunction, ...args) => {
    setLoading(true);
    try {
      const response = await apiFunction(...args);
      return response;
    } catch (error) {
      console.error('API Error:', error);
      setErrorSnackbarMsg(error.response?.data || error.message || '發生錯誤');
      setErrorSnackbarOpen(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const fetchData = async () => {
      const [cardsRes, historyRes, wrongCardsRes] = await Promise.all([
        callApi(getCards),
        callApi(getHistory),
        callApi(getWrongCards)
      ]);
      if (cardsRes) setCards(cardsRes.data);
      if (historyRes) setHistory(historyRes.data);
      if (wrongCardsRes) setWrongCards(wrongCardsRes.data);
    };
    fetchData();
  }, []);

  const chartData = useMemo(() => prepareChartData(history), [history]);

  const handleImport = (e) => {
    parseCSVFile(e, (parsedCards, errors) => {
      setImportPreview(parsedCards);
      setImportErrors(errors);
      setIsImportDialogOpen(true);
    });
  };

  const handleExport = () => exportCSVFile(cards);

  const handleAddCard = async () => {
    if (newCard.question && newCard.answer && newCard.category) {
      const res = await callApi(addCard, newCard);
      if (res) {
        setCards(prev => [...prev, { id: res.data.id, ...newCard }]);
        setNewCard({ question: '', answer: '', category: '' });
      }
    }
  };

  const startPractice = (isWrongPractice = false) => {
    const sourceCards = isWrongPractice ? wrongCards : cards;
    if (sourceCards.length === 0) {
      alert('目前沒有可練習的題目');
      return;
    }
    const selected = shuffle(sourceCards).slice(0, practiceOptions.count);
    setPracticeOptions({ pool: selected, index: 0, mode: 'practice', count: practiceOptions.count, isWrongPractice });
    setCurrentCard(selected[0]);
    setShowAnswer(false);
    setCorrectCount(0);
  };

  const handleAnswer = async (isCorrect) => {
    setFeedbackType(isCorrect ? 'correct' : 'wrong'); // ✨ 動畫觸發
  
    setTimeout(() => {
      setFeedbackType(null); // ✨ 閃一下後清除
    }, 500);
  
    if (isCorrect) {
      setCorrectCount(prev => prev + 1);
    } else {
      setWrongCards(prev => [...prev, currentCard]);
    }
  
    const nextIndex = practiceOptions.index + 1;
    if (nextIndex < practiceOptions.pool.length) {
      setPracticeOptions({ ...practiceOptions, index: nextIndex });
      setCurrentCard(practiceOptions.pool[nextIndex]);
      setShowAnswer(false);
    } else {
      const now = Date.now();
      const newRecord = {
        timestamp: now,
        type: practiceOptions.isWrongPractice ? '錯題練習' : '正常練習',
        total: practiceOptions.pool.length,
        answered: practiceOptions.pool.length,
        correct: correctCount + (isCorrect ? 1 : 0)
      };
  
      setHistory(prev => [newRecord, ...prev]);
  
      await callApi(addHistory, newRecord);
  
      if (wrongCards.length > 0) {
        await callApi(clearWrongCards);
        await callApi(addWrongCards, wrongCards.map(card => card.id));
      }
  
      setPracticeOptions({ ...practiceOptions, mode: 'menu' });
      setCurrentCard(null);
      setShowAnswer(false);
  
      setLastSessionResult({
        correct: newRecord.correct,
        total: newRecord.total
      });
  
      setIsPracticeComplete(true);
    }
  };
  

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />

      {feedbackType && (
        <Box
          position="fixed"
          top={0}
          left={0}
          width="100%"
          height="100%"
          zIndex={9999}
          bgcolor={feedbackType === 'correct' ? 'rgba(76, 175, 80, 0.3)' : 'rgba(244, 67, 54, 0.3)'}
          display="flex"
          alignItems="center"
          justifyContent="center"
          fontSize="5rem"
          fontWeight="bold"
          color={feedbackType === 'correct' ? 'green' : 'red'}
          sx={{
            animation: 'fadeOut 0.5s forwards'
          }}
        >
          {feedbackType === 'correct' ? '✅' : '❌'}
        </Box>
      )}

      {loading && (
        <Box position="fixed" top={0} left={0} width="100%" height="100%" display="flex" justifyContent="center" alignItems="center" bgcolor="rgba(255,255,255,0.7)" zIndex={9999}>
          <CircularProgress color="primary" />
        </Box>
      )}

      {isLanding ? (
        <Box minHeight="100vh" width="100%" display="flex" flexDirection="column" alignItems="center" justifyContent="center" textAlign="center" sx={{ backgroundColor: 'background.default' }}>
          <LogoLanding onStart={() => setIsLanding(false)} />
        </Box>
      ) : (
        <Box maxWidth="md" mx="auto" p={2}>
          <Stack direction="row" justifyContent="space-between" mb={2}>
            <Button variant="outlined" onClick={() => setCurrentView('main')}>練習</Button>
            <Button variant="outlined" onClick={() => setCurrentView('stats')}>統計</Button>
          </Stack>
          {currentView === 'main' ? (
            <PracticeCard
              practiceOptions={practiceOptions}
              setPracticeOptions={setPracticeOptions}
              newCard={newCard}
              setNewCard={setNewCard}
              handleAddCard={handleAddCard}
              startPractice={startPractice}
              currentCard={currentCard}
              showAnswer={showAnswer}
              setShowAnswer={setShowAnswer}
              handleAnswer={handleAnswer}
              handleImport={handleImport}
              handleExport={handleExport}
            />
          ) : (
            <Box>
              <Typography variant="h5" fontWeight="bold" mb={2}>最近練習紀錄</Typography>
              {history.length === 0 ? (
                <Typography>目前尚無紀錄。</Typography>
              ) : (
                history.map((h, idx) => (
                  <Paper key={idx} sx={{ p: 2, mb: 2 }}>
                    <Typography>{new Date(h.timestamp).toLocaleString()}</Typography>
                    <Typography>類型：{h.type} 題數：{h.total} 答對：{h.correct}</Typography>
                    <ResponsiveContainer width="100%" height={300}>
                      <LineChart data={chartData} margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="date" />
                        <YAxis />
                        <Tooltip />
                        <Legend />
                        <Line type="monotone" dataKey="correctRate" name="正確率(%)" stroke="#8884d8" />
                        <Line type="monotone" dataKey="total" name="題數" stroke="#82ca9d" />
                      </LineChart>
                    </ResponsiveContainer>
                  </Paper>
                ))
              )}
            </Box>
          )}
        </Box>
      )}

      <PracticeCompleteDialog
        open={isPracticeComplete}
        onClose={() => setIsPracticeComplete(false)}
        result={lastSessionResult}
        onNormalRetry={() => { setIsPracticeComplete(false); startPractice(false); }}
        onWrongRetry={() => { setIsPracticeComplete(false); startPractice(true); }}
      />

      <ImportPreviewDialog
        open={isImportDialogOpen}
        onClose={() => setIsImportDialogOpen(false)}
        previewData={importPreview}
        errorList={importErrors}
        onConfirm={async (localData) => {
          const res = await callApi(batchImportCards, localData);
          if (res) {
            setCards(prev => [...prev, ...localData]);
            setImportPreview([]);
            setIsImportDialogOpen(false);
            setImportSuccessSnackbarOpen(true);
          }
        }}
      />

      <Snackbar open={importSuccessSnackbarOpen} autoHideDuration={2000} onClose={() => setImportSuccessSnackbarOpen(false)}>
        <Alert onClose={() => setImportSuccessSnackbarOpen(false)} severity="success" sx={{ width: '100%' }}>
          匯入成功！
        </Alert>
      </Snackbar>

      <Snackbar open={errorSnackbarOpen} autoHideDuration={3000} onClose={() => setErrorSnackbarOpen(false)}>
        <Alert severity="error" onClose={() => setErrorSnackbarOpen(false)}>
          {errorSnackbarMsg}
        </Alert>
      </Snackbar>
    </ThemeProvider>
  );
};

export default FlashCardApp;

// 輔助函式
const prepareChartData = (history) => {
  const last7Days = Array.from({ length: 7 }).map((_, idx) => {
    const date = dayjs().subtract(6 - idx, 'day').format('MM-DD');
    return { date, total: 0, correctRate: 0 };
  });
  history.forEach(record => {
    const date = dayjs(record.timestamp).format('MM-DD');
    const found = last7Days.find(d => d.date === date);
    if (found) {
      found.total += record.total;
      found.correctRate = (record.correct / record.total) * 100;
    }
  });
  return last7Days;
};
