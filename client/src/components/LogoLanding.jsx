import React from 'react';
import { Box, Typography, Button } from '@mui/material';

const LOGO_URL = '/pwa-icon-512x512.png';

const LogoLanding = ({ onStart }) => {
  return (
    <Box
      sx={{
        minHeight: '100vh',
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        textAlign: 'center',
        backgroundColor: '#f5efdf',
      }}
    >
      <img
        src={LOGO_URL}
        alt="Lightning Flashcards"
        style={{ height: 150, marginBottom: 20, display: 'block', marginLeft: 'auto', marginRight: 'auto' }}
      />
      <Typography variant="h2" fontWeight="bold" gutterBottom>
        閃電字卡
      </Typography>
      <Typography variant="h4" gutterBottom>
        快速記憶，閃電學習
      </Typography>
      <Typography variant="h6" gutterBottom>
        建立、複習、掌握知識
      </Typography>
      <Button
        variant="contained"
        color="primary"
        size="large"
        sx={{ mt: 4 }}
        onClick={onStart}
      >
        開始練習
      </Button>
    </Box>
  );
};

export default LogoLanding;
