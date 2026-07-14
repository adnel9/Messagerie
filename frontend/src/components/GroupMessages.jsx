import { useEffect, useState, useRef, useCallback } from 'react';
import { useAuth } from '../contexts/AuthContext';
import io from 'socket.io-client';

const API_URL = import.meta.env.VITE_API_URL

const avatarColor = (name = '') => {
  if (!name || name.length === 0) return '#6B5E56';
  const colors = ['#C96B2C', '#8A4A1E', '#A0522D', '#B85C1A', '#7D3A15', '#D4752E', '#9B4C22'];
  return colors[name.charCodeAt(0) % colors.length];
};

const GroupMessages = ({ selectedGroup, groupName }) => {
  const { user, token } = useAuth();
  const [messages, setMessages] = useState([]);
  const [newMessageContent, setNewMessageContent] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);
  const bottomRef = useRef(null);
  const socketRef = useRef(null);

  const fetchMessages = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [msgRes, usersRes] = await Promise.all([
        fetch(`${API_URL}/api/messages/${selectedGroup}`, { headers: { 'x-access-token': token } }),
        fetch(`${API_URL}/api/users/`, { headers: { 'Content-Type': 'application/json', 'x-access-token': token } })
      ]);
      if (!msgRes.ok) throw new Error('Impossible de charger les messages');
      const msgData = await msgRes.json();
      const msgs = msgData.messages || [];
      let userMap = {};
      if (usersRes.ok) {
        const usersData = await usersRes.json();
        (usersData.data || []).forEach(u => { userMap[u.id] = u.name; });
      }
      setMessages(msgs.map(msg => ({ ...msg, userName: userMap[msg.userId] || 'Inconnu' })));
    } catch {
      setError('Impossible de charger les messages.');
    } finally {
      setLoading(false);
    }
  }, [selectedGroup, token]);

  useEffect(() => {
    fetchMessages();
    socketRef.current = io(API_URL);
    socketRef.current.on('new message', () => { fetchMessages(); });
    return () => { socketRef.current?.disconnect(); socketRef.current = null; };
  }, [selectedGroup, fetchMessages]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleNewMessage = async () => {
    const content = newMessageContent.trim();
    if (!content || content.length > 1000) return;
    setSending(true);
    try {
      const response = await fetch(`${API_URL}/api/messages/${selectedGroup}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-access-token': token },
        body: JSON.stringify({ content })
      });
      if (!response.ok) throw new Error();
      setNewMessageContent('');
      fetchMessages();
      socketRef.current?.emit('Message sent', { groupId: selectedGroup });
    } catch {
      setError('Impossible d\'envoyer le message.');
    } finally {
      setSending(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleNewMessage(); }
  };

  const formatTime = (dateStr) => {
    if (!dateStr) return '';
    return new Date(dateStr).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
  };

  const groupInitial = groupName?.[0]?.toUpperCase() || '#';

  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', height: '100%', minWidth: 0, background: 'var(--coal)' }}>
      {/* Header */}
      <div style={{ padding: '12px 20px', display: 'flex', alignItems: 'center', gap: 14, background: 'var(--coal-2)', borderBottom: '1px solid var(--coal-4)', flexShrink: 0 }}>
        <div style={{
          width: 36, height: 36, borderRadius: '50%', background: avatarColor(groupName || ''),
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          color: '#fff', fontSize: 14, fontWeight: 700, fontFamily: 'Fraunces, serif', flexShrink: 0
        }} aria-hidden="true">
          {groupInitial}
        </div>
        <div>
          <p style={{ fontFamily: 'Fraunces, serif', fontSize: 17, fontWeight: 400, color: 'var(--text-primary)', lineHeight: 1.2 }}>
            {groupName || 'Groupe'}
          </p>
          <p style={{ fontFamily: 'DM Mono, monospace', fontSize: 10, color: 'var(--text-muted)', letterSpacing: '0.05em', marginTop: 2 }}>
            groupe · chiffré
          </p>
        </div>
      </div>

      {/* Error banner */}
      {error && (
        <div style={{ padding: '8px 20px', background: '#2A1515', borderBottom: '1px solid var(--error)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0 }} role="alert">
          <span style={{ fontFamily: 'DM Mono, monospace', fontSize: 11, color: 'var(--error)' }}>{error}</span>
          <button onClick={() => setError('')} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--error)', marginLeft: 8, fontSize: 13, lineHeight: 1 }} aria-label="Fermer l'erreur">✕</button>
        </div>
      )}

      {/* Messages */}
      <div
        style={{ flex: 1, overflowY: 'auto', padding: '20px 28px', display: 'flex', flexDirection: 'column', gap: 6 }}
        aria-live="polite"
        aria-label="Messages du groupe"
      >
        {loading && (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 1, gap: 6 }}>
            {[0, 1, 2].map(i => (
              <div key={i} className="bounce-dot" style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--copper)', animationDelay: `${i * 0.16}s` }} />
            ))}
          </div>
        )}

        {!loading && messages.length === 0 && (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 1 }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ width: 1, height: 40, background: 'var(--coal-4)', margin: '0 auto 20px' }} />
              <p style={{ fontFamily: 'Fraunces, serif', fontSize: 16, color: 'var(--text-muted)', fontStyle: 'italic', fontWeight: 300 }}>Aucun message</p>
              <p style={{ fontFamily: 'DM Mono, monospace', fontSize: 10, color: 'var(--text-muted)', marginTop: 6, letterSpacing: '0.06em', textTransform: 'uppercase' }}>Soyez le premier à écrire</p>
            </div>
          </div>
        )}

        {!loading && messages.map((message, idx) => {
          const isMine = message.userId === user.id;
          const showAvatar = !isMine && (idx === 0 || messages[idx - 1]?.userId !== message.userId);
          const showName = !isMine && showAvatar;

          return (
            <div
              key={message.id}
              className="msg-in"
              style={{
                display: 'flex', alignItems: 'flex-end', gap: 8,
                justifyContent: isMine ? 'flex-end' : 'flex-start',
                animationDelay: `${Math.min(idx * 0.015, 0.18)}s`
              }}
            >
              {!isMine && (
                <div style={{ width: 26, flexShrink: 0, display: 'flex', alignItems: 'flex-end', paddingBottom: 2 }} aria-hidden="true">
                  {showAvatar && (
                    <div style={{
                      width: 26, height: 26, borderRadius: '50%', background: avatarColor(message.userName),
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      color: '#fff', fontSize: 10, fontWeight: 700, fontFamily: 'Fraunces, serif'
                    }}>
                      {message.userName?.[0]?.toUpperCase()}
                    </div>
                  )}
                </div>
              )}

              <div style={{ maxWidth: '62%', display: 'flex', flexDirection: 'column', alignItems: isMine ? 'flex-end' : 'flex-start' }}>
                {showName && (
                  <span style={{ fontFamily: 'Fraunces, serif', fontSize: 11, marginBottom: 4, marginLeft: 2, color: avatarColor(message.userName), fontStyle: 'italic' }}>
                    {message.userName}
                  </span>
                )}
                <div
                  style={{
                    padding: '9px 13px',
                    background: isMine ? 'var(--sent-bg)' : 'var(--received-bg)',
                    border: `1px solid ${isMine ? '#3D2A18' : 'var(--coal-4)'}`,
                    borderRadius: 3,
                    position: 'relative',
                  }}
                  data-testid={isMine ? 'sent-message' : 'received-message'}
                >
                  {isMine && (
                    <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 1, background: 'linear-gradient(90deg, transparent, var(--copper-dim), transparent)', opacity: 0.6 }} />
                  )}
                  <p style={{ fontFamily: 'DM Mono, monospace', fontSize: 13, color: 'var(--text-primary)', lineHeight: 1.55, wordBreak: 'break-word', whiteSpace: 'pre-wrap' }}>
                    {message.content}
                  </p>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginTop: 5, justifyContent: 'flex-end' }}>
                    <span style={{ fontFamily: 'DM Mono, monospace', fontSize: 9, color: 'var(--text-muted)', letterSpacing: '0.02em' }}>
                      {formatTime(message.createdAt)}
                    </span>
                    {isMine && <span style={{ fontSize: 9, color: 'var(--copper)', opacity: 0.65 }}>✓✓</span>}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>

      {/* Input bar */}
      <div style={{ padding: '12px 20px', background: 'var(--coal-2)', borderTop: '1px solid var(--coal-4)', flexShrink: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ flex: 1, background: 'var(--coal-3)', border: '1px solid var(--coal-4)', borderRadius: 3, display: 'flex', alignItems: 'center', padding: '0 4px', transition: 'border-color 0.15s' }}
            onFocusCapture={e => { e.currentTarget.style.borderColor = 'var(--coal-5)'; }}
            onBlurCapture={e => { e.currentTarget.style.borderColor = 'var(--coal-4)'; }}
          >
            <input
              type="text"
              value={newMessageContent}
              onChange={e => setNewMessageContent(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Écrire un message…"
              maxLength={1000}
              disabled={sending}
              className="msg-input"
              style={{
                flex: 1, padding: '10px 12px', background: 'none', border: 'none', outline: 'none',
                fontFamily: 'DM Mono, monospace', fontSize: 13, color: 'var(--text-primary)',
                caretColor: 'var(--copper)',
              }}
              data-testid="message-input"
              aria-label="Saisir un message"
            />
            {newMessageContent.length > 900 && (
              <span style={{ fontFamily: 'DM Mono, monospace', fontSize: 9, color: 'var(--text-muted)', flexShrink: 0, padding: '0 8px' }}>
                {1000 - newMessageContent.length}
              </span>
            )}
          </div>
          <button
            onClick={handleNewMessage}
            disabled={sending || !newMessageContent.trim()}
            style={{
              width: 40, height: 40, background: 'var(--copper)', border: 'none', borderRadius: 2,
              display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
              cursor: (sending || !newMessageContent.trim()) ? 'not-allowed' : 'pointer',
              transition: 'background 0.15s, opacity 0.15s',
              opacity: (sending || !newMessageContent.trim()) ? 0.4 : 1,
            }}
            onMouseEnter={e => { if (!sending && newMessageContent.trim()) e.currentTarget.style.background = 'var(--copper-glow)'; }}
            onMouseLeave={e => { e.currentTarget.style.background = 'var(--copper)'; }}
            data-testid="send-message-button"
            aria-label="Envoyer le message"
          >
            <svg viewBox="0 0 24 24" fill="white" width="17" height="17" style={{ transform: 'translateX(1px)' }}>
              <path d="M2 21l21-9L2 3v7l15 2-15 2v7z"/>
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
};

export default GroupMessages;
