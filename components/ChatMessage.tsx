
import React from 'react';
import { Message } from '../types';

interface ChatMessageProps {
  message: Message;
}

const ChatMessage: React.FC<ChatMessageProps> = ({ message }) => {
  const isUser = message.role === 'user';

  // Helper to ensure absolutely clean text display in the UI
  const cleanContent = (text: string) => {
    return text.replace(/[*#`_~]/g, '').trim();
  };

  return (
    <div className={`flex flex-col w-full mb-4 ${isUser ? 'items-end' : 'items-start'}`}>
      <div
        className={`max-w-[85%] px-4 py-3 rounded-2xl shadow-sm ${
          isUser
            ? 'bg-blue-600 text-white rounded-tr-none'
            : 'bg-white text-gray-800 rounded-tl-none border border-gray-100'
        }`}
      >
        <div className="text-sm whitespace-pre-wrap break-words leading-relaxed font-normal">
          {cleanContent(message.content)}
        </div>
        <div
          className={`text-[10px] mt-1 opacity-60 font-medium ${
            isUser ? 'text-right' : 'text-left'
          }`}
        >
          {new Date(message.timestamp).toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit',
          })}
        </div>
      </div>
      
      {!isUser && message.sources && message.sources.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1.5 max-w-[85%]">
          {message.sources.map((source, idx) => (
            <a
              key={idx}
              href={source.uri}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[10px] bg-white border border-gray-100 text-blue-600 px-2 py-0.5 rounded-full hover:bg-blue-50 transition-colors shadow-sm inline-block truncate max-w-[150px]"
              title={source.title}
            >
              {source.title}
            </a>
          ))}
        </div>
      )}
    </div>
  );
};

export default ChatMessage;
