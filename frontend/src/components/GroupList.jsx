import { useEffect, useState, useCallback } from 'react';
import { useAuth } from '../contexts/AuthContext';
import GroupMessages from './GroupMessages';

const API_URL = import.meta.env.VITE_API_URL

const avatarColor = (name = '') => {
  if (!name || name.length === 0) return '#6B5E56';
  const colors = ['#C96B2C', '#8A4A1E', '#A0522D', '#B85C1A', '#7D3A15', '#D4752E', '#9B4C22'];
  return colors[name.charCodeAt(0) % colors.length];
};

const GroupList = () => {
  const { user, token, logout } = useAuth();
  const [memberGroups, setMemberGroups] = useState([]);
  const [adminGroups, setAdminGroups] = useState([]);
  const [newGroupName, setNewGroupName] = useState('');
  const [selectedGroup, setSelectedGroup] = useState(null);
  const [selectedGroupchat, setSelectedGroupchat] = useState(null);
  const [groupMembers, setGroupMembers] = useState([]);
  const [newMemberEmail, setNewMemberEmail] = useState('');
  const [showNewGroup, setShowNewGroup] = useState(false);
  const [showAdmin, setShowAdmin] = useState(false);
  const [loadingGroups, setLoadingGroups] = useState(false);
  const [groupError, setGroupError] = useState('');
  const [memberError, setMemberError] = useState('');
  const [addingMember, setAddingMember] = useState(false);

  const fetchGroups = useCallback(async () => {
    setLoadingGroups(true);
    setGroupError('');
    try {
      const [memberRes, adminRes] = await Promise.all([
        fetch(`${API_URL}/api/groupsmember`, { headers: { 'x-access-token': token } }),
        fetch(`${API_URL}/api/mygroups`, { headers: { 'x-access-token': token } })
      ]);
      const memberData = await memberRes.json();
      const adminData = await adminRes.json();
      setMemberGroups(memberData.groups || []);
      setAdminGroups(adminData.mygroups || []);
    } catch {
      setGroupError('Impossible de charger les groupes.');
    } finally {
      setLoadingGroups(false);
    }
  }, [token]);

  const fetchGroupMembers = async (groupId) => {
    try {
      const response = await fetch(`${API_URL}/api/mygroups/${groupId}`, {
        headers: { 'x-access-token': token }
      });
      const data = await response.json();
      setGroupMembers(data.members || []);
    } catch {
      setGroupMembers([]);
    }
  };

  useEffect(() => { fetchGroups(); }, [fetchGroups]);

  const handleCreateGroup = async () => {
    const name = newGroupName.trim();
    if (!name) return;
    try {
      await fetch(`${API_URL}/api/mygroups`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-access-token': token },
        body: JSON.stringify({ name })
      });
      setNewGroupName('');
      setShowNewGroup(false);
      fetchGroups();
    } catch {
      setGroupError('Impossible de créer le groupe.');
    }
  };

  const handleEditGroup = async (groupId) => {
    setMemberError('');
    setSelectedGroup(groupId === selectedGroup ? null : groupId);
    if (groupId !== selectedGroup) await fetchGroupMembers(groupId);
  };

  const handleAddMember = async (groupId, email) => {
    const trimmedEmail = email.trim();
    if (!trimmedEmail) return;
    setAddingMember(true);
    setMemberError('');
    try {
      const usersResponse = await fetch(`${API_URL}/api/users`, {
        headers: { 'x-access-token': token }
      });
      const usersData = await usersResponse.json();
      const found = (usersData.data || []).find(u => u.email === trimmedEmail);
      if (!found) {
        setMemberError('Aucun utilisateur trouvé avec cet email.');
        return;
      }
      const res = await fetch(`${API_URL}/api/mygroups/${groupId}/${found.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', 'x-access-token': token }
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setMemberError(data.message || 'Impossible d\'ajouter le membre.');
        return;
      }
      await fetchGroupMembers(selectedGroup);
      setNewMemberEmail('');
    } catch {
      setMemberError('Impossible d\'ajouter le membre.');
    } finally {
      setAddingMember(false);
    }
  };

  const handleRemoveMember = async (groupId, uid, memberName) => {
    const confirmed = window.confirm(`Retirer ${memberName} du groupe ?`);
    if (!confirmed) return;
    try {
      await fetch(`${API_URL}/api/mygroups/${groupId}/${uid}`, {
        method: 'DELETE',
        headers: { 'x-access-token': token }
      });
      await fetchGroupMembers(selectedGroup);
    } catch {
      setMemberError('Impossible de retirer le membre.');
    }
  };

  const allGroups = [
    ...memberGroups,
    ...adminGroups.filter(ag => !memberGroups.find(mg => mg.id === ag.id))
  ];

  const activeGroup = allGroups.find(g => g.id === selectedGroupchat);

  return (
    <div style={{ display: 'flex', width: '100%', height: '100vh' }}>
      {/* ── Sidebar ── */}
      <div style={{ width: 300, flexShrink: 0, display: 'flex', flexDirection: 'column', background: 'var(--coal-2)', borderRight: '1px solid var(--coal-4)' }}>

        {/* Header */}
        <div style={{ padding: '14px 16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid var(--coal-4)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{
              width: 34, height: 34, borderRadius: '50%', background: avatarColor(user?.name),
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: '#fff', fontSize: 13, fontWeight: 700, fontFamily: 'Fraunces, serif', flexShrink: 0
            }} aria-hidden="true">
              {user?.name?.[0]?.toUpperCase()}
            </div>
            <span style={{ fontFamily: 'Fraunces, serif', fontSize: 16, fontWeight: 400, color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {user?.name}
            </span>
          </div>
          <div style={{ display: 'flex', gap: 2 }}>
            <button
              onClick={() => setShowAdmin(!showAdmin)}
              style={{
                background: 'none', border: 'none', cursor: 'pointer',
                color: showAdmin ? 'var(--copper)' : 'var(--text-muted)',
                padding: 6, borderRadius: 2, display: 'flex', alignItems: 'center', transition: 'color 0.15s'
              }}
              title="Gérer mes groupes"
              aria-label="Gérer mes groupes"
              aria-pressed={showAdmin}
            >
              <svg viewBox="0 0 24 24" fill="currentColor" width="17" height="17" aria-hidden="true">
                <path d="M12 8c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm0 2c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0 6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z"/>
              </svg>
            </button>
            <button
              onClick={logout}
              style={{
                background: 'none', border: 'none', cursor: 'pointer',
                color: 'var(--text-muted)', padding: 6, borderRadius: 2,
                display: 'flex', alignItems: 'center', transition: 'color 0.15s'
              }}
              title="Se déconnecter"
              aria-label="Se déconnecter"
              onMouseEnter={e => { e.currentTarget.style.color = 'var(--error)'; }}
              onMouseLeave={e => { e.currentTarget.style.color = 'var(--text-muted)'; }}
            >
              <svg viewBox="0 0 24 24" fill="currentColor" width="17" height="17" aria-hidden="true">
                <path d="M17 7l-1.41 1.41L18.17 11H8v2h10.17l-2.58 2.58L17 17l5-5zM4 5h8V3H4c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h8v-2H4V5z"/>
              </svg>
            </button>
          </div>
        </div>

        {/* Section label */}
        <div style={{ padding: '10px 16px 8px', borderBottom: '1px solid var(--coal-4)' }}>
          <span style={{ fontFamily: 'DM Mono, monospace', fontSize: 10, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--text-muted)' }}>
            Groupes
          </span>
        </div>

        {/* Error */}
        {groupError && (
          <div style={{ margin: '8px 12px', padding: '8px 12px', background: '#2A1515', border: '1px solid var(--error)', borderRadius: 2 }} role="alert">
            <span style={{ fontFamily: 'DM Mono, monospace', fontSize: 11, color: 'var(--error)' }}>{groupError}</span>
          </div>
        )}

        {/* Group list */}
        <div style={{ flex: 1, overflowY: 'auto' }} role="list" aria-label="Liste des groupes">
          {loadingGroups && (
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '40px 0', gap: 6 }}>
              {[0, 1, 2].map(i => (
                <div key={i} className="bounce-dot" style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--copper)', animationDelay: `${i * 0.16}s` }} />
              ))}
            </div>
          )}
          {!loadingGroups && allGroups.length === 0 && (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: 160, gap: 6, padding: '0 24px', textAlign: 'center' }}>
              <span style={{ fontFamily: 'Fraunces, serif', fontSize: 14, color: 'var(--text-muted)', fontWeight: 300, fontStyle: 'italic' }}>Aucun groupe</span>
              <span style={{ fontFamily: 'DM Mono, monospace', fontSize: 10, color: 'var(--text-muted)', letterSpacing: '0.05em' }}>Créez votre premier groupe ci-dessous</span>
            </div>
          )}
          {!loadingGroups && allGroups.map(group => {
            const isAdmin = adminGroups.find(ag => ag.id === group.id);
            const isActive = selectedGroupchat === group.id;
            return (
              <div
                key={group.id}
                role="listitem"
                onClick={() => setSelectedGroupchat(group.id)}
                style={{
                  display: 'flex', alignItems: 'center', gap: 12, padding: '12px 16px', cursor: 'pointer',
                  background: isActive ? 'var(--coal-3)' : 'transparent',
                  borderLeft: `2px solid ${isActive ? 'var(--copper)' : 'transparent'}`,
                  borderBottom: '1px solid var(--coal-4)',
                  transition: 'background 0.1s, border-color 0.1s',
                }}
                tabIndex={0}
                onKeyDown={e => e.key === 'Enter' && setSelectedGroupchat(group.id)}
                onMouseEnter={e => { if (!isActive) e.currentTarget.style.background = 'var(--coal-3)'; }}
                onMouseLeave={e => { if (!isActive) e.currentTarget.style.background = 'transparent'; }}
                aria-label={`Groupe ${group.name}${isAdmin ? ', vous êtes administrateur' : ''}`}
                aria-selected={isActive}
              >
                <div style={{
                  width: 38, height: 38, borderRadius: '50%', background: avatarColor(group.name),
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  color: '#fff', fontSize: 14, fontWeight: 700, fontFamily: 'Fraunces, serif', flexShrink: 0
                }} aria-hidden="true">
                  {group.name[0]?.toUpperCase()}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <span style={{ fontFamily: 'DM Sans, sans-serif', fontSize: 14, color: 'var(--text-primary)', fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {group.name}
                    </span>
                    {isAdmin && (
                      <span style={{ fontFamily: 'DM Mono, monospace', fontSize: 9, color: 'var(--copper)', letterSpacing: '0.08em', textTransform: 'uppercase', flexShrink: 0, marginLeft: 8 }}>
                        admin
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* New group */}
        <div style={{ padding: '10px 12px', borderTop: '1px solid var(--coal-4)' }}>
          {showNewGroup ? (
            <div style={{ display: 'flex', gap: 6 }}>
              <input
                value={newGroupName}
                onChange={e => setNewGroupName(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleCreateGroup()}
                placeholder="Nom du groupe"
                maxLength={128}
                autoFocus
                aria-label="Nom du nouveau groupe"
                className="field"
                style={{ fontSize: 13, padding: '8px 12px' }}
              />
              <button
                onClick={handleCreateGroup}
                disabled={!newGroupName.trim()}
                style={{
                  padding: '8px 12px', background: 'var(--copper)', border: 'none', borderRadius: 2,
                  color: '#fff', fontSize: 12, fontWeight: 600, fontFamily: 'DM Sans', cursor: 'pointer',
                  opacity: !newGroupName.trim() ? 0.4 : 1, flexShrink: 0, whiteSpace: 'nowrap'
                }}
              >
                Créer
              </button>
              <button
                onClick={() => { setShowNewGroup(false); setNewGroupName(''); }}
                style={{
                  padding: '8px', background: 'none', border: 'none', borderRadius: 2,
                  color: 'var(--text-muted)', cursor: 'pointer', flexShrink: 0, fontSize: 13
                }}
                aria-label="Annuler"
              >
                ✕
              </button>
            </div>
          ) : (
            <button
              onClick={() => setShowNewGroup(true)}
              style={{
                width: '100%', display: 'flex', alignItems: 'center', gap: 8,
                color: 'var(--copper)', background: 'none',
                border: '1px dashed var(--copper-dim)',
                borderRadius: 2, padding: '8px 12px', cursor: 'pointer',
                fontFamily: 'DM Sans, sans-serif', fontSize: 13, fontWeight: 500,
                transition: 'border-color 0.15s',
              }}
              aria-label="Créer un nouveau groupe"
              onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--copper)'; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--copper-dim)'; }}
            >
              <svg viewBox="0 0 24 24" fill="currentColor" width="14" height="14" aria-hidden="true">
                <path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z"/>
              </svg>
              Nouveau groupe
            </button>
          )}
        </div>
      </div>

      {/* ── Admin panel ── */}
      {showAdmin && (
        <div style={{ width: 260, flexShrink: 0, display: 'flex', flexDirection: 'column', background: 'var(--coal-3)', borderRight: '1px solid var(--coal-4)' }} role="complementary" aria-label="Panneau d'administration">
          <div style={{ padding: '14px 16px', display: 'flex', alignItems: 'center', gap: 12, borderBottom: '1px solid var(--coal-4)' }}>
            <button
              onClick={() => setShowAdmin(false)}
              style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', padding: 2, display: 'flex' }}
              aria-label="Fermer le panneau d'administration"
            >
              <svg viewBox="0 0 24 24" fill="currentColor" width="16" height="16" aria-hidden="true">
                <path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z"/>
              </svg>
            </button>
            <span style={{ fontFamily: 'Fraunces, serif', fontSize: 15, fontWeight: 400, color: 'var(--text-primary)' }}>
              Mes groupes
            </span>
          </div>

          {memberError && (
            <div style={{ margin: '8px 12px', padding: '8px 12px', background: '#2A1515', border: '1px solid var(--error)', borderRadius: 2 }} role="alert">
              <span style={{ fontFamily: 'DM Mono, monospace', fontSize: 11, color: 'var(--error)' }}>{memberError}</span>
            </div>
          )}

          <div style={{ flex: 1, overflowY: 'auto', padding: 8 }}>
            {adminGroups.length === 0 && (
              <p style={{ fontFamily: 'DM Mono, monospace', fontSize: 11, color: 'var(--text-muted)', textAlign: 'center', padding: '20px 0', letterSpacing: '0.03em' }}>
                Aucun groupe administré
              </p>
            )}
            {adminGroups.map(group => (
              <div key={group.id} style={{ marginBottom: 8, border: '1px solid var(--coal-4)', borderRadius: 2, overflow: 'hidden' }}>
                <div
                  onClick={() => handleEditGroup(group.id)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={e => e.key === 'Enter' && handleEditGroup(group.id)}
                  style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 12px', cursor: 'pointer', transition: 'background 0.1s' }}
                  onMouseEnter={e => { e.currentTarget.style.background = 'var(--coal-4)'; }}
                  onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; }}
                  aria-expanded={selectedGroup === group.id}
                  aria-label={`Gérer le groupe ${group.name}`}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <div style={{
                      width: 28, height: 28, borderRadius: '50%', background: avatarColor(group.name),
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      color: '#fff', fontSize: 11, fontWeight: 700, fontFamily: 'Fraunces, serif'
                    }} aria-hidden="true">
                      {group.name[0]?.toUpperCase()}
                    </div>
                    <span style={{ fontFamily: 'DM Sans, sans-serif', fontSize: 13, color: 'var(--text-primary)', fontWeight: 500 }}>
                      {group.name}
                    </span>
                  </div>
                  <svg
                    viewBox="0 0 24 24" fill="currentColor" width="14" height="14"
                    style={{ color: 'var(--text-muted)', transform: selectedGroup === group.id ? 'rotate(180deg)' : 'rotate(0)', transition: 'transform 0.15s' }}
                    aria-hidden="true"
                  >
                    <path d="M7 10l5 5 5-5z"/>
                  </svg>
                </div>

                {selectedGroup === group.id && (
                  <div style={{ borderTop: '1px solid var(--coal-4)', padding: '10px 12px' }}>
                    <div style={{ display: 'flex', gap: 6, marginBottom: 8 }}>
                      <input
                        value={newMemberEmail}
                        onChange={e => setNewMemberEmail(e.target.value)}
                        onKeyDown={e => e.key === 'Enter' && handleAddMember(group.id, newMemberEmail)}
                        placeholder="Email du membre"
                        type="email"
                        aria-label="Email du membre à ajouter"
                        className="field"
                        style={{ fontSize: 12, padding: '7px 10px' }}
                      />
                      <button
                        onClick={() => handleAddMember(group.id, newMemberEmail)}
                        disabled={addingMember || !newMemberEmail.trim()}
                        style={{
                          padding: '7px 10px', background: 'var(--copper)', border: 'none', borderRadius: 2,
                          color: '#fff', fontSize: 11, fontWeight: 600, fontFamily: 'DM Sans', cursor: 'pointer',
                          opacity: (addingMember || !newMemberEmail.trim()) ? 0.4 : 1, flexShrink: 0, whiteSpace: 'nowrap'
                        }}
                      >
                        {addingMember ? '…' : 'Ajouter'}
                      </button>
                    </div>
                    {groupMembers.length === 0 && (
                      <p style={{ fontFamily: 'DM Mono, monospace', fontSize: 10, color: 'var(--text-muted)', textAlign: 'center', padding: '4px 0', letterSpacing: '0.05em' }}>
                        Aucun membre
                      </p>
                    )}
                    {groupMembers.map(member => (
                      <div key={member.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '5px 0', borderBottom: '1px solid var(--coal-4)' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6, minWidth: 0 }}>
                          <div style={{
                            width: 22, height: 22, borderRadius: '50%', background: avatarColor(member.name),
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            color: '#fff', fontSize: 9, fontWeight: 700, fontFamily: 'Fraunces, serif', flexShrink: 0
                          }} aria-hidden="true">
                            {member.name?.[0]?.toUpperCase()}
                          </div>
                          <span style={{ fontFamily: 'DM Mono, monospace', fontSize: 10, color: 'var(--text-secondary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {member.email}
                          </span>
                        </div>
                        {String(member.id) !== String(group.ownerId) && (
                          <button
                            onClick={() => handleRemoveMember(group.id, member.id, member.name || member.email)}
                            style={{ background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'DM Mono, monospace', fontSize: 10, color: 'var(--error)', letterSpacing: '0.03em', flexShrink: 0, marginLeft: 4 }}
                            aria-label={`Retirer ${member.name || member.email} du groupe`}
                          >
                            retirer
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── Chat area ── */}
      {selectedGroupchat ? (
        <GroupMessages selectedGroup={selectedGroupchat} groupName={activeGroup?.name} />
      ) : (
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: 'var(--coal)' }} aria-label="Zone de chat — sélectionnez un groupe">
          <div style={{ width: 1, height: 60, background: 'var(--coal-4)', marginBottom: 28 }} aria-hidden="true" />
          <p style={{ fontFamily: 'Fraunces, serif', fontSize: 22, fontWeight: 300, color: 'var(--text-muted)', fontStyle: 'italic' }}>
            Sélectionne un groupe
          </p>
          <p style={{ fontFamily: 'DM Mono, monospace', fontSize: 10, color: 'var(--text-muted)', marginTop: 10, letterSpacing: '0.08em', textTransform: 'uppercase' }}>
            pour démarrer la conversation
          </p>
        </div>
      )}
    </div>
  );
};

export default GroupList;
