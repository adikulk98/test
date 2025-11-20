import React, { useEffect, useRef } from 'react';
import { User, Bot } from 'lucide-react';

const ChatMessages = ({ messages, loading }) => {
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const formatTime = (timestamp) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
  };

  if (messages.length === 0 && !loading) {
    return (
      <div className="h-full flex items-center justify-center p-8">
        <div className="text-center max-w-md">
          <div className="w-20 h-20 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Bot className="w-10 h-10 text-orange-500" />
          </div>
          <h2 className="text-2xl font-semibold text-gray-900 mb-2">Welcome to PeopleRise HR</h2>
          <p className="text-gray-600 mb-6">
            I'm your AI HR assistant. Ask me anything about company policies, benefits, visa status, or employee information.
          </p>
          <div className="grid gap-3 text-sm">
            <div className="bg-orange-50 border border-orange-200 rounded-lg p-3 text-left">
              <p className="text-gray-700">
                <span className="font-medium text-orange-700">Example:</span> "When does my H-1B status expire?"
              </p>
            </div>
            <div className="bg-orange-50 border border-orange-200 rounded-lg p-3 text-left">
              <p className="text-gray-700">
                <span className="font-medium text-orange-700">Example:</span> "What's the remote work policy?"
              </p>
            </div>
            <div className="bg-orange-50 border border-orange-200 rounded-lg p-3 text-left">
              <p className="text-gray-700">
                <span className="font-medium text-orange-700">Example:</span> "Tell me about maternity leave"
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full overflow-y-auto p-6 space-y-6" data-testid="chat-messages-container">
      {messages.map((message, index) => (
        <div
          key={index}
          className={`flex items-start space-x-3 ${
            message.sender === 'user' ? 'justify-end' : 'justify-start'
          }`}
          data-testid={`message-${message.sender}-${index}`}
        >
          {message.sender === 'bot' && (
            <div className="w-8 h-8 bg-orange-500 rounded-lg flex items-center justify-center flex-shrink-0">
              <Bot className="w-5 h-5 text-white" />
            </div>
          )}
          
          <div
            className={`max-w-2xl rounded-2xl px-4 py-3 ${
              message.sender === 'user'
                ? 'bg-orange-500 text-white'
                : message.isError
                ? 'bg-red-50 text-red-900 border border-red-200'
                : 'bg-white text-gray-900 border border-gray-200 shadow-sm'
            }`}
          >
            <p className="whitespace-pre-wrap break-words">{message.text}</p>
            
            {message.policy_source && (
              <div className="mt-2 pt-2 border-t border-gray-200">
                <p className="text-xs text-gray-500">
                  <span className="font-medium">Source:</span> {message.policy_source}
                </p>
              </div>
            )}
            
            {message.tools_used && message.tools_used.length > 0 && (
              <div className="mt-1">
                <p className="text-xs text-gray-500">
                  <span className="font-medium">Tools:</span> {message.tools_used.join(', ')}
                </p>
              </div>
            )}
            
            <p className={`text-xs mt-1 ${
              message.sender === 'user' ? 'text-orange-100' : 'text-gray-400'
            }`}>
              {formatTime(message.timestamp)}
            </p>
          </div>

          {message.sender === 'user' && (
            <div className="w-8 h-8 bg-gray-600 rounded-lg flex items-center justify-center flex-shrink-0">
              <User className="w-5 h-5 text-white" />
            </div>
          )}
        </div>
      ))}
      
      {loading && (
        <div className="flex items-start space-x-3">
          <div className="w-8 h-8 bg-orange-500 rounded-lg flex items-center justify-center flex-shrink-0">
            <Bot className="w-5 h-5 text-white" />
          </div>
          <div className="bg-white border border-gray-200 rounded-2xl px-4 py-3">
            <div className="flex space-x-2">
              <div className="w-2 h-2 bg-orange-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
              <div className="w-2 h-2 bg-orange-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
              <div className="w-2 h-2 bg-orange-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
            </div>
          </div>
        </div>
      )}
      
      <div ref={messagesEndRef} />
    </div>
  );
};

export default ChatMessages;
