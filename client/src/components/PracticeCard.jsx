// components/PracticeCard.jsx
import React from 'react';
import { Box, Stack, Button, TextField, MenuItem, Paper, Typography } from '@mui/material';
import { styled } from '@mui/system';

const HiddenInput = styled('input')({
  display: 'none'
});

const PracticeCard = ({
  practiceOptions,
  setPracticeOptions,
  newCard,
  setNewCard,
  handleAddCard,
  startPractice,
  currentCard,
  showAnswer,
  setShowAnswer,
  handleAnswer,
  handleImport,
  handleExport
}) => {
  return (
    <Box>
      {/* 練習題數選擇 */}
      <TextField
        select
        label="每次練習題數"
        value={practiceOptions.count}
        onChange={(e) => setPracticeOptions(prev => ({ ...prev, count: Number(e.target.value) }))}
        sx={{ width: 150, mb: 2 }}
      >
        {[10, 30, 50].map(n => (
          <MenuItem key={n} value={n}>{n} 題</MenuItem>
        ))}
      </TextField>

      {/* 匯入、匯出、字卡新增 */}
      <Stack direction="row" spacing={2} mb={2}>
        <label htmlFor="upload-csv">
          <HiddenInput accept=".csv" id="upload-csv" type="file" onChange={handleImport} />
          <Button variant="outlined" component="span">匯入 CSV</Button>
        </label>
        <Button variant="outlined" onClick={handleExport}>匯出 CSV</Button>
      </Stack>

      <Stack direction="row" spacing={2} mb={2}>
        <TextField label="題目" value={newCard.question} onChange={(e) => setNewCard({ ...newCard, question: e.target.value })} fullWidth />
        <TextField label="答案" value={newCard.answer} onChange={(e) => setNewCard({ ...newCard, answer: e.target.value })} fullWidth />
        <TextField label="分類" value={newCard.category} onChange={(e) => setNewCard({ ...newCard, category: e.target.value })} fullWidth />
        <Button variant="contained" onClick={handleAddCard}>新增</Button>
      </Stack>

      {/* 練習按鈕 */}
      <Box mb={2}>
        <Button variant="contained" onClick={() => startPractice(false)} sx={{ mr: 2 }}>開始練習</Button>
        <Button variant="contained" color="secondary" onClick={() => startPractice(true)}>錯題練習</Button>
      </Box>

      {/* 題目卡片 */}
      {practiceOptions.mode === 'practice' && currentCard && (
        <Box mt={4}>
          <Box sx={{ perspective: '1000px' }}>
            <Box
              sx={{
                width: 300,
                height: 200,
                transformStyle: 'preserve-3d',
                transition: 'transform 0.6s',
                transform: showAnswer ? 'rotateY(180deg)' : 'none',
                position: 'relative',
                mx: 'auto'
              }}
            >
              <Paper elevation={3} sx={{ position: 'absolute', width: '100%', height: '100%', backfaceVisibility: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, p: 2 }}>
                {currentCard.question}
              </Paper>
              <Paper elevation={3} sx={{ position: 'absolute', width: '100%', height: '100%', backfaceVisibility: 'hidden', transform: 'rotateY(180deg)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, p: 2, backgroundColor: '#fff3c1' }}>
                {currentCard.answer}
              </Paper>
            </Box>
          </Box>

          {/* 進度條 */}
          <Box textAlign="center" mt={2}>
            <Typography>已作答：{practiceOptions.index + 1} / {practiceOptions.pool.length} 題</Typography>
            <Box height={10} mt={1} mb={2}>
              <Box sx={{ height: '100%', width: `${((practiceOptions.index + 1) / practiceOptions.pool.length) * 100}%`, backgroundColor: '#f4b400', transition: 'width 0.4s ease-in-out' }} />
            </Box>
          </Box>

          {/* 操作按鈕 */}
          <Stack direction="row" spacing={2} justifyContent="center">
            <Button variant="contained" onClick={() => setShowAnswer(!showAnswer)}>
              {showAnswer ? '隱藏答案' : '顯示答案'}
            </Button>
            <Button variant="contained" color="success" onClick={() => handleAnswer(true)}>我答對了</Button>
            <Button variant="contained" color="error" onClick={() => handleAnswer(false)}>我答錯了</Button>
          </Stack>
        </Box>
      )}
    </Box>
  );
};

export default PracticeCard;
