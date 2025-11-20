import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../contexts/AuthContext';
import apiService from '../api/apiService';
import SessionSidebar from '../components/SessionSidebar';
import ChatMessages from '../components/ChatMessages';
import ChatInput from '../components/ChatInput';
import UserProfile from '../components/UserProfile';
import { MessageSquare, Menu, X } from 'lucide-react';

const Chat = () => {
  const { user } = useAuth();
  const [sessions, setSessions] = useState([]);
  const [currentSession, setCurrentSession] = useState(null);
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const wsRef = useRef(null);
  const [isConnected, setIsConnected] = useState(false);

  // Fetch sessions on mount
  useEffect(() => {
    fetchSessions();
  }, []);

  // Setup WebSocket when session changes
  useEffect(() => {
    if (currentSession) {
      connectWebSocket(currentSession.thread_id);
    }
    return () => {
      disconnectWebSocket();
    };
  }, [currentSession]);

  const fetchSessions = async () => {
    try {
      const response = await apiService.getSessions();
      setSessions(response.sessions || []);
    } catch (error) {
      console.error('Error fetching sessions:', error);
    }
  };

  const connectWebSocket = (threadId) => {
    disconnectWebSocket();

    const wsUrl = apiService.getWebSocketUrl(threadId);
    const ws = new WebSocket(wsUrl);

    ws.onopen = () => {
      console.log('WebSocket connected');
      setIsConnected(true);
    };

    ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      
      if (data.type === 'connection') {
        console.log('Connection acknowledged:', data.content);
      } else if (data.type === 'message') {
        // Streaming message chunk
        setMessages((prev) => {
          const lastMessage = prev[prev.length - 1];
          if (lastMessage && lastMessage.sender === 'bot' && lastMessage.isStreaming) {
            // Append to existing streaming message
            return [
              ...prev.slice(0, -1),
              { ...lastMessage, text: lastMessage.text + data.content }
            ];
          } else {
            // Start new streaming message
            return [
              ...prev,
              { sender: 'bot', text: data.content, timestamp: new Date(), isStreaming: true }
            ];
          }
        });
      } else if (data.type === 'message_end') {
        // Mark streaming as complete
        setMessages((prev) => {
          const lastMessage = prev[prev.length - 1];
          if (lastMessage && lastMessage.isStreaming) {
            return [
              ...prev.slice(0, -1),
              { ...lastMessage, isStreaming: false }
            ];
          }
          return prev;
        });
        setLoading(false);
      } else if (data.type === 'error') {
        console.error('WebSocket error:', data.content);
        setMessages((prev) => [
          ...prev,
          { sender: 'bot', text: `Error: ${data.content}`, timestamp: new Date(), isError: true }
        ]);
        setLoading(false);
      }
    };

    ws.onerror = (error) => {
      console.error('WebSocket error:', error);
      setIsConnected(false);
    };

    ws.onclose = () => {
      console.log('WebSocket disconnected');
      setIsConnected(false);
    };

    wsRef.current = ws;
  };

  const disconnectWebSocket = () => {
    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
      setIsConnected(false);
    }
  };

  const handleSendMessage = async (message) => {
    if (!message.trim()) return;

    // Add user message to UI
    const userMessage = { sender: 'user', text: message, timestamp: new Date() };
    setMessages((prev) => [...prev, userMessage]);
    setLoading(true);

    try {
      if (currentSession && wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
        // Send via WebSocket
        wsRef.current.send(JSON.stringify({ message }));
      } else {
        // Fallback to HTTP API
        const response = await apiService.sendMessage(
          message,
          currentSession?.thread_id
        );
        
        // Update session if new one was created
        if (!currentSession || response.thread_id !== currentSession.thread_id) {
          const newSession = {
            thread_id: response.thread_id,
            created_at: new Date().toISOString(),
            employee_id: user?.employee_id
          };
          setCurrentSession(newSession);
          setSessions((prev) => [newSession, ...prev]);
        }

        // Add bot response
        const botMessage = {
          sender: 'bot',
          text: response.message,
          timestamp: new Date(response.timestamp),
          policy_source: response.policy_source,
          tools_used: response.tools_used
        };
        setMessages((prev) => [...prev, botMessage]);
        setLoading(false);
      }
    } catch (error) {
      console.error('Error sending message:', error);
      const errorMessage = {
        sender: 'bot',
        text: 'Sorry, I encountered an error. Please try again.',
        timestamp: new Date(),
        isError: true
      };
      setMessages((prev) => [...prev, errorMessage]);
      setLoading(false);
    }
  };

  const handleNewSession = () => {
    setCurrentSession(null);
    setMessages([]);
    disconnectWebSocket();
  };

  const handleSelectSession = (session) => {
    setCurrentSession(session);
    setMessages([]); // Clear messages (in a real app, you'd fetch message history)
  };

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar */}
      <div
        className={`${
          sidebarOpen ? 'w-80' : 'w-0'
        } transition-all duration-300 overflow-hidden border-r border-gray-200 bg-white`}
      >
        <SessionSidebar
          sessions={sessions}
          currentSession={currentSession}
          onSelectSession={handleSelectSession}
          onNewSession={handleNewSession}
        />
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <div className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              data-testid="toggle-sidebar-button"
            >
              {sidebarOpen ? <X className="w-5 h-5 text-gray-600" /> : <Menu className="w-5 h-5 text-gray-600" />}
            </button>
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-orange-500 rounded-lg flex items-center justify-center">
                <MessageSquare className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-semibold text-gray-900">PeopleRise HR Assistant</h1>
                {isConnected && (
                  <p className="text-xs text-green-600 flex items-center">
                    <span className="w-2 h-2 bg-green-500 rounded-full mr-1 animate-pulse"></span>
                    Connected
                  </p>
                )}
              </div>
            </div>
          </div>
          <UserProfile user={user} />
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-hidden">
          <ChatMessages messages={messages} loading={loading} />
        </div>

        {/* Input */}
        <div className="border-t border-gray-200 bg-white">
          <ChatInput onSendMessage={handleSendMessage} disabled={loading} />
        </div>
      </div>
    </div>
  );
};

export default Chat;
