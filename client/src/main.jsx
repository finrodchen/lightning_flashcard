import React from 'react';
import ReactDOM from 'react-dom/client';
import FlashCardApp from './FlashCardApp.jsx';
import './index.css'; // 預設的CSS (可有可無)

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <FlashCardApp />
  </React.StrictMode>,
);
