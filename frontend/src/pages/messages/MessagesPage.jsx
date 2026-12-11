import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Search,
  Send,
  MessageCircle,
  Plus,
  Users,
  Check,
  Circle,
  ArrowLeft,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import { useSocket } from '../../hooks/useSocket';
import {
  getConversations,
  getMessages,
  sendMessage,
  getOrCreatePrivateConversation,
} from '../../api/messages';
import { getConnections } from '../../api/users';
import { Avatar } from '../../components/ui/Avatar';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { EmptyState } from '../../components/ui/EmptyState';
import { Spinner } from '../../components/ui/Spinner';
import { timeAgo } from '../../utils/helpers';

export function MessagesPage() {
  const { conversationId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { socket, onlineUsers } = useSocket();

  const [conversations, setConversations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [messages, setMessages] = useState([]);
  const [chatInput, setChatInput] = useState('');
  const [search, setSearch] = useState('');

  // Typing state
  const [isTyping, setIsTyping] = useState(false);
  const [typingUser, setTypingUser] = useState(null);

  // New message modal
  const [showNewModal, setShowNewModal] = useState(false);
  const [connections, setConnections] = useState([]);

  const messagesEndRef = useRef(null);

  const fetchConversations = async () => {
    try {
      const res = await getConversations();
      const list = res.data?.data ?? res.data?.conversations ?? res.data ?? [];
      setConversations(Array.isArray(list) ? list : []);
    } catch (err) {
      console.error('Failed to load conversations', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchConversations();
  }, []);

  // Fetch active conversation messages
  useEffect(() => {
    if (!conversationId) {
      setMessages([]);
      return;
    }

    const fetchActiveMessages = async () => {
      try {
        const res = await getMessages(conversationId);
        const data = res.data?.data ?? res.data?.messages ?? res.data ?? [];
        setMessages(Array.isArray(data) ? data : []);
      } catch (err) {
        toast.error('Failed to load messages');
      }
    };

    fetchActiveMessages();
  }, [conversationId]);

  // Socket room and event listeners
  useEffect(() => {
    if (!socket || !conversationId) return;

    socket.emit('join_conversation', conversationId);

    const handleNewMessage = (payload) => {
      const msg = payload?.message || payload;
      const msgConvId = msg?.conversation?._id || msg?.conversation || payload?.conversationId;
      if (msg && msgConvId === conversationId) {
        setMessages((prev) => (prev.some((m) => m._id === msg._id) ? prev : [...prev, msg]));
      }
      fetchConversations();
    };

    const handleTyping = ({ userId, name }) => {
      if (userId !== user?._id) {
        setTypingUser(name);
      }
    };

    const handleStopTyping = () => {
      setTypingUser(null);
    };

    socket.on('new_message', handleNewMessage);
    socket.on('user_typing', handleTyping);
    socket.on('user_stop_typing', handleStopTyping);

    return () => {
      socket.emit('leave_conversation', conversationId);
      socket.off('new_message', handleNewMessage);
      socket.off('user_typing', handleTyping);
      socket.off('user_stop_typing', handleStopTyping);
    };
  }, [socket, conversationId, user?._id]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, typingUser]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!chatInput.trim() || !conversationId) return;

    try {
      const text = chatInput.trim();
      setChatInput('');
      socket?.emit('stop_typing', { conversationId });

      const res = await sendMessage(conversationId, { content: text });
      const newMsg = res.data?.data ?? res.data?.message ?? res.data;
      if (newMsg?._id) {
        setMessages((prev) => (prev.some((m) => m._id === newMsg._id) ? prev : [...prev, newMsg]));
      }
      fetchConversations();
    } catch (err) {
      toast.error('Failed to send message');
    }
  };

  const handleInputChange = (e) => {
    setChatInput(e.target.value);
    if (!socket || !conversationId) return;

    if (!isTyping) {
      setIsTyping(true);
      socket.emit('typing', { conversationId });
      setTimeout(() => {
        setIsTyping(false);
        socket.emit('stop_typing', { conversationId });
      }, 2000);
    }
  };

  const openNewMessageModal = async () => {
    try {
      const res = await getConnections();
      const list = res.data?.connections || res.data || [];
      setConnections(list);
      setShowNewModal(true);
    } catch (err) {
      toast.error('Failed to load connections');
    }
  };

  const startChatWithUser = async (targetUserId) => {
    try {
      const res = await getOrCreatePrivateConversation(targetUserId);
      const conv = res.data?.data ?? res.data?.conversation ?? res.data;
      setShowNewModal(false);
      navigate(`/messages/${conv._id}`);
      fetchConversations();
    } catch (err) {
      toast.error('Failed to start chat. Ensure you are connected.');
    }
  };

  // Identify active conversation recipient
  const myId = user?._id || user?.id;
  const activeConv = conversations.find((c) => c._id === conversationId);
  const activeRecipient =
    activeConv?.type === 'group'
      ? { name: activeConv.group?.name || 'Study Group', isGroup: true }
      : activeConv?.participants?.find((p) => String(p._id || p) !== String(myId));

  const isRecipientOnline =
    activeRecipient?._id &&
    (onlineUsers instanceof Set
      ? onlineUsers.has(activeRecipient._id)
      : Array.isArray(onlineUsers) && onlineUsers.includes(activeRecipient._id));

  if (loading) {
    return <Spinner fullScreen label="Loading messages..." />;
  }

  return (
    <div className="h-[calc(100vh-140px)] rounded-2xl border border-border bg-surface flex overflow-hidden shadow-sm">
      {/* Left Column: Conversations List */}
      <div
        className={`w-full sm:w-80 border-r border-border flex flex-col bg-sidebar/50 ${
          conversationId ? 'hidden sm:flex' : 'flex'
        }`}
      >
        {/* Header */}
        <div className="p-4 border-b border-border flex items-center justify-between">
          <h2 className="text-base font-bold font-display text-text">Messages</h2>
          <Button variant="primary" size="sm" onClick={openNewMessageModal}>
            <Plus className="h-4 w-4" />
          </Button>
        </div>

        {/* Search */}
        <div className="p-3 border-b border-border">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-text-muted" />
            <input
              type="text"
              placeholder="Search chats..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-xl border border-border bg-input pl-9 pr-3 py-1.5 text-xs text-text placeholder-text-muted focus:border-primary focus:outline-none"
            />
          </div>
        </div>

        {/* List */}
        <div className="flex-1 overflow-y-auto divide-y divide-border/60">
          {conversations.length > 0 ? (
            conversations.map((conv) => {
              const other =
                conv.type === 'group'
                  ? { name: conv.group?.name || 'Group Chat', isGroup: true }
                  : conv.participants?.find((p) => String(p._id || p) !== String(myId));

              const isOnline =
                other?._id &&
                (onlineUsers instanceof Set
                  ? onlineUsers.has(other._id)
                  : Array.isArray(onlineUsers) && onlineUsers.includes(other._id));

              const isCurrent = conv._id === conversationId;

              return (
                <div
                  key={conv._id}
                  onClick={() => navigate(`/messages/${conv._id}`)}
                  className={`p-3 flex items-center gap-3 cursor-pointer transition-colors ${
                    isCurrent ? 'bg-primary-soft/50' : 'hover:bg-surface-2'
                  }`}
                >
                  <div className="relative">
                    <Avatar
                      src={other?.profilePicture}
                      name={other?.name}
                      size="md"
                    />
                    {isOnline && (
                      <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full bg-accent ring-2 ring-surface" />
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-center mb-0.5">
                      <p className="text-xs font-semibold text-text truncate">
                        {other?.name || 'Chat'}
                      </p>
                      {conv.lastMessageAt && (
                        <span className="text-[10px] text-text-muted shrink-0">
                          {timeAgo(conv.lastMessageAt)}
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-text-muted truncate">
                      {conv.lastMessage?.content || 'No messages yet'}
                    </p>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="p-6 text-center text-xs text-text-muted">
              No conversations. Click "+" to start chatting with a connected peer.
            </div>
          )}
        </div>
      </div>

      {/* Right Column: Chat Window */}
      <div
        className={`flex-1 flex flex-col bg-surface ${
          !conversationId ? 'hidden sm:flex' : 'flex'
        }`}
      >
        {conversationId && activeRecipient ? (
          <>
            {/* Chat Header */}
            <div className="p-4 border-b border-border bg-surface-2/30 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => navigate('/messages')}
                  className="sm:hidden text-text-muted hover:text-text cursor-pointer mr-1"
                >
                  <ArrowLeft className="h-5 w-5" />
                </button>

                <div className="relative">
                  <Avatar
                    src={activeRecipient.profilePicture}
                    name={activeRecipient.name}
                    size="md"
                  />
                  {isRecipientOnline && (
                    <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full bg-accent ring-2 ring-surface" />
                  )}
                </div>

                <div>
                  <h3 className="text-sm font-semibold text-text">
                    {activeRecipient.name}
                  </h3>
                  <p className="text-[11px] text-text-muted">
                    {typingUser
                      ? `${typingUser} is typing...`
                      : isRecipientOnline
                      ? 'Active now'
                      : 'Offline'}
                  </p>
                </div>
              </div>
            </div>

            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {messages.map((m, idx) => {
                const isMe =
                  String(m.sender?._id || m.sender) === String(myId);

                return (
                  <div
                    key={idx}
                    className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}
                  >
                    <div className="max-w-[70%] space-y-1">
                      <div
                        className={`p-3 rounded-2xl text-sm leading-relaxed ${
                          isMe
                            ? 'bg-primary text-on-primary rounded-br-xs'
                            : 'bg-surface-2 text-text rounded-bl-xs'
                        }`}
                      >
                        {m.content}
                      </div>
                      <p
                        className={`text-[10px] text-text-muted ${
                          isMe ? 'text-right' : 'text-left'
                        } px-1`}
                      >
                        {timeAgo(m.createdAt)}
                      </p>
                    </div>
                  </div>
                );
              })}

              {typingUser && (
                <div className="flex items-center gap-1.5 text-xs text-accent font-medium py-1">
                  <span className="h-2 w-2 rounded-full bg-accent animate-bounce" />
                  <span className="h-2 w-2 rounded-full bg-accent animate-bounce [animation-delay:0.2s]" />
                  <span className="h-2 w-2 rounded-full bg-accent animate-bounce [animation-delay:0.4s]" />
                  <span className="text-[11px] ml-1">{typingUser} is typing...</span>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Input Bar */}
            <form
              onSubmit={handleSend}
              className="p-3 border-t border-border bg-surface-2/20 flex gap-2"
            >
              <input
                type="text"
                placeholder="Type a message... (Press Enter to send)"
                value={chatInput}
                onChange={handleInputChange}
                className="flex-1 rounded-xl border border-border bg-input px-4 py-2.5 text-sm text-text placeholder-text-muted focus:border-primary focus:outline-none"
              />
              <Button type="submit" variant="primary" disabled={!chatInput.trim()}>
                <Send className="h-4 w-4" />
              </Button>
            </form>
          </>
        ) : (
          <div className="h-full flex items-center justify-center p-6">
            <EmptyState
              icon={MessageCircle}
              title="Select a Conversation"
              description="Choose a chat from the left or connect with study partners to begin direct messaging."
              action={{
                label: 'Find Study Partners',
                onClick: () => navigate('/partners'),
              }}
            />
          </div>
        )}
      </div>

      {/* New Chat Modal */}
      <Modal
        isOpen={showNewModal}
        onClose={() => setShowNewModal(false)}
        title="Start Private Chat"
      >
        <div className="space-y-3">
          <p className="text-xs text-text-muted">
            Select a connected classmate to start an instant private discussion:
          </p>

          <div className="max-h-64 overflow-y-auto divide-y divide-border">
            {connections.length > 0 ? (
              connections.map((conn) => {
                const partner = conn.targetUser || conn.requester || conn.recipient;
                if (!partner) return null;

                return (
                  <div
                    key={conn._id}
                    onClick={() => startChatWithUser(partner._id)}
                    className="p-3 flex items-center justify-between hover:bg-surface-2 rounded-xl cursor-pointer"
                  >
                    <div className="flex items-center gap-3">
                      <Avatar
                        src={partner.profilePicture}
                        name={partner.name}
                        size="md"
                      />
                      <div>
                        <p className="text-xs font-semibold text-text">
                          {partner.name}
                        </p>
                        <p className="text-[11px] text-text-muted">
                          {partner.course}
                        </p>
                      </div>
                    </div>
                    <Button variant="secondary" size="sm">
                      Chat
                    </Button>
                  </div>
                );
              })
            ) : (
              <p className="text-xs text-text-muted py-4 text-center">
                You have no connections yet. Send requests on the Study Partner Finder!
              </p>
            )}
          </div>
        </div>
      </Modal>
    </div>
  );
}

export default MessagesPage;
