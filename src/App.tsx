import { useState, useEffect, useRef } from 'react';
import { useRegisterSW } from 'virtual:pwa-register/react';
import { ChatForm } from './components/ChatForm';
import { PROFILE_FORM, FEEDBACK_FORM } from './config/form';
import type { FormConfig } from './types/form';
import './App.css';

interface ChatMessage {
  id: string;
  text: string;
  sender: 'user' | 'bot';
  formConfig?: FormConfig;
  formData?: Record<string, string>;
  isFormOptions?: boolean;
  timestamp: number;
}

export default function App() {
  const { offlineReady, needRefresh, updateServiceWorker } = useRegisterSW();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [activeForm, setActiveForm] = useState<FormConfig | null>(null);
  const [completedForms, setCompletedForms] = useState<Set<string>>(new Set());
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const initialized = useRef(false);
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>(() => {
    // Load chat history from localStorage
    const savedHistory = localStorage.getItem('chatHistory');
    if (savedHistory) {
      try {
        const parsed = JSON.parse(savedHistory);
        // Migrate old numeric IDs to string UUIDs
        return parsed.map((msg: ChatMessage) => ({
          ...msg,
          id: typeof msg.id === 'number' || !msg.id ? crypto.randomUUID() : msg.id
        }));
      } catch {
        return [];
      }
    }
    return [];
  });

  // Add this state at the top of your App component with other state declarations
  const [isDarkMode, setIsDarkMode] = useState(() => {
    // Check for saved theme preference or use system preference
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme) return savedTheme === 'dark';
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  const addMessage = (
    text: string,
    sender: 'user' | 'bot', 
    formConfig?: FormConfig, 
    formData?: Record<string, string>,
    isFormOptions?: boolean
  ) => {
    const newMessage: ChatMessage = {
      id: crypto.randomUUID(),
      text,
      sender,
      formConfig,
      formData,
      isFormOptions,
      timestamp: Date.now()
    };


    setMessages(prev => [...prev, newMessage]);
    setChatHistory(prev => {
      const updated = [...prev, newMessage];
      // Save to localStorage whenever history updates
      localStorage.setItem('chatHistory', JSON.stringify(updated));
      return updated;
    });
  };

  const handleFormSelect = (formConfig: FormConfig) => {
    addMessage(`Saya memilih: ${formConfig.name}`, 'user');
    setActiveForm(formConfig);
    
    // Auto-scroll to bottom after state update
    setTimeout(() => {
      window.scrollTo({
        top: document.documentElement.scrollHeight,
        behavior: 'smooth'
      });
    }, 100);
  };

  const handleFormComplete = (formData: Record<string, string>, formConfig: FormConfig) => {
    // Add form completion summary as a user message with form data
    addMessage(`Form ${formConfig.name} berhasil diselesaikan!`, 'user', undefined, formData);
    
    // Mark form as completed
    setCompletedForms(prev => new Set([...prev, formConfig.id]));
    
    setActiveForm(null);
    
    // Show completion message and form options
    setTimeout(() => {
      addMessage('Terima kasih! Apakah ada yang bisa saya bantu lagi?', 'bot');
      displayFormOptions();
    }, 500);
  };

  const displayFormOptions = () => {
    // Always add form options message
    addMessage('Silakan pilih formulir yang ingin Anda isi:', 'bot', undefined, undefined, true);
  };

  const toggleTheme = () => {
    setIsDarkMode(prev => !prev);
  };

  // Initialize chat
  useEffect(() => {
    if (!initialized.current) {
      initialized.current = true;
      
      // Load chat history if it exists
      if (chatHistory.length > 0) {
        setMessages(chatHistory);
      } else {
        // Initialize with welcome message only if no history
        addMessage('Halo! Saya asisten virtual yang akan membantu Anda mengisi formulir.', 'bot');
        displayFormOptions();
      }
    }
  }, []);

  // Auto-scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, activeForm]);

  // Add this effect to handle theme changes
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
      document.documentElement.setAttribute('data-theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      document.documentElement.setAttribute('data-theme', 'light');
    }
    localStorage.setItem('theme', isDarkMode ? 'dark' : 'light');
  }, [isDarkMode]);

  return (
    <div className="app">
      {/* Offline/Update indicators */}
      {offlineReady && (
        <div className="offline-indicator">
          Aplikasi siap digunakan dalam mode offline!
        </div>
      )}
      {needRefresh && (
        <div className="update-indicator">
          <span>Pembaruan tersedia, </span>
          <button 
            onClick={() => updateServiceWorker(true)}
            className="update-button"
          >
            klik di sini untuk memperbarui
          </button>
        </div>
      )}

      <div className="chat-container">
        <header className="chat-header">
          <div className="header-content" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <h1 style={{ margin: 0, flex: 1, textAlign: 'left' }}>Formulir Interaktif</h1>
            <button 
              onClick={toggleTheme} 
              className="theme-toggle"
              aria-label={isDarkMode ? 'Switch to light mode' : 'Switch to dark mode'}
              style={{ marginLeft: 'auto' }}
            >
              {isDarkMode ? '☀️' : '🌙'}
            </button>
          </div>
        </header>

        <div className="messages-container" role="log" aria-live="polite" aria-label="Riwayat percakapan">
          {messages.map((message) => (
            <div key={message.id} className={`message ${message.sender}`} role="article" aria-label={`Pesan dari ${message.sender === 'bot' ? 'asisten' : 'anda'}`}>
              <div className="message-content">
                {message.text}
                {message.formData && (
                  <div className="form-data-preview" role="region" aria-label="Data formulir">
                    <pre>{JSON.stringify(message.formData, null, 2)}</pre>
                  </div>
                )}
              </div>
              {message.isFormOptions && !activeForm && (
                <div className="form-options" role="group" aria-label="Pilihan formulir">
                  {!completedForms.has(PROFILE_FORM.id) && (
                    <button
                      className="form-option"
                      onClick={() => handleFormSelect(PROFILE_FORM)}
                      aria-label={`Pilih ${PROFILE_FORM.name}: ${PROFILE_FORM.description}`}
                    >
                      <strong>{PROFILE_FORM.name}</strong>
                      <small>{PROFILE_FORM.description}</small>
                    </button>
                  )}
                  {!completedForms.has(FEEDBACK_FORM.id) && (
                    <button
                      className="form-option"
                      onClick={() => handleFormSelect(FEEDBACK_FORM)}
                      aria-label={`Pilih ${FEEDBACK_FORM.name}: ${FEEDBACK_FORM.description}`}
                    >
                      <strong>{FEEDBACK_FORM.name}</strong>
                      <small>{FEEDBACK_FORM.description}</small>
                    </button>
                  )}
                </div>
              )}
            </div>
          ))}
          
          {activeForm && (
            <div className="active-form">
              <ChatForm 
                formConfig={activeForm} 
                onComplete={(data) => handleFormComplete(data, activeForm)}
                key={activeForm.id}
              />
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>
      </div>
    </div>
  );
}