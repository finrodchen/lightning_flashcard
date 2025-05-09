// components/PracticeCompleteDialog.jsx
import { Dialog, DialogTitle, DialogContent, DialogActions, Button, Typography } from '@mui/material';

const PracticeCompleteDialog = ({ open, onClose, result, onNormalRetry, onWrongRetry }) => (
  <Dialog open={open} onClose={onClose}>
    <DialogTitle>🎉 練習完成！</DialogTitle>
    <DialogContent>
      <Typography>
        答對 {result?.correct} / {result?.total} 題
        （正確率 {(result?.correct / result?.total * 100).toFixed(1)}%）
      </Typography>
    </DialogContent>
    <DialogActions>
      <Button onClick={onNormalRetry}>再挑戰一般練習</Button>
      <Button onClick={onWrongRetry}>再挑戰錯題練習</Button>
    </DialogActions>
  </Dialog>
);

export default PracticeCompleteDialog;
