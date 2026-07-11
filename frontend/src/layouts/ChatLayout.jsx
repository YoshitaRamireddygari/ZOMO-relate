import React from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { useChat, useAuth, useUser, useCommunities } from '../context/AppContext';
import Avatar from '../components/Avatar/Avatar';
import Badge from '../components/Badge/Badge';
import { FiChevronLeft, FiMessageSquare } from 'react-icons/fi';
import './ChatLayout.css';

const ChatLayout = ({ children }) => {
  const { connections, messages, typingStatus, activeChatId, setActiveChatId } = useChat();
  const { currentUser } = useAuth();
  const { users } = useUser();
  const { communities } = useCommunities();
  const navigate = useNavigate();
  const { id: routeChatId } = useParams();

  // Find other member details for each connection
  const activeChats = connections.map(conn => {
    const otherUsername = conn.usernames.find(u => u !== currentUser?.username);
    const otherUser = users.find(u => u.username === otherUsername) || {
      username: otherUsername,
      name: otherUsername,
      profilePicture: '',
      bio: ''
    };
    
    // Find last message in this connection
    const connMessages = messages.filter(m => m.connectionId === conn.id);
    const lastMsg = connMessages.length > 0 ? connMessages[connMessages.length - 1] : null;

    // Get community details
    const comm = communities.find(c => c.id === conn.communityId);

    return {
      connectionId: conn.id,
      otherUser,
      lastMessage: lastMsg,
      community: comm,
      isTyping: typingStatus[conn.id] || false
    };
  }).sort((a, b) => {
    // Sort by last message timestamp (newest first)
    const timeA = a.lastMessage ? new Date(a.lastMessage.timestamp).getTime() : 0;
    const timeB = b.lastMessage ? new Date(b.lastMessage.timestamp).getTime() : 0;
    return timeB - timeA;
  });

  const handleSelectChat = (chatId) => {
    setActiveChatId(chatId);
    navigate(`/chat/${chatId}`);
  };

  // Determine if we are viewing a specific chat room on mobile
  const isRoomOpen = !!routeChatId;

  return (
    <div className={`chat-layout-wrapper glass ${isRoomOpen ? 'room-open' : ''}`}>
      {/* Chats Sidebar List */}
      <div className="chat-sidebar-list">
        <div className="chat-sidebar-header">
          <h3>Messages</h3>
          <span className="chats-count-tag">{activeChats.length} active</span>
        </div>
        
        <div className="chat-list-scrollable">
          {activeChats.length === 0 ? (
            <div className="no-chats-placeholder">
              <FiMessageSquare className="placeholder-icon" />
              <p>No active chats yet.</p>
              <span>Accept requests to start a chat thread.</span>
            </div>
          ) : (
            activeChats.map(chat => {
              const isSelected = routeChatId === chat.connectionId;
              const hasUnseen = chat.lastMessage && !chat.lastMessage.seen && chat.lastMessage.sender !== currentUser?.username;

              return (
                <div 
                  key={chat.connectionId}
                  className={`chat-item-card ${isSelected ? 'selected' : ''} ${hasUnseen ? 'unseen' : ''}`}
                  onClick={() => handleSelectChat(chat.connectionId)}
                >
                  <Avatar 
                    src={chat.otherUser.profilePicture} 
                    name={chat.otherUser.name} 
                    size="medium"
                    showStatus={true}
                    status="online" // In demo, connected users are mock online
                    typing={chat.isTyping}
                  />
                  <div className="chat-item-details">
                    <div className="chat-item-meta">
                      <span className="chat-item-name">{chat.otherUser.name}</span>
                      {chat.lastMessage && (
                        <span className="chat-item-time">
                          {new Date(chat.lastMessage.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      )}
                    </div>
                    
                    <div className="chat-item-body">
                      {chat.isTyping ? (
                        <span className="chat-item-typing">typing...</span>
                      ) : (
                        <span className="chat-item-msg-text">
                          {chat.lastMessage ? chat.lastMessage.text : 'Joined the community. Start chatting!'}
                        </span>
                      )}
                      
                      {hasUnseen && <span className="unread-dot"></span>}
                    </div>

                    <div className="chat-item-footer">
                      {chat.community && (
                        <Badge name={chat.community.name} type={chat.community.id} />
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Active Chat Pane */}
      <div className="chat-main-pane">
        {children ? (
          children
        ) : (
          <div className="chat-empty-state anim-fade-in">
            <div className="empty-state-glow"></div>
            <div className="empty-state-card glass">
              <div className="empty-icon-circle">
                <FiMessageSquare />
              </div>
              <h4>Select a Conversation</h4>
              <p>Choose an active connection from the panel on the left to view your messages and chat history.</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ChatLayout;
