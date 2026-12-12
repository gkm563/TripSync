import React, { useEffect, useState } from 'react';
import {
  applyActionCode,
  confirmPasswordReset,
  verifyPasswordResetCode,
} from 'firebase/auth';
import {
  ShieldCheck,
  Lock,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  Mail,
  KeyRound,
  Loader2,
} from 'lucide-react';
import { auth, USE_FIREBASE } from '../firebase/config';
import { useAuthStore } from '../store/authStore';

interface ResetPasswordPageProps {
  mode: string;
  oobCode: string;
  onFinishToLogin: () => void;
  onFinishToHome: () => void;
}

export const ResetPasswordPage: React.FC<ResetPasswordPageProps> = ({
  mode,
  oobCode,
  onFinishToLogin,
  onFinishToHome,
}) => {
  const { resetPassword } = useAuthStore();

  const [stage, setStage] = useState<'verifying' | 'form' | 'success' | 'error'>('verifying');
  const [targetEmail, setTargetEmail] = useState<string>('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Quick resend state when code is expired/invalid
  const [resendEmail, setResendEmail] = useState('');
  const [resendStatus, setResendStatus] = useState<string | null>(null);
  const [resending, setResending] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const validateAction = async () => {
      if (!USE_FIREBASE || !auth || !oobCode) {
        if (!cancelled) {
          setErrorMsg('Authentication service unavailable or missing reset token.');
          setStage('error');
        }
        return;
      }

      try {
        if (mode === 'resetPassword') {
          const email = await verifyPasswordResetCode(auth, oobCode);
          if (!cancelled) {
            setTargetEmail(email);
            setResendEmail(email);
            setStage('form');
          }
        } else if (mode === 'verifyEmail' || mode === 'recoverEmail') {
          await applyActionCode(auth, oobCode);
          if (!cancelled) {
            setStage('success');
          }
        } else {
          if (!cancelled) {
            setErrorMsg('Unsupported security action link.');
            setStage('error');
          }
        }
      } catch (err: any) {
        if (cancelled) return;
        const friendly =
          err?.code === 'auth/expired-action-code'
            ? 'This password reset link has expired. Request a fresh link below.'
            : err?.code === 'auth/invalid-action-code'
            ? 'This link is invalid or has already been used. Please request a new reset link.'
            : err?.message || 'Unable to verify this security link.';
        setErrorMsg(friendly);
        setStage('error');
      }
    };

    validateAction();
    return () => {
      cancelled = true;
    };
  }, [mode, oobCode]);

  const hasMinLen = newPassword.length >= 6;
  const hasStrongMix =
    newPassword.length >= 8 && /[A-Za-z]/.test(newPassword) && /[0-9]/.test(newPassword);
  const passwordsMatch = newPassword.length > 0 && newPassword === confirmPassword;

  const strengthLabel = !newPassword
    ? ''
    : newPassword.length < 6
    ? 'Too Short'
    : hasStrongMix
    ? 'Strong'
    : 'Fair';
  const strengthColor =
    strengthLabel === 'Strong'
      ? '#10B981'
      : strengthLabel === 'Fair'
      ? '#F59E0B'
      : '#EF4444';
  const strengthWidth =
    strengthLabel === 'Strong' ? '100%' : strengthLabel === 'Fair' ? '60%' : '28%';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth) return;
    setErrorMsg(null);

    if (!hasMinLen) {
      setErrorMsg('Password must be at least 6 characters long.');
      return;
    }
    if (!passwordsMatch) {
      setErrorMsg('Passwords do not match. Please enter the same password in both fields.');
      return;
    }

    setSubmitting(true);
    try {
      await confirmPasswordReset(auth, oobCode, newPassword);
      setStage('success');
    } catch (err: any) {
      const friendly =
        err?.code === 'auth/weak-password'
          ? 'Please choose a stronger password (at least 6 characters).'
          : err?.code === 'auth/expired-action-code' || err?.code === 'auth/invalid-action-code'
          ? 'This reset link expired or was already used. Request a fresh link below.'
          : err?.message || 'Failed to update password.';
      setErrorMsg(friendly);
      if (err?.code === 'auth/expired-action-code' || err?.code === 'auth/invalid-action-code') {
        setStage('error');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleResend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resendEmail.trim()) return;
    setResending(true);
    setResendStatus(null);
    setErrorMsg(null);
    try {
      const msg = await resetPassword(resendEmail.trim());
      setResendStatus(msg);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Could not send reset email.');
    } finally {
      setResending(false);
    }
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #0b1120 0%, #1e1b4b 52%, #0f172a 100%)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px 16px',
        position: 'relative',
        overflow: 'hidden',
        fontFamily: 'Inter, system-ui, -apple-system, sans-serif',
      }}
    >
      {/* Ambient Background Glows */}
      <div
        style={{
          position: 'absolute',
          top: '-120px',
          left: '-120px',
          width: '420px',
          height: '420px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(99, 102, 241, 0.24) 0%, rgba(99, 102, 241, 0) 70%)',
          pointerEvents: 'none',
        }}
      />
      <div
        style={{
          position: 'absolute',
          bottom: '-140px',
          right: '-120px',
          width: '420px',
          height: '420px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(20, 184, 166, 0.18) 0%, rgba(20, 184, 166, 0) 70%)',
          pointerEvents: 'none',
        }}
      />

      {/* Brand Header */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          marginBottom: '22px',
          zIndex: 1,
        }}
      >
        <div
          style={{
            width: '40px',
            height: '40px',
            borderRadius: '12px',
            background: 'linear-gradient(135deg, #6366f1 0%, #14b8a6 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 8px 24px rgba(99, 102, 241, 0.35)',
          }}
        >
          <ShieldCheck size={22} color="#ffffff" />
        </div>
        <div>
          <div style={{ color: '#ffffff', fontWeight: 800, fontSize: '1.25rem', letterSpacing: '-0.02em' }}>
            TripSync
          </div>
          <div style={{ color: 'rgba(203, 213, 225, 0.8)', fontSize: '0.72rem', fontWeight: 600, letterSpacing: '0.06em', textTransform: 'uppercase' }}>
            Account Security Center
          </div>
        </div>
      </div>

      {/* Main Card */}
      <div
        style={{
          width: '100%',
          maxWidth: '450px',
          backgroundColor: '#ffffff',
          borderRadius: '24px',
          boxShadow: '0 25px 60px rgba(2, 6, 23, 0.45)',
          padding: '32px 28px',
          zIndex: 1,
          border: '1px solid rgba(226, 232, 240, 0.9)',
        }}
      >
        {stage === 'verifying' && (
          <div style={{ textAlign: 'center', padding: '28px 8px' }}>
            <div
              style={{
                width: '56px',
                height: '56px',
                borderRadius: '16px',
                backgroundColor: '#EEF2FF',
                color: '#4F46E5',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 16px',
              }}
            >
              <Loader2 size={28} className="animate-spin" />
            </div>
            <h2 style={{ fontSize: '1.3rem', fontWeight: 700, color: '#0F172A', margin: 0 }}>
              Verifying Security Link
            </h2>
            <p style={{ fontSize: '0.9rem', color: '#64748B', marginTop: '8px', lineHeight: 1.5 }}>
              Please wait while we validate your one-time security token...
            </p>
          </div>
        )}

        {stage === 'form' && (
          <div>
            <div style={{ textAlign: 'center', marginBottom: '22px' }}>
              <div
                style={{
                  width: '54px',
                  height: '54px',
                  borderRadius: '16px',
                  background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.14), rgba(20, 184, 166, 0.14))',
                  color: '#4F46E5',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: '0 auto 14px',
                }}
              >
                <KeyRound size={26} />
              </div>
              <h1 style={{ fontSize: '1.45rem', fontWeight: 800, color: '#0F172A', margin: 0 }}>
                Set a New Password
              </h1>
              <p style={{ fontSize: '0.88rem', color: '#64748B', marginTop: '6px' }}>
                Choose a strong password to protect your TripSync ledger and trips.
              </p>

              {targetEmail && (
                <div
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    marginTop: '12px',
                    padding: '6px 14px',
                    borderRadius: '999px',
                    backgroundColor: '#F1F5F9',
                    border: '1px solid #E2E8F0',
                    color: '#334155',
                    fontSize: '0.82rem',
                    fontWeight: 600,
                  }}
                >
                  <Mail size={14} color="#4F46E5" />
                  <span>{targetEmail}</span>
                </div>
              )}
            </div>

            {errorMsg && (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '10px',
                  padding: '12px 14px',
                  borderRadius: '12px',
                  backgroundColor: '#FEF2F2',
                  border: '1px solid #FECACA',
                  color: '#B91C1C',
                  fontSize: '0.84rem',
                  marginBottom: '16px',
                }}
              >
                <AlertTriangle size={17} style={{ flexShrink: 0, marginTop: '1px' }} />
                <span>{errorMsg}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
                  New Password
                </label>
                <div style={{ position: 'relative' }}>
                  <Lock size={16} color="#94A3B8" style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)' }} />
                  <input
                    type={showNew ? 'text' : 'password'}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Enter at least 6 characters"
                    required
                    style={{
                      width: '100%',
                      boxSizing: 'border-box',
                      padding: '12px 42px 12px 40px',
                      borderRadius: '12px',
                      border: '1px solid #CBD5E1',
                      fontSize: '0.94rem',
                      color: '#0F172A',
                      backgroundColor: '#F8FAFC',
                      outline: 'none',
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowNew(!showNew)}
                    style={{
                      position: 'absolute',
                      right: '12px',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      background: 'none',
                      border: 'none',
                      cursor: 'pointer',
                      color: '#64748B',
                      padding: '4px',
                    }}
                  >
                    {showNew ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                </div>

                {newPassword.length > 0 && (
                  <div style={{ marginTop: '8px' }}>
                    <div style={{ height: '5px', borderRadius: '999px', backgroundColor: '#E2E8F0', overflow: 'hidden' }}>
                      <div
                        style={{
                          width: strengthWidth,
                          height: '100%',
                          backgroundColor: strengthColor,
                          transition: 'width 0.25s ease, background-color 0.25s ease',
                        }}
                      />
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '5px', fontSize: '0.75rem', color: '#64748B' }}>
                      <span>{hasMinLen ? '✓ 6+ characters' : '• Minimum 6 characters required'}</span>
                      <span style={{ color: strengthColor, fontWeight: 700 }}>{strengthLabel}</span>
                    </div>
                  </div>
                )}
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
                  Confirm New Password
                </label>
                <div style={{ position: 'relative' }}>
                  <Lock size={16} color="#94A3B8" style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)' }} />
                  <input
                    type={showConfirm ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter your new password"
                    required
                    style={{
                      width: '100%',
                      boxSizing: 'border-box',
                      padding: '12px 42px 12px 40px',
                      borderRadius: '12px',
                      border: `1px solid ${
                        confirmPassword
                          ? passwordsMatch
                            ? '#10B981'
                            : '#F87171'
                          : '#CBD5E1'
                      }`,
                      fontSize: '0.94rem',
                      color: '#0F172A',
                      backgroundColor: '#F8FAFC',
                      outline: 'none',
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirm(!showConfirm)}
                    style={{
                      position: 'absolute',
                      right: '12px',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      background: 'none',
                      border: 'none',
                      cursor: 'pointer',
                      color: '#64748B',
                      padding: '4px',
                    }}
                  >
                    {showConfirm ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                </div>
                {confirmPassword.length > 0 && (
                  <div style={{ marginTop: '5px', fontSize: '0.76rem', fontWeight: 600, color: passwordsMatch ? '#059669' : '#DC2626' }}>
                    {passwordsMatch ? '✓ Passwords match' : 'Passwords do not match yet'}
                  </div>
                )}
              </div>

              <button
                type="submit"
                disabled={submitting || !hasMinLen || !passwordsMatch}
                style={{
                  marginTop: '6px',
                  width: '100%',
                  padding: '13px 18px',
                  borderRadius: '12px',
                  border: 'none',
                  background:
                    submitting || !hasMinLen || !passwordsMatch
                      ? '#94A3B8'
                      : 'linear-gradient(135deg, #4F46E5 0%, #6366F1 100%)',
                  color: '#ffffff',
                  fontSize: '0.95rem',
                  fontWeight: 700,
                  cursor: submitting || !hasMinLen || !passwordsMatch ? 'not-allowed' : 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  boxShadow:
                    submitting || !hasMinLen || !passwordsMatch
                      ? 'none'
                      : '0 10px 25px rgba(79, 70, 229, 0.32)',
                }}
              >
                {submitting ? 'Updating Password...' : 'Update Password'}
                {!submitting && <ArrowRight size={17} />}
              </button>
            </form>
          </div>
        )}

        {stage === 'success' && (
          <div style={{ textAlign: 'center', padding: '12px 4px' }}>
            <div
              style={{
                width: '64px',
                height: '64px',
                borderRadius: '20px',
                backgroundColor: '#ECFDF5',
                color: '#059669',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 16px',
              }}
            >
              <CheckCircle2 size={34} />
            </div>
            <h1 style={{ fontSize: '1.45rem', fontWeight: 800, color: '#0F172A', margin: 0 }}>
              {mode === 'verifyEmail'
                ? 'Email Verified!'
                : mode === 'recoverEmail'
                ? 'Email Restored!'
                : 'Password Updated!'}
            </h1>
            <p style={{ fontSize: '0.9rem', color: '#475569', marginTop: '10px', lineHeight: 1.55 }}>
              {mode === 'resetPassword'
                ? `Your password for ${targetEmail || 'your TripSync account'} has been updated securely. You can now sign in on the TripSync mobile app or web dashboard.`
                : 'Your TripSync account security action is complete.'}
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '24px' }}>
              <button
                type="button"
                onClick={onFinishToLogin}
                style={{
                  width: '100%',
                  padding: '13px 18px',
                  borderRadius: '12px',
                  border: 'none',
                  background: 'linear-gradient(135deg, #4F46E5 0%, #6366F1 100%)',
                  color: '#ffffff',
                  fontSize: '0.95rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                }}
              >
                <span>Sign In to TripSync</span>
                <ArrowRight size={17} />
              </button>
              <button
                type="button"
                onClick={onFinishToHome}
                style={{
                  width: '100%',
                  padding: '11px 18px',
                  borderRadius: '12px',
                  border: '1px solid #E2E8F0',
                  backgroundColor: '#F8FAFC',
                  color: '#334155',
                  fontSize: '0.88rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Back to TripSync Home
              </button>
            </div>
          </div>
        )}

        {stage === 'error' && (
          <div>
            <div style={{ textAlign: 'center', marginBottom: '20px' }}>
              <div
                style={{
                  width: '58px',
                  height: '58px',
                  borderRadius: '18px',
                  backgroundColor: '#FEF2F2',
                  color: '#DC2626',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: '0 auto 14px',
                }}
              >
                <AlertTriangle size={30} />
              </div>
              <h1 style={{ fontSize: '1.35rem', fontWeight: 800, color: '#0F172A', margin: 0 }}>
                Link Invalid or Expired
              </h1>
              <p style={{ fontSize: '0.88rem', color: '#64748B', marginTop: '8px', lineHeight: 1.5 }}>
                {errorMsg || 'This security link is no longer active.'}
              </p>
            </div>

            {resendStatus && (
              <div
                style={{
                  padding: '12px 14px',
                  borderRadius: '12px',
                  backgroundColor: '#ECFDF5',
                  border: '1px solid #A7F3D0',
                  color: '#047857',
                  fontSize: '0.84rem',
                  marginBottom: '16px',
                }}
              >
                {resendStatus}
              </div>
            )}

            <form onSubmit={handleResend} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <label style={{ fontSize: '0.82rem', fontWeight: 700, color: '#334155' }}>
                Request a New Reset Link
              </label>
              <input
                type="email"
                value={resendEmail}
                onChange={(e) => setResendEmail(e.target.value)}
                placeholder="you@example.com"
                required
                style={{
                  width: '100%',
                  boxSizing: 'border-box',
                  padding: '12px 14px',
                  borderRadius: '12px',
                  border: '1px solid #CBD5E1',
                  fontSize: '0.92rem',
                  color: '#0F172A',
                  backgroundColor: '#F8FAFC',
                }}
              />
              <button
                type="submit"
                disabled={resending}
                style={{
                  width: '100%',
                  padding: '12px 16px',
                  borderRadius: '12px',
                  border: 'none',
                  background: 'linear-gradient(135deg, #4F46E5 0%, #6366F1 100%)',
                  color: '#ffffff',
                  fontSize: '0.92rem',
                  fontWeight: 700,
                  cursor: resending ? 'not-allowed' : 'pointer',
                }}
              >
                {resending ? 'Sending Link...' : 'Send New Reset Link'}
              </button>
              <button
                type="button"
                onClick={onFinishToHome}
                style={{
                  width: '100%',
                  padding: '10px 16px',
                  borderRadius: '12px',
                  border: '1px solid #E2E8F0',
                  backgroundColor: '#F8FAFC',
                  color: '#334155',
                  fontSize: '0.86rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Back to TripSync Home
              </button>
            </form>
          </div>
        )}
      </div>

      {/* Footer */}
      <div style={{ marginTop: '20px', textAlign: 'center', color: 'rgba(148, 163, 184, 0.85)', fontSize: '0.76rem', zIndex: 1 }}>
        Protected by TripSync End-to-End Firebase Auth • Do not share your reset link with anyone.
      </div>
    </div>
  );
};
