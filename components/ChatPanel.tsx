
import React, { useState, useRef, useEffect } from 'react';
import type { Message } from '../types';
import { UserIcon, BotIcon, SendIcon, SystemIcon, SpinnerIcon } from './Icons';
import MarkdownRenderer from './MarkdownRenderer';

interface ChatPanelProps {
  messages: Message[];
  onSendMessage: (message: string) => void;
  isLoading: boolean;
}

const ChatMessage: React.FC<{ message: Message }> = ({ message }) => {
  const Icon = {
    user: UserIcon,
    model: BotIcon,
    system: SystemIcon,
  }[message.role];
  
  const bgColor = {
    user: 'bg-white dark:bg-slate-800',
    model: 'bg-slate-50 dark:bg-slate-800/50',
    system: 'bg-yellow-50 dark:bg-yellow-900/20 text-yellow-700 dark:text-yellow-300',
  }[message.role];

  return (
    <div className={`flex items-start gap-4 p-4 ${bgColor}`}>
      <div className="flex-shrink-0 h-8 w-8 rounded-full bg-slate-200 dark:bg-slate-700 flex items-center justify-center">
        <Icon className="h-5 w-5" />
      </div>
      <div className="flex-1 pt-1 overflow-hidden">
        <div className="prose prose-slate dark:prose-invert max-w-none prose-p:my-2 prose-headings:my-2">
            <MarkdownRenderer content={message.content} />
        </div>
      </div>
    </div>
  );
};

const ChatPanel: React.FC<ChatPanelProps> = ({ messages, onSendMessage, isLoading }) => {
  const [input, setInput] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(scrollToBottom, [messages, isLoading]);

  useEffect(() => {
    if (textareaRef.current) {
        textareaRef.current.style.height = 'auto';
        textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
    }
  }, [input]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSendMessage(input);
    setInput('');
  };

  return (
    <div className="flex flex-col h-full bg-white dark:bg-slate-900">
      <div className="flex-1 overflow-y-auto">
        <div className="divide-y divide-slate-200 dark:divide-slate-800">
          {messages.map(msg => <ChatMessage key={msg.id} message={msg} />)}
          {isLoading && (
            <div className="flex items-start gap-4 p-4 bg-slate-50 dark:bg-slate-800/50">
                <div className="flex-shrink-0 h-8 w-8 rounded-full bg-slate-200 dark:bg-slate-700 flex items-center justify-center">
                    <BotIcon className="h-5 w-5" />
                </div>
                <div className="flex items-center gap-2 pt-1.5">
                    <SpinnerIcon className="h-5 w-5 animate-spin" />
                    <span className="text-slate-500 dark:text-slate-400">AI is thinking...</span>
                </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>
      </div>
      <div className="p-4 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
        <form onSubmit={handleSubmit} className="flex items-end gap-2">
          <textarea
            ref={textareaRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSubmit(e);
                }
            }}
            placeholder="Describe the changes you want to make..."
            className="flex-1 p-2 border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 focus:ring-2 focus:ring-sky-500 focus:outline-none resize-none max-h-48"
            rows={1}
            disabled={isLoading}
          />
          <button
            type="submit"
            disabled={isLoading || !input.trim()}
            className="p-3 rounded-lg bg-sky-500 text-white disabled:bg-slate-400 dark:disabled:bg-slate-600 hover:bg-sky-600 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-sky-500 focus:ring-offset-white dark:focus:ring-offset-slate-900"
            aria-label="Send message"
          >
            <SendIcon className="h-5 w-5" />
          </button>
        </form>
      </div>
    </div>
  );
};

export default ChatPanel;
