import React, { useMemo, useState } from 'react';
import { useAuthStore } from '../store/authStore';
import { useTripStore } from '../store/tripStore';
import { getPastTripCompanions } from '../utils/membershipWindow';
import type { User } from '../types';
import { X, Upload, Check, Plus, Users } from 'lucide-react';

const PRESET_AVATARS = [
  'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80',
  'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80',
  'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=150&q=80',
  'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=150&q=80',
  'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=150&q=80',
];

async function compressImageFile(file: File): Promise<string> {
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error('Invalid image file'));
      image.src = objectUrl;
    });

    const size = 256;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas unavailable');

    const minDim = Math.min(img.width, img.height);
    const sx = (img.width - minDim) / 2;
    const sy = (img.height - minDim) / 2;
    ctx.drawImage(img, sx, sy, minDim, minDim, 0, 0, size, size);

    return canvas.toDataURL('image/jpeg', 0.75);
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

interface EditProfileModalProps {
  onClose: () => void;
  onCreateTrip?: (preselectedIds?: string[]) => void;
  onSelectFriend?: (friend: User) => void;
}

export const EditProfileModal: React.FC<EditProfileModalProps> = ({
  onClose,
  onCreateTrip,
  onSelectFriend,
}) => {
  const { user, usersList, updateProfile } = useAuthStore();
  const { trips } = useTripStore();
  const [name, setName] = useState(user?.name || '');
  const [photoURL, setPhotoURL] = useState(user?.photoURL || PRESET_AVATARS[0]);
  const [customUrl, setCustomUrl] = useState(
    user?.photoURL && !user.photoURL.startsWith('data:') ? user.photoURL : ''
  );
  const [upiId, setUpiId] = useState(user?.upiId || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [savedPhotoMsg, setSavedPhotoMsg] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const friendsList = useMemo(
    () => getPastTripCompanions(trips, undefined, user?.uid, usersList),
    [trips, user?.uid, usersList]
  );

  if (!user) return null;

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setUploading(true);
    setSavedPhotoMsg(false);
    try {
      const dataUrl = await compressImageFile(file);
      setPhotoURL(dataUrl);
      setCustomUrl('');
      await updateProfile(name.trim() || user.name, dataUrl, upiId.trim(), bio.trim());
      setSavedPhotoMsg(true);
    } catch (err: any) {
      setError(err?.message || 'Failed to upload profile photo.');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Name cannot be empty.');
      return;
    }
    if (upiId.trim() && !/^[\w.\-_]+@[\w\-]+$/.test(upiId.trim())) {
      setError('Please enter a valid UPI ID (e.g. username@okaxis).');
      return;
    }

    setError(null);
    setSaving(true);
    try {
      await updateProfile(name.trim(), photoURL || PRESET_AVATARS[0], upiId.trim(), bio.trim());
      onClose();
    } catch (err: any) {
      setError(err?.message || 'Failed to update profile.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={{
      position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
      backgroundColor: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      zIndex: 1200, padding: '20px'
    }}>
      <div className="glass" style={{ width: '100%', maxWidth: '480px', padding: '28px', borderRadius: '20px', maxHeight: '90vh', overflowY: 'auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <h3 style={{ fontSize: '1.3rem' }}>Edit Profile</h3>
          <button onClick={onClose} className="btn-text" style={{ padding: '4px', borderRadius: '50%' }}><X size={18} /></button>
        </div>

        {error && (
          <div style={{ marginBottom: '14px', padding: '10px 12px', borderRadius: '8px', backgroundColor: 'rgba(239, 68, 68, 0.1)', color: 'hsl(var(--red))', fontSize: '0.84rem' }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px' }}>
            <img
              src={photoURL || PRESET_AVATARS[0]}
              alt="Profile preview"
              style={{ width: '88px', height: '88px', borderRadius: '50%', objectFit: 'cover', border: '3px solid var(--primary-color)' }}
            />
            <label className="btn-secondary" style={{ cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '0.82rem', padding: '8px 14px' }}>
              <Upload size={14} />
              <span>{uploading ? 'Saving Photo...' : 'Upload Photo'}</span>
              <input type="file" accept="image/*" onChange={handleFileChange} style={{ display: 'none' }} disabled={uploading} />
            </label>
            {savedPhotoMsg && (
              <span style={{ fontSize: '0.78rem', color: 'hsl(var(--green))', fontWeight: 600 }}>
                ✓ Profile photo saved to database
              </span>
            )}
          </div>

          <div>
            <label className="form-label">Name</label>
            <input className="form-control" value={name} onChange={(e) => setName(e.target.value)} required />
          </div>

          <div>
            <label className="form-label">Short Bio</label>
            <input className="form-control" value={bio} onChange={(e) => setBio(e.target.value)} placeholder="Travel enthusiast..." maxLength={80} />
          </div>

          <div>
            <label className="form-label">UPI ID</label>
            <input className="form-control" value={upiId} onChange={(e) => setUpiId(e.target.value)} placeholder="username@okaxis" />
          </div>

          <div>
            <label className="form-label">Or Choose Preset Avatar</label>
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              {PRESET_AVATARS.map((url) => {
                const selected = photoURL === url;
                return (
                  <button
                    key={url}
                    type="button"
                    onClick={() => {
                      setPhotoURL(url);
                      setCustomUrl(url);
                      setSavedPhotoMsg(false);
                    }}
                    style={{
                      position: 'relative', padding: 0, borderRadius: '50%',
                      border: selected ? '3px solid var(--primary-color)' : '2px solid transparent',
                      background: 'none', cursor: 'pointer'
                    }}
                  >
                    <img src={url} alt="Preset" style={{ width: '42px', height: '42px', borderRadius: '50%', objectFit: 'cover', display: 'block' }} />
                    {selected && (
                      <span style={{ position: 'absolute', bottom: -2, right: -2, width: '16px', height: '16px', borderRadius: '50%', background: 'var(--primary-color)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <Check size={10} />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="form-label">Or Paste Image URL</label>
            <input
              className="form-control"
              value={customUrl}
              onChange={(e) => {
                setCustomUrl(e.target.value);
                if (e.target.value.trim()) {
                  setPhotoURL(e.target.value.trim());
                  setSavedPhotoMsg(false);
                }
              }}
              placeholder={photoURL.startsWith('data:') ? 'Custom uploaded photo active (or paste https:// URL)' : 'https://example.com/avatar.jpg'}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px', marginTop: '8px', flexWrap: 'wrap' }}>
            {onCreateTrip ? (
              <button
                type="button"
                onClick={() => onCreateTrip([])}
                className="btn-secondary"
                style={{ borderColor: 'var(--primary-color)', color: 'var(--primary-color)' }}
                disabled={saving || uploading}
              >
                <Plus size={15} /> Create Trip
              </button>
            ) : <span />}
            <div style={{ display: 'flex', gap: '10px' }}>
              <button type="button" onClick={onClose} className="btn-secondary" disabled={saving || uploading}>Cancel</button>
              <button type="submit" className="btn-primary" disabled={saving || uploading}>
                {saving ? 'Saving...' : 'Save Profile'}
              </button>
            </div>
          </div>
        </form>

        {/* Interactive Travel Friends Circle */}
        <div style={{ marginTop: '20px', paddingTop: '16px', borderTop: '1px solid var(--border-color)' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Users size={16} color="var(--primary-color)" />
              <span style={{ fontWeight: 700, fontSize: '0.92rem' }}>Travel Circle ({friendsList.length})</span>
            </div>
            <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Tap a friend to view profile</span>
          </div>
          {friendsList.length === 0 ? (
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', margin: 0 }}>
              No travel friends yet — create a trip to add friends!
            </p>
          ) : (
            <div style={{ display: 'flex', gap: '14px', overflowX: 'auto', paddingBottom: '6px' }}>
              {friendsList.map(({ user: friend, sharedTripsCount }) => (
                <button
                  key={friend.uid}
                  type="button"
                  onClick={() => onSelectFriend?.(friend)}
                  title={`${friend.name} (${sharedTripsCount} shared trips)`}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: '4px',
                    width: '62px',
                    flexShrink: 0,
                    background: 'none',
                    border: 'none',
                    padding: 0,
                    cursor: 'pointer',
                    color: 'inherit',
                    position: 'relative',
                  }}
                >
                  <div
                    style={{
                      padding: '2.5px',
                      borderRadius: '50%',
                      background: 'linear-gradient(135deg, var(--primary-color), var(--secondary-color, #14b8a6))',
                    }}
                  >
                    <img
                      src={friend.photoURL || PRESET_AVATARS[0]}
                      alt={friend.name}
                      style={{ width: '48px', height: '48px', borderRadius: '50%', objectFit: 'cover', display: 'block', border: '2px solid #fff' }}
                    />
                  </div>
                  <span
                    style={{
                      position: 'absolute',
                      top: '34px',
                      right: '4px',
                      minWidth: '18px',
                      height: '18px',
                      borderRadius: '999px',
                      backgroundColor: 'var(--primary-color)',
                      color: '#fff',
                      fontSize: '0.65rem',
                      fontWeight: 800,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      border: '1.5px solid #fff',
                      padding: '0 4px',
                    }}
                  >
                    {sharedTripsCount}
                  </span>
                  <span style={{ fontSize: '0.72rem', fontWeight: 600, maxWidth: '60px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {friend.name.split(' ')[0]}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
