import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { CssBaseline, ThemeProvider } from '@mui/material';
import '@fontsource-variable/fraunces';
import '@fontsource-variable/plus-jakarta-sans';
import App from './App.jsx';
import './index.css';
import theme from '../theme.js';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <MotionConfig reducedMotion="user">
          <App />
        </MotionConfig>
      </ThemeProvider>
    </BrowserRouter>
  </StrictMode>
);
