import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, KeyRound, ShieldCheck, User } from 'lucide-react';
import { getSetupStatus, loginUser, setupAdminNote } from '../lib/api';
import type { AuthUser } from '../types/mindmap';
import { VietnamFlagIcon } from './HistoricalIcons';

interface LoginScreenProps {
  backgroundUrl: string;
  onSuccess: (user: AuthUser) => void;
}

export function LoginScreen({ backgroundUrl, onSuccess }: LoginScreenProps) {
  const [name, setName] = useState('');
  const [note, setNote] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [adminConfigured, setAdminConfigured] = useState<boolean>(true);
  const [showSetupForm, setShowSetupForm] = useState(false);
  const [setupNoteValue, setSetupNoteValue] = useState('');
  const [setupConfirmValue, setSetupConfirmValue] = useState('');
  const [setupSuccess, setSetupSuccess] = useState<string | null>(null);

  useEffect(() => {
    getSetupStatus()
      .then((res) => setAdminConfigured(res.adminConfigured))
      .catch(() => setAdminConfigured(true));
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!name.trim()) {
      setError('Vui lòng nhập họ và tên của bạn để bắt đầu.');
      return;
    }

    setSubmitting(true);
    try {
      const result = await loginUser(name.trim(), note);
      onSuccess(result.user);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không thể đăng nhập.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleFirstRunSetup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSetupSuccess(null);

    if (setupNoteValue.trim().length < 3) {
      setError('Mã Note quản trị phải có ít nhất 3 ký tự.');
      return;
    }
    if (setupNoteValue.trim() !== setupConfirmValue.trim()) {
      setError('Hai lần nhập mã Note không khớp.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await setupAdminNote(setupNoteValue.trim());
      setAdminConfigured(true);
      setShowSetupForm(false);
      setNote(setupNoteValue.trim());
      setSetupSuccess(res.message);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không thể thiết lập mã quản trị.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative min-h-screen w-full flex items-center justify-center px-4 py-10 overflow-hidden bg-[#110E0D]">
      {/* Backdrop */}
      <img
        src={backgroundUrl}
        alt="Không gian Di sản Lịch sử Việt Nam"
        className="absolute inset-0 w-full h-full object-cover opacity-35 scale-105"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-[#110E0D]/80 via-[#110E0D]/70 to-[#110E0D]" />

      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 w-full max-w-md bg-[#191412]/90 backdrop-blur-md border border-amber-200/20 rounded-2xl p-7 sm:p-9 shadow-2xl"
      >
        <div className="flex items-center gap-3 mb-5">
          <VietnamFlagIcon className="w-8 h-5 shrink-0 shadow-sm" />
          <span className="text-xs tracking-[0.16em] uppercase text-amber-300/90 font-medium">
            Tư liệu Lịch sử Việt Nam · 1911–1930
          </span>
        </div>

        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#F7F1E5] leading-tight text-balance">
          Hoạt động của Nguyễn Ái Quốc và Sự thành lập Đảng
        </h1>
        <p className="mt-2.5 text-sm text-stone-300 leading-relaxed">
          Nhập tên của bạn để bước vào sơ đồ tư duy tương tác. Người học để trống ô Note.
        </p>

        {setupSuccess && (
          <div className="mt-4 rounded-lg bg-emerald-950/60 border border-emerald-500/35 px-3.5 py-2.5 text-xs text-emerald-200">
            {setupSuccess}
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="mt-4 rounded-lg bg-red-950/70 border border-red-500/40 px-3.5 py-2.5 text-xs text-red-200 leading-relaxed"
          >
            {error}
          </div>
        )}

        {!showSetupForm ? (
          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <label htmlFor="login-name" className="block text-xs font-medium text-stone-300 mb-1.5">
                Họ và tên
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-amber-400/75 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="login-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ví dụ: Nguyễn Văn A"
                  maxLength={80}
                  autoFocus
                  className="w-full bg-[#110E0D]/90 border border-amber-200/20 rounded-xl pl-10 pr-4 py-2.5 text-sm text-[#F7F1E5] placeholder:text-stone-500 focus:outline-none focus:border-amber-400/70 transition-colors"
                />
              </div>
            </div>

            <div>
              <label htmlFor="login-note" className="block text-xs font-medium text-stone-300 mb-1.5">
                Note <span className="text-stone-500 font-normal">(để trống nếu là người học)</span>
              </label>
              <div className="relative">
                <KeyRound className="w-4 h-4 text-amber-400/75 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="login-note"
                  type="password"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Chỉ nhập nếu bạn là Quản trị viên"
                  maxLength={64}
                  autoComplete="off"
                  className="w-full bg-[#110E0D]/90 border border-amber-200/20 rounded-xl pl-10 pr-4 py-2.5 text-sm text-[#F7F1E5] placeholder:text-stone-500 focus:outline-none focus:border-amber-400/70 transition-colors"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full mt-2 inline-flex items-center justify-center gap-2 bg-red-800 hover:bg-red-700 disabled:opacity-60 text-amber-50 font-medium text-sm py-3 px-5 rounded-xl transition-colors cursor-pointer"
            >
              <span>{submitting ? 'Đang xác thực...' : 'Bắt đầu khám phá'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            {!adminConfigured && (
              <div className="pt-3 border-t border-amber-200/10 text-center">
                <button
                  type="button"
                  onClick={() => {
                    setError(null);
                    setShowSetupForm(true);
                  }}
                  className="inline-flex items-center gap-1.5 text-xs text-amber-300/90 hover:text-amber-200 underline underline-offset-4 cursor-pointer"
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Thiết lập mã Note quản trị lần đầu
                </button>
              </div>
            )}
          </form>
        ) : (
          <form onSubmit={handleFirstRunSetup} className="mt-6 space-y-4">
            <div className="rounded-lg bg-amber-950/35 border border-amber-400/25 p-3 text-xs text-amber-100 leading-relaxed">
              Hệ thống chưa cấu hình biến môi trường <code className="font-mono">ADMIN_NOTE</code>.
              Bạn có thể tạo mã Note quản trị ngay tại đây (được băm bảo mật trên máy chủ).
            </div>

            <div>
              <label htmlFor="setup-note" className="block text-xs font-medium text-stone-300 mb-1.5">
                Mã Note quản trị mới
              </label>
              <input
                id="setup-note"
                type="password"
                value={setupNoteValue}
                onChange={(e) => setSetupNoteValue(e.target.value)}
                placeholder="Nhập mã Note (ví dụ: 123)"
                maxLength={64}
                className="w-full bg-[#110E0D]/90 border border-amber-200/20 rounded-xl px-4 py-2.5 text-sm text-[#F7F1E5] focus:outline-none focus:border-amber-400/70"
              />
            </div>

            <div>
              <label htmlFor="setup-note-confirm" className="block text-xs font-medium text-stone-300 mb-1.5">
                Xác nhận mã Note
              </label>
              <input
                id="setup-note-confirm"
                type="password"
                value={setupConfirmValue}
                onChange={(e) => setSetupConfirmValue(e.target.value)}
                placeholder="Nhập lại mã Note"
                maxLength={64}
                className="w-full bg-[#110E0D]/90 border border-amber-200/20 rounded-xl px-4 py-2.5 text-sm text-[#F7F1E5] focus:outline-none focus:border-amber-400/70"
              />
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setError(null);
                  setShowSetupForm(false);
                }}
                className="flex-1 py-2.5 px-4 rounded-xl border border-amber-200/20 text-xs font-medium text-stone-300 hover:bg-white/5 cursor-pointer"
              >
                Quay lại
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="flex-1 py-2.5 px-4 rounded-xl bg-amber-600 hover:bg-amber-500 text-stone-950 text-xs font-semibold cursor-pointer"
              >
                {submitting ? 'Đang lưu...' : 'Lưu mã quản trị'}
              </button>
            </div>
          </form>
        )}
      </motion.div>
    </div>
  );
}
