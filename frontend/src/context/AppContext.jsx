import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { COMMUNITIES } from '../utils/mockData';
import confetti from 'canvas-confetti';
import API from '../utils/api';
import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';

const AppContext = createContext(null);

export const AppProvider = ({ children }) => {
  // --- STATE ---
  const [currentUser, setCurrentUser] = useState(() => {
    const saved = localStorage.getItem('relate_current_user');
    return saved ? JSON.parse(saved) : null;
  });

  const [users, setUsers] = useState([]);
  const [connectionRequests, setConnectionRequests] = useState([]);
  const [connections, setConnections] = useState([]);
  const [messages, setMessages] = useState([]);
  const [blockedUsers, setBlockedUsers] = useState([]);
  const [reports, setReports] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [unreadNotificationsCount, setUnreadNotificationsCount] = useState(0);

  const [activeChatId, setActiveChatId] = useState(null);
  const [typingStatus, setTypingStatus] = useState({}); // { connectionId: boolean }
  const [toasts, setToasts] = useState([]); // Array of { id, message, type }

  // WebSocket references
  const stompClientRef = useRef(null);
  const subscriptionsRef = useRef({});

  // --- TOAST NOTIFICATIONS ---
  const showToast = (message, type = 'info') => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  };

  // --- FETCH INITIAL DATA ---
  const fetchInitialData = async (user) => {
    try {
      // 1. Fetch active connections
      const connRes = await API.get('/connections');
      setConnections(connRes.data.data || []);

      // 2. Fetch pending request invitations
      const reqRes = await API.get('/connections/requests');
      setConnectionRequests(reqRes.data.data || []);

      // 3. Fetch notifications history
      const notifRes = await API.get('/notifications');
      setNotifications(notifRes.data.data || []);

      // 4. Fetch unread notification count
      const unreadRes = await API.get('/notifications/unread-count');
      setUnreadNotificationsCount(unreadRes.data.data || 0);

      // 5. Fetch blocked users
      const blockRes = await API.get('/safety/blocked');
      const blockedUsernames = (blockRes.data.data || []).map(b => b.blockedUsername);
      setBlockedUsers(blockedUsernames);

      // 6. Fetch profiles in user's joined communities
      if (user.communities && user.communities.length > 0) {
        fetchCommunityMembers(user.communities);
      }
    } catch (err) {
      console.error("Error fetching initial session data:", err);
    }
  };

  // Fetch community profiles to populate browse cards
  const fetchCommunityMembers = async (communitiesList) => {
    try {
      const uniqueMembers = [];
      for (const commId of communitiesList) {
        const res = await API.get(`/community/${commId}/members?size=100`);
        const members = res.data.data.content || res.data.data || [];
        members.forEach(member => {
          if (!uniqueMembers.some(m => m.username === member.username)) {
            uniqueMembers.push(member);
          }
        });
      }
      setUsers(uniqueMembers);
    } catch (err) {
      console.error("Error loading community participants:", err);
    }
  };

  // --- WEBSOCKET CLIENT LIFECYCLE ---
  const connectWebSocket = (user) => {
    if (stompClientRef.current) {
      stompClientRef.current.deactivate();
    }

    const socket = new SockJS('http://localhost:8080/ws');
    const client = new Client({
      webSocketFactory: () => socket,
      debug: (str) => console.log(str),
      reconnectDelay: 5000,
      heartbeatIncoming: 4000,
      heartbeatOutgoing: 4000,
    });

    client.onConnect = () => {
      console.log('STOMP connected successfully!');
      
      // Subscribe to private notifications queue
      const privateQueue = `/topic/notifications/${user.username.toLowerCase().trim()}`;
      client.subscribe(privateQueue, (message) => {
        const notif = JSON.parse(message.body);
        setNotifications((prev) => [notif, ...prev]);
        setUnreadNotificationsCount((prev) => prev + 1);
        showToast(`${notif.title}: ${notif.message}`, "info");

        // Dynamically refresh requests/connections if notifications indicate state changes
        if (notif.type === 'CONNECTION_REQUEST' || notif.type === 'CONNECTION_ACCEPTED') {
          fetchInitialData(user);
        }
      });

      // Subscribe to active chat if one is selected
      if (activeChatId) {
        subscribeToChat(client, activeChatId, user.username);
      }
    };

    client.onStompError = (frame) => {
      console.error('Broker reported error: ' + frame.headers['message']);
      console.error('Additional details: ' + frame.body);
    };

    stompClientRef.current = client;
    client.activate();
  };

  const disconnectWebSocket = () => {
    if (stompClientRef.current) {
      stompClientRef.current.deactivate();
      stompClientRef.current = null;
    }
    subscriptionsRef.current = {};
  };

  const subscribeToChat = (client, chatId, currentUsername) => {
    if (subscriptionsRef.current.chat) {
      subscriptionsRef.current.chat.unsubscribe();
    }
    if (subscriptionsRef.current.typing) {
      subscriptionsRef.current.typing.unsubscribe();
    }

    // Subscribe to chat channel
    subscriptionsRef.current.chat = client.subscribe(`/topic/connection/${chatId}`, (message) => {
      const msg = JSON.parse(message.body);
      setMessages((prev) => {
        if (prev.some(m => m.id === msg.id)) return prev;
        return [...prev, msg];
      });

      // Mark incoming messages as read
      if (msg.sender !== currentUsername) {
        API.put(`/chat/seen/${chatId}`).catch(console.error);
      }
    });

    // Subscribe to typing channel
    subscriptionsRef.current.typing = client.subscribe(`/topic/connection/${chatId}/typing`, (message) => {
      const payload = JSON.parse(message.body);
      if (payload.username !== currentUsername) {
        setTypingStatus((prev) => ({ ...prev, [chatId]: payload.typing }));
      }
    });
  };

  // Trigger subscriptions and HTTP message history retrieval when active chat changes
  useEffect(() => {
    if (activeChatId && currentUser) {
      fetchChatHistory(activeChatId);
      if (stompClientRef.current && stompClientRef.current.connected) {
        subscribeToChat(stompClientRef.current, activeChatId, currentUser.username);
      }
    }
  }, [activeChatId]);

  const fetchChatHistory = async (connId) => {
    try {
      const res = await API.get(`/chat/history/${connId}`);
      const history = res.data.data || [];
      setMessages(prev => {
        const filtered = prev.filter(m => m.connectionId !== connId);
        return [...filtered, ...history];
      });

      // Update seen status
      await API.put(`/chat/seen/${connId}`);
    } catch (err) {
      console.error("Error loading chat logs:", err);
    }
  };

  // Restores local session variables on application load
  useEffect(() => {
    const token = localStorage.getItem('relate_token');
    const savedUser = localStorage.getItem('relate_current_user');
    if (token && savedUser) {
      const user = JSON.parse(savedUser);
      setCurrentUser(user);
      connectWebSocket(user);
      fetchInitialData(user);
    }
  }, []);

  // --- ACTIONS ---

  const login = async (username, password) => {
    try {
      const res = await API.post('/auth/login', { username, password });
      const token = res.data.data.token;
      const refreshToken = res.data.data.refreshToken;
      localStorage.setItem('relate_token', token);
      localStorage.setItem('relate_refresh_token', refreshToken);

      const profileRes = await API.get('/profile/me');
      const userProfile = profileRes.data.data;
      
      setCurrentUser(userProfile);
      localStorage.setItem('relate_current_user', JSON.stringify(userProfile));
      
      showToast("Welcome back!", "success");
      connectWebSocket(userProfile);
      fetchInitialData(userProfile);
      return true;
    } catch (err) {
      showToast(err.response?.data?.message || "Invalid username or password!", "error");
      return false;
    }
  };

  const register = async (username, name, email, password) => {
    try {
      const res = await API.post('/auth/register', { username, name, email, password });
      const token = res.data.data.token;
      const refreshToken = res.data.data.refreshToken;
      localStorage.setItem('relate_token', token);
      localStorage.setItem('relate_refresh_token', refreshToken);

      const profileRes = await API.get('/profile/me');
      const userProfile = profileRes.data.data;

      setCurrentUser(userProfile);
      localStorage.setItem('relate_current_user', JSON.stringify(userProfile));

      showToast("Registration successful! Complete your profile.", "success");
      connectWebSocket(userProfile);
      fetchInitialData(userProfile);
      return true;
    } catch (err) {
      showToast(err.response?.data?.message || "Registration failed. Try again!", "error");
      return false;
    }
  };

  const logout = () => {
    API.post('/auth/logout').catch(console.error);
    localStorage.removeItem('relate_token');
    localStorage.removeItem('relate_refresh_token');
    localStorage.removeItem('relate_current_user');
    setCurrentUser(null);
    setActiveChatId(null);
    setUsers([]);
    setConnections([]);
    setConnectionRequests([]);
    setNotifications([]);
    disconnectWebSocket();
    showToast("Logged out successfully", "info");
  };

  const updateProfile = async (updatedProfile) => {
    try {
      const res = await API.put('/profile', updatedProfile);
      const newProfile = res.data.data;
      setCurrentUser(newProfile);
      localStorage.setItem('relate_current_user', JSON.stringify(newProfile));
      showToast("Profile updated!", "success");

      // Refresh community participant pools
      if (newProfile.communities && newProfile.communities.length > 0) {
        fetchCommunityMembers(newProfile.communities);
      }
    } catch (err) {
      showToast(err.response?.data?.message || "Failed to update profile!", "error");
    }
  };

  const deleteAccount = async () => {
    try {
      await API.delete('/settings/account');
      logout();
      showToast("Account deleted successfully.", "info");
    } catch (err) {
      showToast(err.response?.data?.message || "Failed to delete account!", "error");
    }
  };

  const uploadProfileImage = async (file) => {
    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await API.post('/profile/image', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      const updatedProfile = res.data.data;
      setCurrentUser(updatedProfile);
      localStorage.setItem('relate_current_user', JSON.stringify(updatedProfile));
      showToast("Profile image uploaded successfully!", "success");
      return updatedProfile.profilePicture;
    } catch (err) {
      showToast(err.response?.data?.message || "Failed to upload profile image!", "error");
      throw err;
    }
  };

  const deleteProfileImage = async () => {
    try {
      const res = await API.delete('/profile/image');
      const updatedProfile = res.data.data;
      setCurrentUser(updatedProfile);
      localStorage.setItem('relate_current_user', JSON.stringify(updatedProfile));
      showToast("Profile image removed successfully!", "success");
      return updatedProfile.profilePicture;
    } catch (err) {
      showToast(err.response?.data?.message || "Failed to remove profile image!", "error");
      throw err;
    }
  };

  const joinCommunity = async (communityId) => {
    try {
      await API.post(`/communities/join?communityId=${communityId}`);
      
      // Reload profile properties
      const profileRes = await API.get('/profile/me');
      const userProfile = profileRes.data.data;
      setCurrentUser(userProfile);
      localStorage.setItem('relate_current_user', JSON.stringify(userProfile));

      showToast(`Joined the ${COMMUNITIES.find(c => c.id === communityId)?.name}`, "success");
      fetchCommunityMembers(userProfile.communities);
    } catch (err) {
      showToast(err.response?.data?.message || "Failed to join community!", "error");
    }
  };

  const leaveCommunity = async (communityId) => {
    try {
      await API.post(`/communities/leave?communityId=${communityId}`);

      // Reload profile properties
      const profileRes = await API.get('/profile/me');
      const userProfile = profileRes.data.data;
      setCurrentUser(userProfile);
      localStorage.setItem('relate_current_user', JSON.stringify(userProfile));

      showToast(`Left the ${COMMUNITIES.find(c => c.id === communityId)?.name}`, "info");
      fetchCommunityMembers(userProfile.communities);
    } catch (err) {
      showToast(err.response?.data?.message || "Failed to leave community!", "error");
    }
  };

  const getMembersOfCommunity = (communityId) => {
    if (!currentUser) return [];
    // Browse users who joined this community, excluding oneself and blocked users
    return users.filter(u => 
      u.username !== currentUser.username && 
      u.communities.includes(communityId) &&
      !blockedUsers.includes(u.username)
    );
  };

  const getRequestStatus = (username) => {
    if (!currentUser) return null;
    const req = connectionRequests.find(r => 
      (r.fromUsername === currentUser.username && r.toUsername === username) ||
      (r.fromUsername === username && r.toUsername === currentUser.username)
    );
    return req ? req : null;
  };

  const isConnected = (username) => {
    if (!currentUser) return false;
    return connections.some(c => c.usernames.includes(currentUser.username) && c.usernames.includes(username));
  };

  const sendConnectionRequest = async (toUsername, communityId) => {
    try {
      await API.post(`/connections/request?toUsername=${toUsername}&communityId=${communityId}`);
      
      // Reload pending requests
      const reqRes = await API.get('/connections/requests');
      setConnectionRequests(reqRes.data.data || []);
      
      showToast("Connection request sent!", "success");
    } catch (err) {
      showToast(err.response?.data?.message || "Failed to send connection request!", "error");
    }
  };

  const cancelConnectionRequest = async (requestId) => {
    try {
      await API.delete(`/connections/request/${requestId}`);
      setConnectionRequests(prev => prev.filter(r => r.id !== requestId));
      showToast("Request cancelled", "info");
    } catch (err) {
      showToast(err.response?.data?.message || "Failed to cancel request!", "error");
    }
  };

  const acceptConnectionRequest = async (requestId) => {
    try {
      const res = await API.put(`/connections/accept?requestId=${requestId}`);
      
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 }
      });

      // Reload requests & connections
      const reqRes = await API.get('/connections/requests');
      setConnectionRequests(reqRes.data.data || []);

      const connRes = await API.get('/connections');
      const updatedConns = connRes.data.data || [];
      setConnections(updatedConns);

      showToast("It's a Match! Chat is now open.", "success");
    } catch (err) {
      showToast(err.response?.data?.message || "Failed to accept request!", "error");
    }
  };

  const rejectConnectionRequest = async (requestId) => {
    try {
      await API.put(`/connections/reject?requestId=${requestId}`);
      setConnectionRequests(prev => prev.filter(r => r.id !== requestId));
      showToast("Request declined", "info");
    } catch (err) {
      showToast(err.response?.data?.message || "Failed to reject request!", "error");
    }
  };

  const sendMessage = (connectionId, text) => {
    if (!currentUser || !text.trim()) return;

    if (stompClientRef.current && stompClientRef.current.connected) {
      const payload = {
        connectionId,
        sender: currentUser.username,
        text,
        timestamp: new Date().toISOString()
      };
      
      stompClientRef.current.publish({
        destination: '/app/chat.send',
        body: JSON.stringify(payload)
      });
    } else {
      showToast("Connection issue: Message cannot be sent right now.", "error");
    }
  };

  const sendTypingStatus = (connectionId, isTyping) => {
    if (stompClientRef.current && stompClientRef.current.connected) {
      const payload = {
        connectionId,
        username: currentUser.username,
        typing: isTyping
      };
      stompClientRef.current.publish({
        destination: '/app/chat.typing',
        body: JSON.stringify(payload)
      });
    }
  };

  const deleteMessage = (messageId) => {
    setMessages(prev => prev.filter(m => m.id !== messageId));
    showToast("Message deleted locally", "info");
  };

  const blockUser = async (username) => {
    try {
      await API.post(`/safety/block?blockedUsername=${username}`);
      
      // Update block array & refresh connections
      setBlockedUsers(prev => [...prev, username]);
      fetchInitialData(currentUser);
      
      showToast(`${username} has been blocked.`, "info");
    } catch (err) {
      showToast(err.response?.data?.message || "Failed to block user!", "error");
    }
  };

  const unblockUser = async (username) => {
    try {
      await API.delete(`/safety/unblock?blockedUsername=${username}`);
      
      setBlockedUsers(prev => prev.filter(u => u !== username));
      showToast(`${username} has been unblocked.`, "success");
    } catch (err) {
      showToast(err.response?.data?.message || "Failed to unblock user!", "error");
    }
  };

  const reportUser = async (username, reason) => {
    try {
      await API.post(`/safety/report?reportedUser=${username}&reason=${reason}`);
      showToast("Report submitted. Safety is our priority.", "success");
    } catch (err) {
      showToast(err.response?.data?.message || "Failed to submit report!", "error");
    }
  };

  return (
    <AppContext.Provider value={{
      currentUser,
      users,
      communities: COMMUNITIES,
      connectionRequests,
      connections,
      messages,
      blockedUsers,
      reports,
      notifications,
      unreadNotificationsCount,
      activeChatId,
      typingStatus,
      toasts,
      setActiveChatId,
      showToast,
      login,
      register,
      logout,
      updateProfile,
      deleteAccount,
      uploadProfileImage,
      deleteProfileImage,
      joinCommunity,
      leaveCommunity,
      getMembersOfCommunity,
      getRequestStatus,
      isConnected,
      sendConnectionRequest,
      cancelConnectionRequest,
      acceptConnectionRequest,
      rejectConnectionRequest,
      sendMessage,
      sendTypingStatus,
      deleteMessage,
      blockUser,
      unblockUser,
      reportUser
    }}>
      {children}
    </AppContext.Provider>
  );
};

