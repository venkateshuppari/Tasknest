import { StrictMode, useState } from 'react';
import { createRoot } from 'react-dom/client';
import Auth from './Auth.jsx';
import Board from './Board.jsx';
import './style.css';

function App() {
  const [token, setToken] = useState(localStorage.getItem('token'));
  const save = (value) => {
    value ? localStorage.setItem('token', value) : localStorage.removeItem('token');
    setToken(value);
  };
  return token ? <Board onLogout={() => save(null)} /> : <Auth onLogin={save} />;
}
createRoot(document.getElementById('root')).render(<StrictMode><App /></StrictMode>);
