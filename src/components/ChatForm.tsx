import { useState, useEffect, useRef, useCallback } from 'react';
import type { FormConfig } from '../types/form';
import type{ Message, InputType } from '../types/form';

interface ChatFormProps {
  formConfig: FormConfig;
  onComplete?: (data: Record<string, string>) => void;
}

export const ChatForm = ({ formConfig, onComplete }: ChatFormProps) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [currentStep, setCurrentStep] = useState(0);
  const [formData, setFormData] = useState<Record<string, string>>(formConfig.initialData);
  const [error, setError] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const initialized = useRef(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const addMessage = useCallback((text: string, sender: 'user' | 'bot', inputType?: InputType, fieldName?: string) => {
    const newMessage: Message = {
      id: crypto.randomUUID(),
      text,
      sender,
      inputType,
      fieldName
    };
    setMessages(prev => [...prev, newMessage]);
  }, []);  

  const askQuestion = useCallback((stepIndex: number) => {
    if (stepIndex >= formConfig.steps.length) {
      addMessage(formConfig.completionMessage, 'bot');
      onComplete?.(formData);
      return;
    }

    const step = formConfig.steps[stepIndex];
    addMessage(step.question, 'bot', step.type, step.field);
  }, [addMessage, formConfig, onComplete, formData]);

  // Initialize chat
  useEffect(() => {
    if (!initialized.current) {
      initialized.current = true;
      addMessage("Halo! Mari kita mulai mengisi formulir.", 'bot');
      setTimeout(() => askQuestion(0), 500);
    }
  }, [addMessage, askQuestion]);

  // Auto-scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Focus input when step changes
  useEffect(() => {
    if (currentStep < formConfig.steps.length) {
      inputRef.current?.focus();
    }
  }, [currentStep, formConfig.steps.length]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim()) return;

    const currentField = formConfig.steps[currentStep].field;
    const currentStepConfig = formConfig.steps[currentStep];
    
    // Validate input
    if (currentStepConfig.validation) {
      const validationError = currentStepConfig.validation(inputValue);
      if (validationError) {
        setError(validationError);
        // Clear error after 3 seconds
        setTimeout(() => setError(null), 3000);
        return;
      }
    }
    
    // Clear any existing errors
    setError(null);

    // Save user's response
    const newFormData = {
      ...formData,
      [currentField]: inputValue
    };
    
    setFormData(newFormData);
    addMessage(inputValue, 'user');
    setInputValue('');

    // Move to next question
    const nextStep = currentStep + 1;
    setCurrentStep(nextStep);
    setTimeout(() => askQuestion(nextStep), 500);
  };

  const getPlaceholder = () => {
    if (currentStep >= formConfig.steps.length) return 'Ketik pesan Anda...';
    
    const field = formConfig.steps[currentStep].field;
    const fieldMap: Record<string, string> = {
      fullName: 'nama lengkap',
      email: 'alamat email',
      phone: 'nomor telepon',
      birthDate: 'tanggal lahir',
      address: 'alamat lengkap'
    };
    
    return `Ketik ${fieldMap[field] || field} Anda...`;
  };

  return (
    <div className="chat-form">
      <div className="messages-container" role="log" aria-live="polite" aria-label="Pesan formulir">
        {messages.map((message) => (
          <div key={message.id} className={`message ${message.sender}`} role="article">
            {message.text}
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      {currentStep < formConfig.steps.length && (
        <div className="input-wrapper">
          {error && (
            <div className="error-message" role="alert" aria-live="assertive">
              {error}
            </div>
          )}
          <form onSubmit={handleSubmit} className="input-container">
            <label htmlFor="form-input" className="visually-hidden">
              {formConfig.steps[currentStep]?.question || 'Input'}
            </label>
            <input
              id="form-input"
              ref={inputRef}
              type={formConfig.steps[currentStep]?.type || 'text'}
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder={getPlaceholder()}
              className="message-input"
              autoFocus
              aria-required={formConfig.steps[currentStep]?.required}
              aria-invalid={error ? 'true' : 'false'}
              aria-describedby={error ? 'input-error' : undefined}
            />
            <button type="submit" className="send-button" aria-label="Kirim jawaban">
              Kirim
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
