export type InputType = 'text' | 'email' | 'tel' | 'date' | 'number';

export interface FormStep {
  field: string;
  question: string;
  type: InputType;
  required: boolean;
  validation?: (value: string) => string | null;
}

export interface FormConfig {
  id: string;
  name: string;
  description: string;
  steps: FormStep[];
  initialData: Record<string, string>;
  completionMessage: string;
}

export interface Message {
  id: string;
  text: string;
  sender: 'user' | 'bot';
  inputType?: InputType;
  fieldName?: string;
}
