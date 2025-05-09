// components/ImportPreviewDialog.jsx

import { Dialog, DialogTitle, DialogContent, DialogActions, Box, Typography, Button, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TableSortLabel, Paper, TextField, IconButton, Snackbar, Alert } from '@mui/material';
import { useEffect, useState } from 'react';
import DeleteIcon from '@mui/icons-material/Delete';

const ImportPreviewDialog = ({ open, onClose, previewData, errorList, onConfirm }) => {
  const [localData, setLocalData] = useState([]);
  const [order, setOrder] = useState('asc');
  const [orderBy, setOrderBy] = useState('question');
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const [rowToDelete, setRowToDelete] = useState(null);
  const [snackbarOpen, setSnackbarOpen] = useState(false);

  useEffect(() => {
    setLocalData(previewData);
  }, [previewData]);

  const handleSort = (property) => {
    const isAsc = orderBy === property && order === 'asc';
    setOrder(isAsc ? 'desc' : 'asc');
    setOrderBy(property);
  };

  const sortedData = [...localData].sort((a, b) => {
    if (orderBy && a[orderBy] && b[orderBy]) {
      return (order === 'asc' ? a[orderBy].localeCompare(b[orderBy]) : b[orderBy].localeCompare(a[orderBy]));
    }
    return 0;
  });

  const handleEditCell = (index, field, value) => {
    const updated = [...localData];
    updated[index][field] = value;
    setLocalData(updated);
  };

  const handleDeleteRow = (index) => {
    const updated = [...localData];
    updated.splice(index, 1);
    setLocalData(updated);
    setSnackbarOpen(true);
  };

  return (
    <>
      <Dialog open={open} onClose={onClose} fullWidth maxWidth="md">
        <DialogTitle>預覽匯入資料</DialogTitle>
        <DialogContent dividers>
          {errorList.length > 0 && (
            <Box mb={2}>
              <Typography color="error" fontWeight="bold">⚠️ 發現錯誤：</Typography>
              {errorList.map((err, idx) => (
                <Typography key={idx} color="error">{err}</Typography>
              ))}
            </Box>
          )}
          <TableContainer component={Paper} sx={{ maxHeight: 400 }}>
            <Table stickyHeader>
              <TableHead>
                <TableRow>
                  <TableCell sortDirection={orderBy === 'question' ? order : false}>
                    <TableSortLabel
                      active={orderBy === 'question'}
                      direction={orderBy === 'question' ? order : 'asc'}
                      onClick={() => handleSort('question')}
                    >
                      題目
                    </TableSortLabel>
                  </TableCell>
                  <TableCell sortDirection={orderBy === 'answer' ? order : false}>
                    <TableSortLabel
                      active={orderBy === 'answer'}
                      direction={orderBy === 'answer' ? order : 'asc'}
                      onClick={() => handleSort('answer')}
                    >
                      答案
                    </TableSortLabel>
                  </TableCell>
                  <TableCell sortDirection={orderBy === 'category' ? order : false}>
                    <TableSortLabel
                      active={orderBy === 'category'}
                      direction={orderBy === 'category' ? order : 'asc'}
                      onClick={() => handleSort('category')}
                    >
                      分類
                    </TableSortLabel>
                  </TableCell>
                  <TableCell>操作</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {sortedData.map((card, idx) => (
                  <TableRow key={idx}>
                    <TableCell>
                      <TextField
                        value={card.question}
                        variant="standard"
                        onChange={(e) => handleEditCell(idx, 'question', e.target.value)}
                        fullWidth
                      />
                    </TableCell>
                    <TableCell>
                      <TextField
                        value={card.answer}
                        variant="standard"
                        onChange={(e) => handleEditCell(idx, 'answer', e.target.value)}
                        fullWidth
                      />
                    </TableCell>
                    <TableCell>
                      <TextField
                        value={card.category}
                        variant="standard"
                        onChange={(e) => handleEditCell(idx, 'category', e.target.value)}
                        fullWidth
                      />
                    </TableCell>
                    <TableCell>
                      <IconButton onClick={() => {
                        setRowToDelete(idx);
                        setConfirmDeleteOpen(true);
                      }} color="error">
                        <DeleteIcon />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose}>取消</Button>
          <Button
            variant="contained"
            onClick={() => {
              onConfirm(localData);
            }}
            disabled={localData.length === 0}
          >
            確定匯入
          </Button>
        </DialogActions>
      </Dialog>

      {/* 確認刪除對話框 */}
      <Dialog open={confirmDeleteOpen} onClose={() => setConfirmDeleteOpen(false)}>
        <DialogTitle>確定要刪除嗎？</DialogTitle>
        <DialogActions>
          <Button onClick={() => setConfirmDeleteOpen(false)}>取消</Button>
          <Button
            variant="contained"
            color="error"
            onClick={() => {
              handleDeleteRow(rowToDelete);
              setConfirmDeleteOpen(false);
            }}
          >
            確定刪除
          </Button>
        </DialogActions>
      </Dialog>

      {/* 刪除成功提示 */}
      <Snackbar open={snackbarOpen} autoHideDuration={2000} onClose={() => setSnackbarOpen(false)}>
        <Alert onClose={() => setSnackbarOpen(false)} severity="success" sx={{ width: '100%' }}>
          刪除成功！
        </Alert>
      </Snackbar>
    </>
  );
};

export default ImportPreviewDialog;
