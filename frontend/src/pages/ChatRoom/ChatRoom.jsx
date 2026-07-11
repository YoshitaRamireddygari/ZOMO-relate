import React, { useState, useRef, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth, useChat, useUser, useCommunities } from '../../context/AppContext';
import MainLayout from '../../layouts/MainLayout';
import ChatLayout from '../../layouts/ChatLayout';
import Avatar from '../../components/Avatar/Avatar';
import Badge from '../../components/Badge/Badge';
import { 
  FiArrowLeft, 
  FiSend, 
  FiSmile, 
  FiImage, 
  FiTrash2, 
  FiClock, 
  FiCheck,
  FiUser
} from 'react-icons/fi';
import './ChatRoom.css';

const ChatRoom = () => {
  const { id: connectionId } = useParams();
  const { currentUser } = useAuth();
  const { messages, sendMessage, deleteMessage, typingStatus } = useChat();
  const { connections, users } = useUser();
  const { communities } = useCommunities();
  const navigate = useNavigate();

  const [inputText, setInputText] = useState('');
  const [showEmojis, setShowEmojis] = useState(false);
  const [showImagePresets, setShowImagePresets] = useState(false);

  const messagesEndRef = useRef(null);

  // Find connection details
  const conn = connections.find(c => c.id === connectionId);
  const otherUsername = conn ? conn.usernames.find(u => u !== currentUser?.username) : null;
  const otherUser = users.find(u => u.username === otherUsername);
  const matchedComm = conn ? communities.find(c => c.id === conn.communityId) : null;

  // Filter messages in this thread
  const threadMessages = messages.filter(m => m.connectionId === connectionId);
  const isTyping = typingStatus[connectionId] || false;

  // Scroll to bottom whenever messages or typing state changes
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [threadMessages, isTyping]);

  if (!conn || !otherUser) {
    return (
      <MainLayout>
        <div className="chat-error-page">
          <h3>Conversation Not Found</h3>
          <button className="btn btn-primary" onClick={() => navigate('/chat')}>
            Back to Chats
          </button>
        </div>
      </MainLayout>
    );
  }

  const handleSend = (e) => {
    e.preventDefault();
    if (!inputText.trim()) return;
    sendMessage(connectionId, inputText);
    setInputText('');
    setShowEmojis(false);
  };

  const handleEmojiClick = (emoji) => {
    setInputText(prev => prev + emoji);
  };

  // Mock image attachments
  const MOCK_IMAGES = [
    { name: "Coffee", url: "https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=300&q=80" },
    { name: "Vinyl", url: "https://images.unsplash.com/photo-1539628390353-30b9988b706a?auto=format&fit=crop&w=300&q=80" },
    { name: "Sunset", url: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=300&q=80" },
    { name: "Game", url: "https://images.unsplash.com/photo-1538481199705-c710c4e965fc?auto=format&fit=crop&w=300&q=80" }
  ];

  const handleSendImage = (url) => {
    // Send standard text representing image, but we render it as an image in chat bubble!
    sendMessage(connectionId, `[IMAGE]:${url}`);
    setShowImagePresets(false);
  };

  const EMOJIS = ['❤️', '🔥', '😂', '🤫', '🤷', '👋', '🤔', '😍', '👀', '✨', '💯', '☕'];

  return (
    <MainLayout>
      <ChatLayout>
        <div className="chat-room-container">
          {/* Header */}
          <div className="chat-room-header">
            <button className="back-to-list-btn" onClick={() => navigate('/chat')} title="Back to chats">
              <FiArrowLeft />
            </button>

            <div className="chat-header-profile" onClick={() => navigate(`/user/${otherUser.username}`)}>
              <Avatar src={otherUser.profilePicture} name={otherUser.name} size="medium" showStatus={true} status="online" />
              <div className="chat-header-info">
                <h4>{otherUser.name}</h4>
                <div className="header-comm-badge-row">
                  <span>@{otherUser.username}</span>
                  {matchedComm && (
                    <Badge name={matchedComm.name} type={matchedComm.id} />
                  )}
                </div>
              </div>
            </div>

            <div className="chat-header-actions">
              <button className="btn btn-secondary btn-sm" onClick={() => navigate(`/user/${otherUser.username}`)}>
                <FiUser /> View Profile
              </button>
            </div>
          </div>

          {/* Messages Log */}
          <div className="chat-messages-log">
            {threadMessages.length === 0 ? (
              <div className="first-message-intro">
                <span>⚡ This connection was formed under the {matchedComm?.name} community.</span>
                <p>Start chatting with {otherUser.name}! Be honest and clear about your expectations.</p>
              </div>
            ) : (
              threadMessages.map(msg => {
                const isMe = msg.sender === currentUser.username;
                const isSystem = msg.sender === 'system';
                const isImg = msg.text.startsWith('[IMAGE]:');
                const imageUrl = isImg ? msg.text.replace('[IMAGE]:', '') : '';

                if (isSystem) {
                  return (
                    <div key={msg.id} className="system-msg-bubble">
                      <span>{msg.text}</span>
                    </div>
                  );
                }

                return (
                  <div key={msg.id} className={`msg-row ${isMe ? 'outgoing' : 'incoming'}`}>
                    {!isMe && (
                      <Avatar src={otherUser.profilePicture} name={otherUser.name} size="small" />
                    )}
                    
                    <div className="msg-bubble-container">
                      <div className="msg-bubble">
                        {isImg ? (
                          <img src={imageUrl} alt="Shared attachment" className="chat-bubble-shared-img" />
                        ) : (
                          <p>{msg.text}</p>
                        )}
                        
                        <div className="msg-bubble-meta">
                          <span>
                            {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                          {isMe && (
                            <span className="msg-seen-status">
                              {msg.seen ? (
                                <span style={{ display: 'inline-flex', alignItems: 'center' }}>
                                  <FiCheck style={{ strokeWidth: 3 }} />
                                  <FiCheck style={{ strokeWidth: 3, marginLeft: '-6px' }} />
                                </span>
                              ) : (
                                <FiClock />
                              )}
                            </span>
                          )}
                        </div>

                        {/* Unsend message feature on hover */}
                        <button 
                          className="msg-delete-btn" 
                          onClick={() => deleteMessage(msg.id)}
                          title="Delete message"
                        >
                          <FiTrash2 />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })
            )}

            {/* Typing Indicator */}
            {isTyping && (
              <div className="msg-row incoming">
                <Avatar src={otherUser.profilePicture} name={otherUser.name} size="small" />
                <div className="msg-bubble-container">
                  <div className="msg-bubble typing-bubble">
                    <div className="typing-loader-dots">
                      <span></span>
                      <span></span>
                      <span></span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Action Drawers */}
          {showEmojis && (
            <div className="emoji-drawer-panel glass anim-scale-up">
              {EMOJIS.map(emoji => (
                <button key={emoji} type="button" className="emoji-btn" onClick={() => handleEmojiClick(emoji)}>
                  {emoji}
                </button>
              ))}
            </div>
          )}

          {showImagePresets && (
            <div className="image-drawer-panel glass anim-scale-up">
              <h5>Simulate Sharing An Image</h5>
              <div className="image-presets-grid">
                {MOCK_IMAGES.map(img => (
                  <div key={img.name} className="img-preset-item" onClick={() => handleSendImage(img.url)}>
                    <img src={img.url} alt={img.name} />
                    <span>{img.name}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Chat Form Input */}
          <form onSubmit={handleSend} className="chat-input-form">
            <button 
              type="button" 
              className={`chat-form-icon-btn ${showEmojis ? 'active' : ''}`}
              onClick={() => {
                setShowEmojis(!showEmojis);
                setShowImagePresets(false);
              }}
              title="Add emoji"
            >
              <FiSmile />
            </button>
            <button 
              type="button" 
              className={`chat-form-icon-btn ${showImagePresets ? 'active' : ''}`}
              onClick={() => {
                setShowImagePresets(!showImagePresets);
                setShowEmojis(false);
              }}
              title="Attach image"
            >
              <FiImage />
            </button>

            <input 
              type="text" 
              className="chat-text-input"
              placeholder={`Send message in #${matchedComm?.name || 'chat'}...`}
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
            />

            <button type="submit" className="chat-send-btn" disabled={!inputText.trim()}>
              <FiSend />
            </button>
          </form>
        </div>
      </ChatLayout>
    </MainLayout>
  );
};

export default ChatRoom;
