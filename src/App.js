import React from 'react';
import VoiceBot from './components/VoiceBot';
import './App.css';

function App() {
  return React.createElement(
    'div',
    { className: 'App' },
    React.createElement(VoiceBot)
  );
}

export default App;
