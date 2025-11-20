import React from 'react';
import { Plus, MessageSquare } from 'lucide-react';

const SessionSidebar = ({ sessions, currentSession, onSelectSession, onNewSession }) => {
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (date.toDateString() === today.toDateString()) {
      return 'Today';
    } else if (date.toDateString() === yesterday.toDateString()) {
      return 'Yesterday';
    } else {
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    }
  };

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="p-4 border-b border-gray-200">
        <button
          onClick={onNewSession}
          className="w-full bg-orange-500 hover:bg-orange-600 text-white font-medium py-3 px-4 rounded-lg flex items-center justify-center space-x-2 transition-colors"
          data-testid="new-session-button"
        >
          <Plus className="w-5 h-5" />
          <span>New Chat</span>
        </button>
      </div>

      {/* Sessions List */}
      <div className="flex-1 overflow-y-auto">
        {sessions.length === 0 ? (
          <div className="p-6 text-center text-gray-500">
            <MessageSquare className="w-12 h-12 mx-auto mb-3 text-gray-300" />
            <p className="text-sm">No chat sessions yet</p>
            <p className="text-xs mt-1">Start a new chat to begin</p>
          </div>
        ) : (
          <div className="p-2 space-y-1">
            {sessions.map((session) => (
              <button
                key={session.thread_id}
                onClick={() => onSelectSession(session)}
                className={`w-full text-left p-3 rounded-lg transition-all ${
                  currentSession?.thread_id === session.thread_id
                    ? 'bg-orange-50 border border-orange-200'
                    : 'hover:bg-gray-50 border border-transparent'
                }`}
                data-testid={`session-${session.thread_id}`}
              >
                <div className="flex items-start space-x-3">
                  <div
                    className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${
                      currentSession?.thread_id === session.thread_id
                        ? 'bg-orange-500'
                        : 'bg-gray-200'
                    }`}
                  >
                    <MessageSquare
                      className={`w-4 h-4 ${
                        currentSession?.thread_id === session.thread_id
                          ? 'text-white'
                          : 'text-gray-600'
                      }`}
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p
                      className={`text-sm font-medium truncate ${
                        currentSession?.thread_id === session.thread_id
                          ? 'text-orange-900'
                          : 'text-gray-900'
                      }`}
                    >
                      Chat Session
                    </p>
                    <p className="text-xs text-gray-500 mt-0.5">
                      {formatDate(session.created_at)}
                    </p>
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default SessionSidebar;
