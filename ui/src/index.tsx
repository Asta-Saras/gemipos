import React from 'react';
import ReactDOM from 'react-dom/client';
import { Provider } from 'react-redux';
import { BrowserRouter } from 'react-router-dom';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import App from './App';
import { store } from './store/store';
import './workspace.css';

const theme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#146451',
      light: '#d9eee5',
      dark: '#0c4638',
    },
    secondary: {
      main: '#595090',
      light: '#eee9fa',
      dark: '#423971',
    },
    background: {
      default: '#f3f6f3',
      paper: '#ffffff',
    },
    text: { primary: '#152a25', secondary: '#536861' },
    divider: '#dfe8e2',
    info: { main: '#2e6673' },
    success: { main: '#287658' },
    warning: { main: '#98621c' },
  },
  typography: {
    fontFamily: '"DM Sans", system-ui, sans-serif',
    h4: { fontFamily: 'Manrope, system-ui, sans-serif', fontWeight: 800, letterSpacing: '-0.04em' },
    h5: { fontFamily: 'Manrope, system-ui, sans-serif', fontWeight: 800, letterSpacing: '-0.03em' },
    h6: { fontFamily: 'Manrope, system-ui, sans-serif', fontWeight: 800, fontSize: '1rem' },
    button: { fontWeight: 700, textTransform: 'none' },
  },
  shape: { borderRadius: 12 },
  components: {
    MuiCard: { styleOverrides: { root: { border: '1px solid #e2eae4', borderRadius: 18, boxShadow: '0 5px 18px #173c2b08' } } },
    MuiButton: { defaultProps: { disableElevation: true }, styleOverrides: { root: { borderRadius: 10 } } },
    MuiChip: { styleOverrides: { root: { fontWeight: 700 } } },
    MuiAlert: { styleOverrides: { root: { borderRadius: 13 } } },
    MuiDialog: { styleOverrides: { paper: { borderRadius: 20 } } },
  },
});

const root = ReactDOM.createRoot(
  document.getElementById('root') as HTMLElement
);

root.render(
  <React.StrictMode>
    <Provider store={store}>
      <BrowserRouter>
        <ThemeProvider theme={theme}>
          <CssBaseline />
          <App />
        </ThemeProvider>
      </BrowserRouter>
    </Provider>
  </React.StrictMode>
);
