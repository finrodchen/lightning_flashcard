import { createTheme } from '@mui/material/styles';

const theme = createTheme({
  palette: {
    mode: 'light',
    primary: { main: '#0c1424' },
    secondary: { main: '#f4b400' },
    background: { default: '#f5efdf', paper: '#ffffff' },
    text: { primary: '#0c1424' },
  },
  typography: {
    fontFamily: 'Segoe UI, sans-serif',
  },
});

export default theme;