// --- CUSTOM HOOKS ---

export const useAuth = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error("useAuth must be used within an AppProvider");
  return {
    currentUser: context.currentUser,
    login: context.login,
    register: context.register,
    logout: context.logout,
    updateProfile: context.updateProfile,
    deleteAccount: context.deleteAccount,
    uploadProfileImage: context.uploadProfileImage,
    deleteProfileImage: context.deleteProfileImage
  };
};

export const useUser = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error("useUser must be used within an AppProvider");
  return {
    users: context.users,
    connectionRequests: context.connectionRequests,
    connections: context.connections,
    blockedUsers: context.blockedUsers,
    reports: context.reports,
    sendConnectionRequest: context.sendConnectionRequest,
    cancelConnectionRequest: context.cancelConnectionRequest,
    acceptConnectionRequest: context.acceptConnectionRequest,
    rejectConnectionRequest: context.rejectConnectionRequest,
    blockUser: context.blockUser,
    unblockUser: context.unblockUser,
    reportUser: context.reportUser,
    getRequestStatus: context.getRequestStatus,
    isConnected: context.isConnected
  };
};

export const useChat = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error("useChat must be used within an AppProvider");
  return {
    messages: context.messages,
    connections: context.connections,
    activeChatId: context.activeChatId,
    typingStatus: context.typingStatus,
    setActiveChatId: context.setActiveChatId,
    sendMessage: context.sendMessage,
    sendTypingStatus: context.sendTypingStatus,
    deleteMessage: context.deleteMessage
  };
};

export const useCommunities = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error("useCommunities must be used within an AppProvider");
  return {
    communities: context.communities,
    joinCommunity: context.joinCommunity,
    leaveCommunity: context.leaveCommunity,
    getMembersOfCommunity: context.getMembersOfCommunity
  };
};

export const useToast = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error("useToast must be used within an AppProvider");
  return {
    toasts: context.toasts,
    showToast: context.showToast
  };
};
