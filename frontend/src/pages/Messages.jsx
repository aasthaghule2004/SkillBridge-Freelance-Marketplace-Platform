import { useEffect, useRef, useState } from 'react';
import { Send, MessageSquare } from 'lucide-react';
import { useParams } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import Avatar from '../components/ui/Avatar';
import { PageSpinner } from '../components/ui/Spinner';

function timeAgo(ts) {
  if (!ts) return '';
  const d = new Date(ts);
  const diff = Math.floor((Date.now() - d) / 1000);
  if (diff < 60) return 'just now';
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export default function Messages() {
  const { userId: targetIdParam } = useParams();
  const { user } = useAuth();
  const { error: toastError } = useToast();
  const [messages, setMessages]   = useState([]);
  const [users, setUsers]         = useState([]);
  const [contracts, setContracts] = useState([]);
  const [activeUser, setActiveUser] = useState(null);
  const [body, setBody]           = useState('');
  const [contractId, setContractId] = useState('');
  const [loading, setLoading]     = useState(true);
  const [sending, setSending]     = useState(false);
  const bottomRef = useRef(null);

  const loadData = async () => {
    try {
      const r = await api.get(`/dashboard?user_id=${user.id}`);
      setMessages(r.data.messages || []);
      setContracts(r.data.contracts || []);
      // Build unique user list from messages
      const msgUsers = [];
      (r.data.messages || []).forEach((m) => {
        const otherId = m.sender_id === user.id ? m.receiver_id : m.sender_id;
        if (!msgUsers.find((u) => u.id === otherId)) msgUsers.push({ id: otherId, name: `User #${otherId}` });
      });
      setUsers(msgUsers);
      if (targetIdParam && !activeUser) setActiveUser({ id: Number(targetIdParam), name: `User #${targetIdParam}` });
    } finally { setLoading(false); }
  };

  useEffect(() => {
    loadData();
    const id = setInterval(loadData, 5000);
    return () => clearInterval(id);
  }, [user.id]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, activeUser]);

  const thread = activeUser ? messages.filter((m) =>
    (m.sender_id === user.id && m.receiver_id === activeUser.id) ||
    (m.receiver_id === user.id && m.sender_id === activeUser.id)
  ) : [];

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!body.trim() || !activeUser) return;
    setSending(true);
    try {
      await api.post('/messages', {
        sender_id: user.id,
        receiver_id: activeUser.id,
        body,
        contract_id: contractId ? Number(contractId) : null,
      });
      setBody('');
      loadData();
    } catch (err) { toastError(err.response?.data?.message || 'Failed'); }
    finally { setSending(false); }
  };

  if (loading) return <PageSpinner />;

  return (
    <div className="space-y-4">
      <div className="page-header">
        <h1 className="page-title">Messages</h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 h-[70vh]">
        {/* Sidebar: conversations */}
        <div className="glass-card overflow-y-auto lg:col-span-1">
          <div className="p-4 border-b border-surface-700/40">
            <p className="text-sm font-semibold text-surface-300">Conversations</p>
          </div>

          {/* New message: by contract */}
          {contracts.map((c) => {
            const otherId   = c.client_id === user.id ? c.freelancer_id : c.client_id;
            const otherName = c.client_id === user.id ? c.freelancer_name : c.client_name;
            return (
              <div
                key={c.id}
                onClick={() => { setActiveUser({ id: otherId, name: otherName }); setContractId(String(c.id)); }}
                className={`flex items-center gap-3 p-4 cursor-pointer hover:bg-surface-700/30 border-b border-surface-700/30 transition-colors ${activeUser?.id === otherId ? 'bg-brand-500/10' : ''}`}
              >
                <Avatar name={otherName} size="sm" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-surface-100 truncate">{otherName}</p>
                  <p className="text-xs text-surface-500 truncate">{c.job_title}</p>
                </div>
              </div>
            );
          })}

          {users.filter((u) => !contracts.find((c) => c.client_id === u.id || c.freelancer_id === u.id)).map((u) => (
            <div
              key={u.id}
              onClick={() => { setActiveUser(u); setContractId(''); }}
              className={`flex items-center gap-3 p-4 cursor-pointer hover:bg-surface-700/30 border-b border-surface-700/30 transition-colors ${activeUser?.id === u.id ? 'bg-brand-500/10' : ''}`}
            >
              <Avatar name={u.name} size="sm" />
              <p className="text-sm font-medium text-surface-100">{u.name}</p>
            </div>
          ))}

          {contracts.length === 0 && users.length === 0 && (
            <div className="p-6 text-center text-surface-500 text-sm">
              <MessageSquare size={32} className="mx-auto mb-2 opacity-30" />
              No conversations yet.<br />Messages appear when you have active contracts.
            </div>
          )}
        </div>

        {/* Chat window */}
        <div className="glass-card flex flex-col lg:col-span-2">
          {!activeUser ? (
            <div className="flex-1 flex items-center justify-center text-surface-500 text-sm">
              <div className="text-center">
                <MessageSquare size={48} className="mx-auto mb-3 opacity-20" />
                <p>Select a conversation to start messaging</p>
              </div>
            </div>
          ) : (
            <>
              {/* Header */}
              <div className="p-4 border-b border-surface-700/40 flex items-center gap-3">
                <Avatar name={activeUser.name} size="sm" />
                <div>
                  <p className="text-sm font-semibold text-surface-100">{activeUser.name}</p>
                  <div className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-brand-500" /><span className="text-xs text-surface-400">Online</span></div>
                </div>
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {thread.length === 0 && <p className="text-center text-surface-500 text-sm py-8">No messages yet. Say hi! 👋</p>}
                {thread.map((m) => {
                  const mine = m.sender_id === user.id;
                  return (
                    <div key={m.id} className={`flex ${mine ? 'justify-end' : 'justify-start'} gap-2`}>
                      {!mine && <Avatar name={activeUser.name} size="sm" />}
                      <div className={`max-w-[75%] px-4 py-2.5 rounded-2xl text-sm ${mine ? 'bg-brand-500 text-white rounded-br-sm' : 'bg-surface-700 text-surface-100 rounded-bl-sm'}`}>
                        <p>{m.body}</p>
                        <p className={`text-[11px] mt-1 ${mine ? 'text-brand-200' : 'text-surface-500'}`}>{timeAgo(m.created_at)}</p>
                      </div>
                    </div>
                  );
                })}
                <div ref={bottomRef} />
              </div>

              {/* Input */}
              <form onSubmit={sendMessage} className="p-4 border-t border-surface-700/40 flex gap-3">
                {contracts.length > 0 && (
                  <select value={contractId} onChange={(e) => setContractId(e.target.value)} className="input-field w-44 text-xs">
                    <option value="">General</option>
                    {contracts.map((c) => <option key={c.id} value={c.id}>Contract #{c.id}</option>)}
                  </select>
                )}
                <input value={body} onChange={(e) => setBody(e.target.value)} placeholder="Type a message…" className="input-field flex-1" />
                <button type="submit" disabled={sending || !body.trim()} className="btn-primary px-4">
                  <Send size={16} />
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
