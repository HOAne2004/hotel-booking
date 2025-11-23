import { createTheme } from '@mui/material/styles';

const theme = createTheme({
  palette: {
    primary: {
      main: '#1976d2', // Màu xanh dương
    },
    secondary: {
      main: '#f50057', // Màu hồng
    },
    background: {
      default: '#f4f6f8', // Nền sáng
    },
  },
  typography: {
    fontFamily: 'Roboto, Arial, sans-serif',
  },
});

export default theme;