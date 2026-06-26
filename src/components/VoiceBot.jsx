import { useCallback, useEffect, useRef, useState } from 'react';
import { getGeminiResponse } from '../services/gemini';
import './VoiceBot.css';

const INTERVIEW_QUESTIONS = [
  'What is your superpower?',
  'Tell me about yourself.',
  'Why do you want this job?',
  'Describe a challenge you overcame.',
  'Where do you see yourself in five years?',
];

const SpeechRecognition =
  window.SpeechRecognition || window.webkitSpeechRecognition;

export default function VoiceBot() {
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [userAnswer, setUserAnswer] = useState('');
  const [aiResponse, setAiResponse] = useState('');
  const [error, setError] = useState('');
  const [questionIndex, setQuestionIndex] = useState(0);

  const recognitionRef = useRef(null);
  const question = INTERVIEW_QUESTIONS[questionIndex];

  const speak = useCallback((text) => {
    return new Promise((resolve) => {
      window.speechSynthesis.cancel();

      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.95;
      utterance.pitch = 1;
      utterance.volume = 1;

      utterance.onstart = () => setIsSpeaking(true);
      utterance.onend = () => {
        setIsSpeaking(false);
        resolve();
      };
      utterance.onerror = () => {
        setIsSpeaking(false);
        resolve();
      };

      window.speechSynthesis.speak(utterance);
    });
  }, []);

  const stopListening = useCallback(() => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      recognitionRef.current = null;
    }
    setIsListening(false);
  }, []);

  const processAnswer = useCallback(
    async (transcript) => {
      setIsLoading(true);
      setError('');

      try {
        const response = await getGeminiResponse(question, transcript);
        setAiResponse(response);
        await speak(response);
      } catch (err) {
        setError(err.message || 'Something went wrong. Please try again.');
      } finally {
        setIsLoading(false);
      }
    },
    [question, speak]
  );

  const startListening = useCallback(() => {
    if (!SpeechRecognition) {
      setError(
        'Speech Recognition is not supported. Please use Google Chrome or Microsoft Edge.'
      );
      return;
    }

    setError('');
    setUserAnswer('');
    setAiResponse('');

    const recognition = new SpeechRecognition();
    recognition.lang = 'en-US';
    recognition.continuous = false;
    recognition.interimResults = true;

    recognition.onstart = () => setIsListening(true);

    recognition.onresult = (event) => {
      const transcript = Array.from(event.results)
        .map((result) => result[0].transcript)
        .join('');

      setUserAnswer(transcript);

      if (event.results[event.results.length - 1].isFinal) {
        stopListening();
        processAnswer(transcript);
      }
    };

    recognition.onerror = (event) => {
      stopListening();
      if (event.error === 'no-speech') {
        setError('No speech detected. Please try again and speak clearly.');
      } else if (event.error === 'not-allowed') {
        setError('Microphone access denied. Please allow microphone permission.');
      } else {
        setError(`Speech recognition error: ${event.error}`);
      }
    };

    recognition.onend = () => {
      setIsListening(false);
      recognitionRef.current = null;
    };

    recognitionRef.current = recognition;
    recognition.start();
  }, [processAnswer, stopListening]);

  const handleNextQuestion = () => {
    setUserAnswer('');
    setAiResponse('');
    setError('');
    setQuestionIndex((prev) => (prev + 1) % INTERVIEW_QUESTIONS.length);
  };

  useEffect(() => {
    return () => {
      stopListening();
      window.speechSynthesis.cancel();
    };
  }, [stopListening]);

  return (
    <div className="voice-bot">
      <header className="voice-bot__header">
        <span className="voice-bot__icon">🎤</span>
        <h1>AI Voice Interview Bot</h1>
        <p className="voice-bot__subtitle">
          Practice interview answers with voice — powered by Gemini AI
        </p>
      </header>

      <div className="voice-bot__card">
        <button
          className={`voice-bot__btn ${isListening ? 'voice-bot__btn--active' : ''}`}
          onClick={isListening ? stopListening : startListening}
          disabled={isLoading || isSpeaking}
        >
          {isListening ? '⏹️ Stop Listening' : '🎙️ Start Listening'}
        </button>

        {(isListening || isLoading || isSpeaking) && (
          <div className="voice-bot__status">
            {isListening && <span className="pulse">🎙️ Listening...</span>}
            {isLoading && <span>🤖 Thinking...</span>}
            {isSpeaking && <span>🔊 Speaking...</span>}
          </div>
        )}

        {error && <div className="voice-bot__error">{error}</div>}

        <div className="voice-bot__section">
          <label>Question:</label>
          <p className="voice-bot__question">{question}</p>
        </div>

        <div className="voice-bot__section">
          <label>Your Answer:</label>
          <p className="voice-bot__answer">
            {userAnswer || 'Your spoken answer will appear here...'}
          </p>
        </div>

        <div className="voice-bot__section">
          <label>AI Feedback:</label>
          <p className="voice-bot__feedback">
            {aiResponse || 'AI feedback will appear here after you speak...'}
          </p>
        </div>

        {aiResponse && (
          <button className="voice-bot__btn voice-bot__btn--secondary" onClick={handleNextQuestion}>
            ➡️ Next Question
          </button>
        )}
      </div>

      <footer className="voice-bot__footer">
        Uses Web Speech API + Google Gemini + Browser Text-to-Speech
      </footer>
    </div>
  );
}
