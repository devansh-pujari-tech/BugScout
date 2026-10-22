'use client';

import React, { useState } from 'react';
import { ChatMessageData } from '@/types/analysis';
import { AIMessage } from './AIMessage';
import { Send, Sparkles, ChevronUp, ChevronDown, AlertCircle } from 'lucide-react';
import { Button } from '../common/Button';

interface AIChatProps {
  analysisId: string;
  initialMessages: ChatMessageData[];
}

const SUGGESTED_QUESTIONS = [
  "Why is this file affected?",
  "What should I change first?",
  "What tests should I write?",
  "Could there be another root cause?",
  "What is the safest implementation?"
];

export const AIChat: React.FC<AIChatProps> = ({ analysisId, initialMessages }) => {
  const [messages, setMessages] = useState<ChatMessageData[]>(initialMessages || []);
  const [input, setInput] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);
  const [aiWarning, setAiWarning] = useState<string | null>(null);

  const sendMessage = async (textToSend?: string) => {
    const query = textToSend || input.trim();
    if (!query || isSending) return;

    setInput('');
    setIsSending(true);
    setChatError(null);

    // Optimistic user message
    const tempUserMsg: ChatMessageData = {
      id: `temp-${Date.now()}`,
      role: 'user',
      content: query,
      createdAt: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, tempUserMsg]);

    try {
      const res = await fetch(`/api/analysis/${analysisId}/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: query }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Could not send your question.');
      }
      if (!data.message || !data.userMessage) {
        throw new Error('The chat service returned an incomplete response.');
      }
      setMessages((prev) => [
        ...prev.map(message => message.id === tempUserMsg.id ? data.userMessage : message),
        data.message,
      ]);
      setAiWarning(data.aiMode === 'fallback'
        ? data.warning || 'Live AI is unavailable. This reply uses limited saved analysis context.'
        : null);
    } catch (error) {
      setMessages((prev) => prev.filter(message => message.id !== tempUserMsg.id));
      setInput(query);
      setChatError(error instanceof Error ? error.message : 'Could not send your question.');
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="bg-card border border-border rounded-2xl shadow-card overflow-hidden my-6">
      {/* Header */}
      <div className="p-4 bg-background-secondary border-b border-border flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-accent-lime text-background flex items-center justify-center font-bold">
            <Sparkles className="w-3.5 h-3.5 fill-background" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-text-primary tracking-tight">Ask BugScout</h3>
            <p className="text-[10px] font-mono text-text-muted">AI Engineering Follow-Up Assistant</p>
          </div>
        </div>

        <button
          onClick={() => setIsMinimized(!isMinimized)}
          className="text-text-muted hover:text-text-primary p-1 rounded hover:bg-card transition-colors"
        >
          {isMinimized ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>
      </div>

      {!isMinimized && (
        <div className="p-4 space-y-4">
          {/* Chat Messages Log */}
          <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
            {messages.map((msg) => (
              <AIMessage key={msg.id} message={msg} />
            ))}
            {isSending && (
              <div className="text-xs font-mono text-accent-lime animate-pulse flex items-center gap-2">
                <Sparkles className="w-3.5 h-3.5 animate-spin" />
                <span>BugScout AI is thinking...</span>
              </div>
            )}
          </div>
          {aiWarning && (
            <p role="status" className="text-xs text-status-warning font-mono">
              Limited fallback reply: {aiWarning}
            </p>
          )}
          {chatError && (
            <p role="alert" className="flex items-center gap-2 text-xs text-status-bug font-mono">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              {chatError}
            </p>
          )}

          {/* Suggested Question Chips */}
          <div className="pt-2 border-t border-border/60">
            <p className="text-[10px] font-mono text-text-muted uppercase mb-2">Suggested Follow-Ups:</p>
            <div className="flex flex-wrap gap-1.5">
              {SUGGESTED_QUESTIONS.map((q) => (
                <button
                  key={q}
                  onClick={() => sendMessage(q)}
                  className="px-2.5 py-1 rounded-lg bg-background-secondary hover:bg-card-hover border border-border text-text-secondary hover:text-accent-lime text-[11px] font-mono transition-colors"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>

          {/* Input Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage();
            }}
            className="flex items-center gap-2 pt-2"
          >
            <input
              type="text"
              placeholder="Ask anything about this issue..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              className="flex-1 bg-background-secondary border border-border rounded-xl px-4 py-2.5 text-xs text-text-primary font-mono focus:outline-none focus:border-accent-lime focus:ring-1 focus:ring-accent-lime/40 placeholder:text-text-muted"
            />
            <Button
              type="submit"
              variant="primary"
              size="sm"
              isLoading={isSending}
              rightIcon={<Send className="w-3.5 h-3.5" />}
            >
              Ask
            </Button>
          </form>
        </div>
      )}
    </div>
  );
};
