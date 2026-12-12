import React, { useEffect, useState } from 'react';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { USE_FIREBASE, db } from '../firebase/config';
import type { Trip, User } from '../types';
import { X, Compass, Calendar, CreditCard, Copy, Check } from 'lucide-react';

interface MemberProfileModalProps {
  member: (Partial<User> & { uid: string; name: string }) | null;
  localTrips: Trip[];
  contribution?: number;
  balance?: number;
  showCurrentTripStanding?: boolean;
  onClose: () => void;
}

const DEFAULT_AVATAR =
  'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80';

export const MemberProfileModal: React.FC<MemberProfileModalProps> = ({
  member,
  localTrips,
  contribution = 0,
  balance = 0,
  showCurrentTripStanding = false,
  onClose,
}) => {
  const [memberTrips, setMemberTrips] = useState<Trip[]>([]);
  const [loadingTrips, setLoadingTrips] = useState(false);
  const [copiedUpi, setCopiedUpi] = useState(false);

  useEffect(() => {
    if (!member?.uid) {
      setMemberTrips([]);
      return;
    }

    const sharedFromLocal = localTrips.filter((t) => t.members.includes(member.uid));
    setMemberTrips(sharedFromLocal);

    if (!USE_FIREBASE || !db) return;

    let cancelled = false;
    setLoadingTrips(true);
    getDocs(query(collection(db, 'trips'), where('members', 'array-contains', member.uid)))
      .then((snapshot) => {
        if (cancelled) return;
        const byId = new Map<string, Trip>();
        sharedFromLocal.forEach((t) => byId.set(t.id, t));
        snapshot.forEach((docSnap) => {
          if (docSnap.exists()) {
            const t = docSnap.data() as Trip;
            byId.set(t.id, t);
          }
        });
        const merged = Array.from(byId.values()).sort(
          (a, b) => new Date(b.startDate || b.createdAt).getTime() - new Date(a.startDate || a.createdAt).getTime()
        );
        setMemberTrips(merged);
      })
      .catch(() => {
        // Fallback silently to shared localTrips
      })
      .finally(() => {
        if (!cancelled) setLoadingTrips(false);
      });

    return () => {
      cancelled = true;
    };
  }, [member?.uid, localTrips]);

  if (!member) return null;

  const handleCopyUpi = () => {
    if (!member.upiId) return;
    navigator.clipboard?.writeText(member.upiId);
    setCopiedUpi(true);
    setTimeout(() => setCopiedUpi(false), 2000);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal-content"
        onClick={(e) => e.stopPropagation()}
        style={{ maxWidth: '460px', padding: 0, overflow: 'hidden', maxHeight: '88vh', display: 'flex', flexDirection: 'column' }}
      >
        <div
          style={{
            background: 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)',
            padding: '24px 20px',
            textAlign: 'center',
            position: 'relative',
            color: 'white',
          }}
        >
          <button
            type="button"
            onClick={onClose}
            style={{
              position: 'absolute', top: '12px', right: '12px',
              width: '30px', height: '30px', borderRadius: '50%',
              backgroundColor: 'rgba(255,255,255,0.15)', color: 'white',
              border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center'
            }}
          >
            <X size={16} />
          </button>
          <img
            src={member.photoURL || DEFAULT_AVATAR}
            alt={member.name}
            style={{ width: '78px', height: '78px', borderRadius: '50%', objectFit: 'cover', border: '3px solid white', margin: '0 auto 10px' }}
          />
          <h3 style={{ fontSize: '1.2rem', fontWeight: 700, margin: 0 }}>{member.name}</h3>
          <p style={{ fontSize: '0.8rem', opacity: 0.78, marginTop: '4px' }}>{member.email || 'No email shared'}</p>
        </div>

        <div style={{ padding: '20px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div>
            <div style={{ fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '6px' }}>
              About / Bio
            </div>
            <div style={{ fontSize: '0.85rem', padding: '10px 12px', borderRadius: '10px', backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--border-color)' }}>
              {member.bio || 'No bio added yet.'}
            </div>
          </div>

          <div>
            <div style={{ fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '6px' }}>
              UPI ID
            </div>
            {member.upiId ? (
              <button
                type="button"
                onClick={handleCopyUpi}
                style={{
                  width: '100%', display: 'flex', alignItems: 'center', gap: '8px',
                  padding: '8px 12px', borderRadius: '10px',
                  backgroundColor: 'rgba(99, 102, 241, 0.08)', border: '1px solid rgba(99, 102, 241, 0.25)',
                  color: 'var(--primary-color)', cursor: 'pointer', fontWeight: 600, fontSize: '0.85rem'
                }}
              >
                <CreditCard size={15} />
                <span>{member.upiId}</span>
                <span style={{ marginLeft: 'auto', display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '0.75rem' }}>
                  {copiedUpi ? <><Check size={13} /> Copied</> : <><Copy size={13} /> Copy</>}
                </span>
              </button>
            ) : (
              <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', padding: '8px 12px', borderRadius: '10px', backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--border-color)' }}>
                No UPI ID linked
              </div>
            )}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: showCurrentTripStanding ? '1fr 1fr' : '1fr', gap: '10px' }}>
            <div style={{ padding: '12px', borderRadius: '12px', backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--border-color)', textAlign: 'center' }}>
              <div style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--primary-color)' }}>{memberTrips.length}</div>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Total Trips</div>
            </div>
            {showCurrentTripStanding && (
              <div style={{ padding: '12px', borderRadius: '12px', backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--border-color)', textAlign: 'center' }}>
                <div style={{ fontSize: '1.25rem', fontWeight: 800, color: 'hsl(var(--green))' }}>₹{contribution.toLocaleString()}</div>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Contributed ({balance >= 0 ? `+₹${balance.toFixed(0)}` : `-₹${Math.abs(balance).toFixed(0)}`})</div>
              </div>
            )}
          </div>

          <div>
            <div style={{ fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '8px' }}>
              Trips Visited ({memberTrips.length}){loadingTrips ? ' • Syncing...' : ''}
            </div>
            {memberTrips.length === 0 ? (
              <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>No trips recorded yet.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {memberTrips.map((t) => (
                  <div
                    key={t.id}
                    style={{
                      display: 'flex', alignItems: 'center', gap: '10px',
                      padding: '8px 10px', borderRadius: '10px',
                      backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--border-color)'
                    }}
                  >
                    <Compass size={16} style={{ color: 'var(--primary-color)', flexShrink: 0 }} />
                    <div style={{ flex: 1, overflow: 'hidden' }}>
                      <div style={{ fontSize: '0.86rem', fontWeight: 700, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {t.name}
                      </div>
                      <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <Calendar size={11} />
                        <span>{t.startDate} to {t.expectedEndDate}</span>
                      </div>
                    </div>
                    <span
                      className="badge"
                      style={{
                        fontSize: '0.65rem',
                        backgroundColor: t.status === 'completed' ? 'rgba(16, 185, 129, 0.12)' : 'rgba(99, 102, 241, 0.12)',
                        color: t.status === 'completed' ? 'hsl(var(--green))' : 'var(--primary-color)',
                      }}
                    >
                      {t.status.toUpperCase()}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
