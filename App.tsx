
import React, { useState, useEffect, useCallback, useRef } from 'react';

import type { Message } from './types';
import { generateWebsiteCode } from './services/geminiService';
import Header from './components/Header';
import ChatPanel from './components/ChatPanel';
import PreviewPanel from './components/PreviewPanel';

const INITIAL_CODE = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Your New Website</title>
    <script src="https://cdn.tailwindcss.com"><\/script>
    <script>
      if (localStorage.getItem('theme') === 'dark' || (!('theme' in localStorage) && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
        document.documentElement.classList.add('dark')
      } else {
        document.documentElement.classList.remove('dark')
      }
    <\/script>
</head>
<body class="bg-gray-100 dark:bg-gray-900 text-gray-800 dark:text-gray-200 font-sans transition-colors duration-300">
    <div class="flex flex-col items-center justify-center min-h-screen p-8 text-center">
        <div class="max-w-2xl">
            <h1 class="text-4xl md:text-6xl font-bold text-gray-900 dark:text-white mb-4">Welcome to Your New Website!</h1>
            <p class="text-lg md:text-xl text-gray-600 dark:text-gray-300 mb-8">
                This is a blank canvas. Tell me what you'd like to build in the chat on the left.
            </p>
            <div class="space-y-4">
                <p class="text-md text-gray-500 dark:text-gray-400">For example, you could say:</p>
                <ul class="list-none space-y-2">
                    <li><code class="bg-gray-200 dark:bg-gray-700 rounded-md px-2 py-1 text-sm">"Create a landing page for a new SaaS product."</code></li>
                    <li><code class="bg-gray-200 dark:bg-gray-700 rounded-md px-2 py-1 text-sm">"Build a personal portfolio with a photo gallery."</code></li>
                    <li><code class="bg-gray-200 dark:bg-gray-700 rounded-md px-2 py-1 text-sm">"Make a simple blog layout with three sample posts."</code></li>
                </ul>
            </div>
        </div>
    </div>
</body>
</html>`;

const generateId = () => Math.random().toString(36).substring(2, 9);

export default function App() {
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [messages, setMessages] = useState<Message[]>([
    { id: '1', role: 'model', content: "Hello! I'm your AI web developer. What can we create today?" }
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const [generatedCode, setGeneratedCode] = useState<string>(INITIAL_CODE);

  const [dividerPosition, setDividerPosition] = useState(40);
  const isResizing = useRef(false);

  useEffect(() => {
    const storedTheme = localStorage.getItem('theme');
    const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    if (storedTheme === 'dark' || (!storedTheme && systemPrefersDark)) {
      setTheme('dark');
      document.documentElement.classList.add('dark');
    } else {
      setTheme('light');
      document.documentElement.classList.remove('dark');
    }
  }, []);

  const toggleTheme = () => {
    const newTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(newTheme);
    localStorage.setItem('theme', newTheme);
    document.documentElement.classList.toggle('dark', newTheme === 'dark');
  };

  const handleSendMessage = async (userInput: string) => {
    if (!userInput.trim() || isLoading) return;

    const userMessage: Message = { id: generateId(), role: 'user', content: userInput };
    setMessages(prev => [...prev, userMessage]);
    setIsLoading(true);

    try {
      const result = await generateWebsiteCode(userInput, generatedCode);
      setGeneratedCode(result.code);
      const modelMessage: Message = { id: generateId(), role: 'model', content: result.explanation };
      setMessages(prev => [...prev, modelMessage]);
    } catch (error) {
      const errorMessage: Message = {
        id: generateId(),
        role: 'system',
        content: error instanceof Error ? error.message : "An unknown error occurred."
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
    isResizing.current = true;
  };

  const handleMouseUp = useCallback(() => {
    isResizing.current = false;
  }, []);

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (!isResizing.current) return;
    const newPosition = (e.clientX / window.innerWidth) * 100;
    if (newPosition > 25 && newPosition < 75) {
      setDividerPosition(newPosition);
    }
  }, []);

  useEffect(() => {
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [handleMouseMove]);
  
  return (
    <div className="flex flex-col h-screen bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 overflow-hidden">
      <Header theme={theme} toggleTheme={toggleTheme} />
      <main className="flex-1 flex flex-col md:flex-row overflow-hidden">
        <div 
          className="w-full md:w-auto overflow-y-auto"
          style={{ width: `clamp(300px, ${dividerPosition}%, 60%)`}}
        >
          <ChatPanel 
            messages={messages} 
            onSendMessage={handleSendMessage} 
            isLoading={isLoading} 
          />
        </div>
        <div 
          onMouseDown={handleMouseDown}
          className="hidden md:flex items-center justify-center w-2 cursor-col-resize bg-slate-200 dark:bg-slate-800 hover:bg-sky-500 transition-colors duration-200"
        >
          <div className="w-1 h-8 bg-slate-400 dark:bg-slate-600 rounded-full"></div>
        </div>
        <div className="flex-1 flex flex-col bg-slate-100 dark:bg-slate-950 overflow-hidden">
          <PreviewPanel code={generatedCode} />
        </div>
      </main>
    </div>
  );
}
