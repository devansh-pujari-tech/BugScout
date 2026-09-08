import React from 'react';
import { ChatMessageData } from '@/types/analysis';
import { Bot, User, Sparkles } from 'lucide-react';

export const AIMessage: React.FC<{ message: ChatMessageData }> = ({ message }) => {
  const isAssistant = message.role === 'assistant';

  return (
    <div className={`flex items-start gap-3 text-xs ${isAssistant ? '' : 'flex-row-reverse'}`}>
      <div
        className={`w-7 h-7 rounded-lg flex items-center justify-center font-mono font-bold flex-shrink-0 ${
          isAssistant
            ? 'bg-accent-lime text-background shadow-glow-lime'
            : 'bg-card text-text-primary border border-border'
        }`}
      >
        {isAssistant ? <Sparkles className="w-3.5 h-3.5 fill-background" /> : <User className="w-3.5 h-3.5" />}
      </div>

      <div
        className={`max-w-[85%] rounded-2xl p-4 font-mono leading-relaxed text-xs ${
          isAssistant
            ? 'bg-card border border-border text-text-primary shadow-card'
            : 'bg-accent-lime/15 border border-accent-lime/30 text-text-primary'
        }`}
      >
        <div className="whitespace-pre-wrap font-sans">{message.content}</div>
      </div>
    </div>
  );
};
