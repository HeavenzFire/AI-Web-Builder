
export interface Message {
  id: string;
  role: 'user' | 'model' | 'system';
  content: string;
}

export interface GeminiResponse {
  code: string;
  explanation: string;
}
