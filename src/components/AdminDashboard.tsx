import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  CheckCircle2,
  Eye,
  FileText,
  Image as ImageIcon,
  LayoutDashboard,
  LogOut,
  Network,
  Palette,
  Play,
  Plus,
  RotateCcw,
  Save,
  Settings,
  Sparkles,
  Trash2,
  Upload,
  Volume2,
  X,
} from 'lucide-react';
import {
  addGalleryImage,
  createMindMapNode,
  deleteGalleryImage,
  deleteMindMapNode,
  fetchAdminOverview,
  reorderMindMapNodes,
  resetDefaultCurriculum,
  saveAdminSettings,
  updateMindMapNode,
  uploadGalleryImage,
} from '../lib/api';
import { getMotionConfig } from '../lib/animations';
import {
  ANIMATION_OPTIONS,
  type AnimationConfig,
  type AnimationPreset,
  type AuthUser,
  type BackgroundConfig,
  type GalleryImage,
  type MindMapNode,
  type MindMapPayload,
  type SiteSettings,
} from '../types/mindmap';
import { SafeImage } from './SafeImage';

type AdminTab =
  | 'overview'
  | 'mindmap'
  | 'content'
  | 'images'
  | 'backgrounds'
  | 'animations'
  | 'settings';

interface AdminDashboardProps {
  user: AuthUser;
  data: MindMapPayload;
  onDataUpdated: (next: MindMapPayload) => void;
  onRefreshFromServer: () => Promise<void>;
  onExitToSite: () => void;
  onLogout: () => void;
}

interface ToastState {
  type: 'success' | 'error';
  message: string;
}

export function AdminDashboard({
  user,
  data,
  onDataUpdated,
  onRefreshFromServer,
  onExitToSite,
  onLogout,
}: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [toast, setToast] = useState<ToastState | null>(null);
  const [saving, setSaving] = useState(false);

  // Overview stats
  const [overview, setOverview] = useState<{
    stats: { branchCount: number; subNodeCount: number; imageCount: number; backgroundCount: number };
    recentUsers: { id: string; name: string; role: string; lastLoginAt: string }[];
  } | null>(null);

  // Node Editor & Live Preview state
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(
    data.nodes.find((n) => !n.parentId)?.id || null
  );
  const [isCreatingNode, setIsCreatingNode] = useState(false);
  const [nodeDraft, setNodeDraft] = useState<{
    parentId: string | null;
    title: string;
    shortLabel: string;
    content: string;
    yearBadge: string;
    imageUrl: string;
    animation: AnimationPreset;
    color: string;
    order: number;
  }>({
    parentId: null,
    title: '',
    shortLabel: '',
    content: '',
    yearBadge: '',
    imageUrl: '',
    animation: 'cinematic',
    color: '#B91C1C',
    order: 1,
  });

  // Delete confirmation modal
  const [confirmDelete, setConfirmDelete] = useState<{
    kind: 'node' | 'image' | 'reset';
    id: string;
    label: string;
  } | null>(null);

  // Content & Site Settings draft
  const [settingsDraft, setSettingsDraft] = useState<SiteSettings>(data.settings);

  // Backgrounds draft
  const [backgroundsDraft, setBackgroundsDraft] = useState<BackgroundConfig[]>(data.backgrounds);

  // Animations draft + Preview key
  const [animationsDraft, setAnimationsDraft] = useState<AnimationConfig[]>(data.animations);
  const [previewAnimPreset, setPreviewAnimPreset] = useState<AnimationPreset>('cinematic');
  const [previewAnimTrigger, setPreviewAnimTrigger] = useState(0);

  // Image manager form
  const [newImgTitle, setNewImgTitle] = useState('');
  const [newImgUrl, setNewImgUrl] = useState('');
  const [newImgAlt, setNewImgAlt] = useState('');
  const [newImgCategory, setNewImgCategory] = useState('history');

  const notify = (type: 'success' | 'error', message: string) => {
    setToast({ type, message });
    window.setTimeout(() => {
      setToast((prev) => (prev?.message === message ? null : prev));
    }, 3500);
  };

  useEffect(() => {
    setSettingsDraft(data.settings);
    setBackgroundsDraft(data.backgrounds);
    setAnimationsDraft(data.animations);
  }, [data]);

  useEffect(() => {
    if (activeTab === 'overview') {
      fetchAdminOverview()
        .then(setOverview)
        .catch(() => {});
    }
  }, [activeTab]);

  const branches = useMemo(
    () => data.nodes.filter((n) => !n.parentId).sort((a, b) => a.order - b.order),
    [data.nodes]
  );

  const subNodesByParent = useMemo(() => {
    const map: Record<string, MindMapNode[]> = {};
    for (const node of data.nodes) {
      if (node.parentId) {
        if (!map[node.parentId]) map[node.parentId] = [];
        map[node.parentId].push(node);
      }
    }
    for (const key of Object.keys(map)) {
      map[key].sort((a, b) => a.order - b.order);
    }
    return map;
  }, [data.nodes]);

  const adminBg = useMemo(
    () => data.backgrounds.find((b) => b.target === 'admin'),
    [data.backgrounds]
  );

  // Sync selected node into draft
  useEffect(() => {
    if (isCreatingNode) return;
    const found = data.nodes.find((n) => n.id === selectedNodeId);
    if (found) {
      setNodeDraft({
        parentId: found.parentId,
        title: found.title,
        shortLabel: found.shortLabel,
        content: found.content,
        yearBadge: found.yearBadge,
        imageUrl: found.imageUrl,
        animation: found.animation,
        color: found.color,
        order: found.order,
      });
    }
  }, [selectedNodeId, data.nodes, isCreatingNode]);

  const startCreateMajorBranch = () => {
    setIsCreatingNode(true);
    setSelectedNodeId(null);
    setNodeDraft({
      parentId: null,
      title: '',
      shortLabel: '',
      content: '',
      yearBadge: '',
      imageUrl: data.images[0]?.url || '',
      animation: 'cinematic',
      color: '#B91C1C',
      order: branches.length + 1,
    });
  };

  const startCreateSubNode = (parentId: string) => {
    const parent = data.nodes.find((n) => n.id === parentId);
    const siblings = subNodesByParent[parentId] || [];
    setIsCreatingNode(true);
    setSelectedNodeId(null);
    setNodeDraft({
      parentId,
      title: '',
      shortLabel: '',
      content: '',
      yearBadge: '',
      imageUrl: parent?.imageUrl || data.images[0]?.url || '',
      animation: 'fade',
      color: parent?.color || '#B91C1C',
      order: siblings.length + 1,
    });
  };

  const handleSaveNode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nodeDraft.title.trim() || !nodeDraft.content.trim()) {
      notify('error', 'Vui lòng nhập đầy đủ Tên nhánh và Nội dung.');
      return;
    }
    setSaving(true);
    try {
      if (isCreatingNode) {
        const res = await createMindMapNode(nodeDraft);
        await onRefreshFromServer();
        setIsCreatingNode(false);
        setSelectedNodeId(res.node.id);
        notify('success', 'Đã thêm nhánh mới và lưu vào cơ sở dữ liệu.');
      } else if (selectedNodeId) {
        await updateMindMapNode(selectedNodeId, nodeDraft);
        await onRefreshFromServer();
        notify('success', 'Đã lưu thay đổi nhánh vào cơ sở dữ liệu.');
      }
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Không thể lưu nhánh.');
    } finally {
      setSaving(false);
    }
  };

  const handleMoveOrder = async (list: MindMapNode[], index: number, dir: -1 | 1) => {
    const targetIndex = index + dir;
    if (targetIndex < 0 || targetIndex >= list.length) return;
    const copy = [...list];
    const [moved] = copy.splice(index, 1);
    copy.splice(targetIndex, 0, moved);
    const payload = copy.map((item, idx) => ({ id: item.id, order: idx + 1 }));
    try {
      await reorderMindMapNodes(payload);
      await onRefreshFromServer();
      notify('success', 'Đã cập nhật thứ tự nhánh.');
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Không thể sắp xếp.');
    }
  };

  const handleConfirmDelete = async () => {
    if (!confirmDelete) return;
    setSaving(true);
    try {
      if (confirmDelete.kind === 'node') {
        await deleteMindMapNode(confirmDelete.id);
        await onRefreshFromServer();
        if (selectedNodeId === confirmDelete.id) {
          setSelectedNodeId(branches[0]?.id || null);
        }
        notify('success', 'Đã xóa nhánh khỏi cơ sở dữ liệu.');
      } else if (confirmDelete.kind === 'image') {
        await deleteGalleryImage(confirmDelete.id);
        await onRefreshFromServer();
        notify('success', 'Đã xóa hình ảnh.');
      } else if (confirmDelete.kind === 'reset') {
        const next = await resetDefaultCurriculum();
        onDataUpdated(next);
        notify('success', 'Đã khôi phục nội dung lịch sử chuẩn mặc định.');
      }
      setConfirmDelete(null);
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Thao tác thất bại.');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveSettingsOnly = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setSaving(true);
    try {
      const next = await saveAdminSettings({ settings: settingsDraft });
      onDataUpdated(next);
      notify('success', 'Đã lưu nội dung và cài đặt vào cơ sở dữ liệu.');
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Không thể lưu cài đặt.');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveBackgrounds = async () => {
    setSaving(true);
    try {
      const next = await saveAdminSettings({ backgrounds: backgroundsDraft });
      onDataUpdated(next);
      notify('success', 'Đã lưu cấu hình Background cho toàn hệ thống.');
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Không thể lưu Background.');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveAnimations = async () => {
    setSaving(true);
    try {
      const next = await saveAdminSettings({ animations: animationsDraft });
      onDataUpdated(next);
      notify('success', 'Đã lưu cấu hình Animation vào cơ sở dữ liệu.');
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Không thể lưu Animation.');
    } finally {
      setSaving(false);
    }
  };

  const handleAddImageUrl = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newImgTitle.trim() || !newImgUrl.trim()) {
      notify('error', 'Vui lòng nhập tên và đường dẫn hình ảnh.');
      return;
    }
    setSaving(true);
    try {
      await addGalleryImage({
        title: newImgTitle.trim(),
        url: newImgUrl.trim(),
        altText: newImgAlt.trim() || newImgTitle.trim(),
        category: newImgCategory,
      });
      await onRefreshFromServer();
      setNewImgTitle('');
      setNewImgUrl('');
      setNewImgAlt('');
      notify('success', 'Đã thêm hình ảnh mới vào thư viện.');
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Không thể thêm hình ảnh.');
    } finally {
      setSaving(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 3 * 1024 * 1024) {
      notify('error', 'Ảnh tải lên không được vượt quá 3MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = async () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : '';
      if (!dataUrl) return;
      setSaving(true);
      try {
        await uploadGalleryImage({
          title: newImgTitle.trim() || file.name.replace(/\.[^.]+$/, ''),
          altText: newImgAlt.trim() || file.name,
          category: newImgCategory,
          dataUrl,
        });
        await onRefreshFromServer();
        setNewImgTitle('');
        setNewImgAlt('');
        notify('success', 'Đã tải ảnh lên và lưu vĩnh viễn trong cơ sở dữ liệu.');
      } catch (err) {
        notify('error', err instanceof Error ? err.message : 'Lỗi tải ảnh lên.');
      } finally {
        setSaving(false);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const previewMotion = getMotionConfig(
    activeTab === 'animations' ? previewAnimPreset : nodeDraft.animation,
    480
  );

  const navItems: { id: AdminTab; label: string; icon: React.ReactNode }[] = [
    { id: 'overview', label: 'Tổng quan', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'mindmap', label: 'Sơ đồ tư duy', icon: <Network className="w-4 h-4" /> },
    { id: 'content', label: 'Nội dung', icon: <FileText className="w-4 h-4" /> },
    { id: 'images', label: 'Hình ảnh', icon: <ImageIcon className="w-4 h-4" /> },
    { id: 'backgrounds', label: 'Background', icon: <Palette className="w-4 h-4" /> },
    { id: 'animations', label: 'Animation', icon: <Sparkles className="w-4 h-4" /> },
    { id: 'settings', label: 'Cài đặt', icon: <Settings className="w-4 h-4" /> },
  ];

  return (
    <div className="relative min-h-screen bg-[#110E0D] text-[#F5EFE6]">
      {adminBg?.imageUrl && (
        <img
          src={adminBg.imageUrl}
          alt="Nền quản trị"
          className="fixed inset-0 w-full h-full object-cover opacity-20 pointer-events-none"
        />
      )}
      <div
        className="fixed inset-0 bg-[#110E0D] pointer-events-none"
        style={{ opacity: adminBg?.overlayOpacity ?? 0.88 }}
      />

      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          className={`fixed top-5 right-5 z-50 flex items-center gap-2.5 px-4 py-3 rounded-xl border shadow-2xl text-sm ${
            toast.type === 'success'
              ? 'bg-emerald-950/95 border-emerald-500/40 text-emerald-100'
              : 'bg-red-950/95 border-red-500/40 text-red-100'
          }`}
        >
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{toast.message}</span>
        </div>
      )}

      {/* Confirmation Modal */}
      {confirmDelete && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-2xl bg-[#191412] border border-amber-200/25 p-6 shadow-2xl">
            <h3 className="font-display text-xl font-bold text-amber-100">Xác nhận thao tác</h3>
            <p className="mt-2.5 text-sm text-stone-300 leading-relaxed">
              {confirmDelete.kind === 'reset'
                ? 'Bạn có chắc chắn muốn khôi phục toàn bộ nội dung về bộ dữ liệu lịch sử chuẩn ban đầu? Các nhánh tùy chỉnh sẽ bị thay thế.'
                : `Bạn có chắc chắn muốn xóa "${confirmDelete.label}"? Hành động này sẽ cập nhật ngay trên cơ sở dữ liệu.`}
            </p>
            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setConfirmDelete(null)}
                className="px-4 py-2 rounded-xl border border-amber-200/20 text-xs font-medium text-stone-300 hover:bg-white/5 cursor-pointer"
              >
                Hủy bỏ
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={handleConfirmDelete}
                className="px-4 py-2 rounded-xl bg-red-700 hover:bg-red-600 text-white text-xs font-semibold cursor-pointer"
              >
                {saving ? 'Đang xử lý...' : 'Xác nhận xóa'}
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="relative z-10 flex flex-col lg:flex-row min-h-screen">
        {/* Sidebar */}
        <aside className="w-full lg:w-64 shrink-0 bg-[#161210]/95 border-b lg:border-b-0 lg:border-r border-amber-200/15 p-4 lg:p-5 flex flex-col justify-between">
          <div>
            <div className="pb-4 mb-4 border-b border-amber-200/15">
              <p className="text-xs uppercase tracking-widest text-amber-300/80">Quản trị viên</p>
              <h2 className="font-display text-lg font-bold text-[#F7F1E5] mt-1 truncate">
                {user.name}
              </h2>
            </div>

            <nav className="flex lg:flex-col gap-1.5 overflow-x-auto lg:overflow-visible pb-2 lg:pb-0">
              {navItems.map((item) => {
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveTab(item.id)}
                    className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      active
                        ? 'bg-red-800/90 text-amber-50 border border-amber-300/30'
                        : 'text-stone-300 hover:bg-white/5 hover:text-amber-100'
                    }`}
                  >
                    {item.icon}
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="hidden lg:flex flex-col gap-2 pt-4 border-t border-amber-200/15">
            <button
              type="button"
              onClick={onExitToSite}
              className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-medium text-amber-200 bg-[#221B18] hover:bg-[#2B221E] border border-amber-200/20 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Xem website trực tiếp</span>
            </button>
            <button
              type="button"
              onClick={onLogout}
              className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-medium text-stone-300 hover:text-red-300 hover:bg-red-950/30 cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>Đăng xuất</span>
            </button>
          </div>
        </aside>

        {/* Main Admin Content */}
        <main className="flex-1 p-5 sm:p-8 overflow-y-auto">
          {/* Mobile top actions */}
          <div className="flex lg:hidden items-center justify-between gap-3 mb-5 pb-4 border-b border-amber-200/15">
            <button
              type="button"
              onClick={onExitToSite}
              className="inline-flex items-center gap-1.5 text-xs text-amber-200 bg-[#221B18] px-3 py-2 rounded-lg border border-amber-200/20"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Về trang chủ</span>
            </button>
            <button
              type="button"
              onClick={onLogout}
              className="inline-flex items-center gap-1.5 text-xs text-stone-300 px-3 py-2 rounded-lg border border-amber-200/15"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Đăng xuất</span>
            </button>
          </div>

          {/* TAB: OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="space-y-6 max-w-5xl">
              <div>
                <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#F7F1E5]">
                  Bảng điều khiển Quản trị
                </h1>
                <p className="mt-1 text-sm text-stone-300">
                  Mọi chỉnh sửa tại đây được lưu trực tiếp vào cơ sở dữ liệu máy chủ và đồng bộ cho tất cả người học.
                </p>
              </div>

              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="rounded-xl bg-[#191412] border border-amber-200/15 p-4">
                  <p className="text-xs text-stone-400">Nhánh lớn</p>
                  <p className="mt-1 font-mono tabular-nums text-2xl font-bold text-amber-200">
                    {overview?.stats.branchCount ?? branches.length}
                  </p>
                </div>
                <div className="rounded-xl bg-[#191412] border border-amber-200/15 p-4">
                  <p className="text-xs text-stone-400">Nhánh nhỏ / Ý chính</p>
                  <p className="mt-1 font-mono tabular-nums text-2xl font-bold text-amber-200">
                    {overview?.stats.subNodeCount ?? data.nodes.filter((n) => n.parentId).length}
                  </p>
                </div>
                <div className="rounded-xl bg-[#191412] border border-amber-200/15 p-4">
                  <p className="text-xs text-stone-400">Hình ảnh thư viện</p>
                  <p className="mt-1 font-mono tabular-nums text-2xl font-bold text-amber-200">
                    {overview?.stats.imageCount ?? data.images.length}
                  </p>
                </div>
                <div className="rounded-xl bg-[#191412] border border-amber-200/15 p-4">
                  <p className="text-xs text-stone-400">Cấu hình nền</p>
                  <p className="mt-1 font-mono tabular-nums text-2xl font-bold text-amber-200">
                    {overview?.stats.backgroundCount ?? data.backgrounds.length}
                  </p>
                </div>
              </div>

              <div className="rounded-2xl bg-[#191412] border border-amber-200/15 p-5">
                <h2 className="text-sm font-semibold text-amber-200 mb-3">
                  Lượt truy cập gần đây
                </h2>
                {!overview?.recentUsers?.length ? (
                  <p className="text-xs text-stone-400">Chưa có dữ liệu phiên truy cập.</p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs sm:text-sm">
                      <thead>
                        <tr className="border-b border-amber-200/15 text-stone-400">
                          <th className="py-2.5 pr-4 font-medium">Tên người dùng</th>
                          <th className="py-2.5 pr-4 font-medium">Vai trò</th>
                          <th className="py-2.5 font-medium text-right">Thời gian</th>
                        </tr>
                      </thead>
                      <tbody>
                        {overview.recentUsers.map((u) => (
                          <tr key={u.id} className="border-b border-amber-200/10 last:border-0">
                            <td className="py-2.5 pr-4 text-[#F5EFE6]">{u.name}</td>
                            <td className="py-2.5 pr-4 text-stone-300">
                              {u.role === 'admin' ? 'Quản trị viên' : 'Người học'}
                            </td>
                            <td className="py-2.5 text-right font-mono tabular-nums text-stone-400">
                              {new Date(u.lastLoginAt).toLocaleString('vi-VN')}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB: MINDMAP MANAGER + LIVE PREVIEW */}
          {activeTab === 'mindmap' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h1 className="font-display text-2xl font-bold text-[#F7F1E5]">
                    Quản lý Sơ đồ tư duy
                  </h1>
                  <p className="text-xs sm:text-sm text-stone-300 mt-1">
                    Chỉnh sửa, thêm mới, sắp xếp hoặc xóa nhánh lớn và nhánh nhỏ. Xem trước trực tiếp trước khi lưu.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={startCreateMajorBranch}
                  className="inline-flex items-center gap-2 bg-red-800 hover:bg-red-700 text-amber-50 text-xs font-semibold px-4 py-2.5 rounded-xl cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Plus className="w-4 h-4" />
                  <span>Thêm nhánh lớn</span>
                </button>
              </div>

              <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
                {/* Tree List */}
                <div className="xl:col-span-4 space-y-3">
                  {branches.map((branch, bIdx) => {
                    const children = subNodesByParent[branch.id] || [];
                    const isSelected = !isCreatingNode && selectedNodeId === branch.id;
                    return (
                      <div
                        key={branch.id}
                        className="rounded-xl bg-[#191412] border border-amber-200/15 overflow-hidden"
                      >
                        <div
                          className={`flex items-center justify-between gap-2 p-3 transition-colors ${
                            isSelected ? 'bg-red-950/60' : 'hover:bg-white/5'
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => {
                              setIsCreatingNode(false);
                              setSelectedNodeId(branch.id);
                            }}
                            className="flex-1 text-left min-w-0 cursor-pointer"
                          >
                            <p className="text-xs text-amber-300 font-mono tabular-nums">
                              Nhánh {bIdx + 1} · {branch.yearBadge || 'Tổng quát'}
                            </p>
                            <p className="text-sm font-semibold text-[#F7F1E5] truncate">
                              {branch.title}
                            </p>
                          </button>
                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              title="Di chuyển lên"
                              onClick={() => handleMoveOrder(branches, bIdx, -1)}
                              className="p-1.5 rounded-lg text-stone-400 hover:text-amber-200 hover:bg-white/5 cursor-pointer"
                            >
                              <ArrowUp className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              title="Di chuyển xuống"
                              onClick={() => handleMoveOrder(branches, bIdx, 1)}
                              className="p-1.5 rounded-lg text-stone-400 hover:text-amber-200 hover:bg-white/5 cursor-pointer"
                            >
                              <ArrowDown className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              title="Thêm nhánh nhỏ"
                              onClick={() => startCreateSubNode(branch.id)}
                              className="p-1.5 rounded-lg text-amber-300 hover:bg-amber-500/15 cursor-pointer"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              title="Xóa nhánh lớn"
                              onClick={() =>
                                setConfirmDelete({ kind: 'node', id: branch.id, label: branch.title })
                              }
                              className="p-1.5 rounded-lg text-stone-400 hover:text-red-400 hover:bg-red-950/40 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        {children.length > 0 && (
                          <div className="border-t border-amber-200/10 bg-[#14100F] px-3 py-2 space-y-1">
                            {children.map((sub, sIdx) => {
                              const subActive = !isCreatingNode && selectedNodeId === sub.id;
                              return (
                                <div
                                  key={sub.id}
                                  className={`flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg text-xs ${
                                    subActive
                                      ? 'bg-amber-500/15 text-amber-100'
                                      : 'text-stone-300 hover:bg-white/5'
                                  }`}
                                >
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setIsCreatingNode(false);
                                      setSelectedNodeId(sub.id);
                                    }}
                                    className="flex-1 text-left truncate cursor-pointer"
                                  >
                                    <span className="font-mono tabular-nums text-amber-300/80 mr-1.5">
                                      {sIdx + 1}.
                                    </span>
                                    {sub.title}
                                  </button>
                                  <div className="flex items-center gap-0.5 shrink-0">
                                    <button
                                      type="button"
                                      onClick={() => handleMoveOrder(children, sIdx, -1)}
                                      className="p-1 text-stone-500 hover:text-amber-200 cursor-pointer"
                                    >
                                      <ArrowUp className="w-3 h-3" />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => handleMoveOrder(children, sIdx, 1)}
                                      className="p-1 text-stone-500 hover:text-amber-200 cursor-pointer"
                                    >
                                      <ArrowDown className="w-3 h-3" />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setConfirmDelete({
                                          kind: 'node',
                                          id: sub.id,
                                          label: sub.title,
                                        })
                                      }
                                      className="p-1 text-stone-500 hover:text-red-400 cursor-pointer"
                                    >
                                      <Trash2 className="w-3 h-3" />
                                    </button>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Node Edit Form */}
                <form
                  onSubmit={handleSaveNode}
                  className="xl:col-span-4 rounded-2xl bg-[#191412] border border-amber-200/15 p-5 space-y-4"
                >
                  <div className="flex items-center justify-between border-b border-amber-200/15 pb-3">
                    <h2 className="font-display text-lg font-bold text-amber-100">
                      {isCreatingNode
                        ? nodeDraft.parentId
                          ? 'Thêm nhánh nhỏ mới'
                          : 'Thêm nhánh lớn mới'
                        : 'Chỉnh sửa nhánh'}
                    </h2>
                    {isCreatingNode && (
                      <button
                        type="button"
                        onClick={() => {
                          setIsCreatingNode(false);
                          setSelectedNodeId(branches[0]?.id || null);
                        }}
                        className="text-xs text-stone-400 hover:text-white cursor-pointer"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-stone-300 mb-1">
                      Tên nhánh
                    </label>
                    <input
                      type="text"
                      value={nodeDraft.title}
                      onChange={(e) => setNodeDraft({ ...nodeDraft, title: e.target.value })}
                      className="w-full bg-[#110E0D] border border-amber-200/20 rounded-xl px-3.5 py-2 text-sm text-[#F5EFE6]"
                      placeholder="Nhập tiêu đề nhánh..."
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-stone-300 mb-1">
                        Mốc thời gian
                      </label>
                      <input
                        type="text"
                        value={nodeDraft.yearBadge}
                        onChange={(e) => setNodeDraft({ ...nodeDraft, yearBadge: e.target.value })}
                        className="w-full bg-[#110E0D] border border-amber-200/20 rounded-xl px-3 py-2 text-sm text-[#F5EFE6]"
                        placeholder="Ví dụ: 5/6/1911"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-stone-300 mb-1">
                        Màu nhánh
                      </label>
                      <input
                        type="color"
                        value={nodeDraft.color}
                        onChange={(e) => setNodeDraft({ ...nodeDraft, color: e.target.value })}
                        className="w-full h-9 bg-[#110E0D] border border-amber-200/20 rounded-xl p-1 cursor-pointer"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-stone-300 mb-1">
                      Nội dung lịch sử (1–3 câu súc tích)
                    </label>
                    <textarea
                      rows={4}
                      value={nodeDraft.content}
                      onChange={(e) => setNodeDraft({ ...nodeDraft, content: e.target.value })}
                      className="w-full bg-[#110E0D] border border-amber-200/20 rounded-xl px-3.5 py-2 text-sm text-[#F5EFE6]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-stone-300 mb-1">
                      Hình ảnh minh họa (URL hoặc chọn từ thư viện)
                    </label>
                    <input
                      type="text"
                      value={nodeDraft.imageUrl}
                      onChange={(e) => setNodeDraft({ ...nodeDraft, imageUrl: e.target.value })}
                      className="w-full bg-[#110E0D] border border-amber-200/20 rounded-xl px-3.5 py-2 text-xs text-[#F5EFE6]"
                    />
                    <select
                      value=""
                      onChange={(e) => {
                        if (e.target.value) setNodeDraft({ ...nodeDraft, imageUrl: e.target.value });
                      }}
                      className="mt-2 w-full bg-[#110E0D] border border-amber-200/20 rounded-xl px-3 py-2 text-xs text-stone-300"
                    >
                      <option value="">-- Chọn nhanh ảnh từ thư viện --</option>
                      {data.images.map((img) => (
                        <option key={img.id} value={img.url}>
                          {img.title}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-stone-300 mb-1">
                        Animation
                      </label>
                      <select
                        value={nodeDraft.animation}
                        onChange={(e) =>
                          setNodeDraft({
                            ...nodeDraft,
                            animation: e.target.value as AnimationPreset,
                          })
                        }
                        className="w-full bg-[#110E0D] border border-amber-200/20 rounded-xl px-3 py-2 text-xs text-[#F5EFE6]"
                      >
                        {ANIMATION_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-stone-300 mb-1">
                        Thứ tự hiển thị
                      </label>
                      <input
                        type="number"
                        min={1}
                        value={nodeDraft.order}
                        onChange={(e) =>
                          setNodeDraft({ ...nodeDraft, order: Number(e.target.value) || 1 })
                        }
                        className="w-full bg-[#110E0D] border border-amber-200/20 rounded-xl px-3 py-2 text-xs text-[#F5EFE6]"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={saving}
                    className="w-full inline-flex items-center justify-center gap-2 bg-amber-600 hover:bg-amber-500 disabled:opacity-60 text-stone-950 font-semibold text-xs sm:text-sm py-2.5 px-4 rounded-xl cursor-pointer"
                  >
                    <Save className="w-4 h-4" />
                    <span>{isCreatingNode ? 'LƯU NHÁNH' : 'LƯU THAY ĐỔI'}</span>
                  </button>
                </form>

                {/* LIVE PREVIEW PANE */}
                <div className="xl:col-span-4 rounded-2xl bg-[#191412] border border-amber-400/30 p-5 space-y-4">
                  <div className="flex items-center justify-between border-b border-amber-200/15 pb-3">
                    <span className="inline-flex items-center gap-2 text-xs font-semibold tracking-widest uppercase text-amber-300">
                      <Eye className="w-4 h-4" />
                      LIVE PREVIEW
                    </span>
                    <span className="text-xs text-stone-400">Chưa lưu cho tới khi bấm Lưu</span>
                  </div>

                  <motion.div
                    key={`${nodeDraft.animation}-${nodeDraft.title}-${previewAnimTrigger}`}
                    initial={previewMotion.initial}
                    animate={previewMotion.animate}
                    transition={previewMotion.transition}
                    style={{ borderColor: nodeDraft.color }}
                    className="rounded-xl bg-[#110E0D] border p-4 space-y-3"
                  >
                    <div className="flex items-center justify-between text-xs text-amber-300">
                      <span className="font-mono tabular-nums">
                        {nodeDraft.yearBadge || 'Mốc lịch sử'}
                      </span>
                      <span className="text-stone-400">Hiệu ứng: {nodeDraft.animation}</span>
                    </div>
                    <h3 className="font-display text-lg font-bold text-[#F7F1E5]">
                      {nodeDraft.title || 'Tiêu đề nhánh xem trước'}
                    </h3>
                    <SafeImage
                      src={nodeDraft.imageUrl}
                      alt={nodeDraft.title || 'Xem trước'}
                      aspectClass="aspect-[16/9]"
                      hoverZoom={false}
                    />
                    <p className="text-xs sm:text-sm text-stone-300 leading-relaxed">
                      {nodeDraft.content || 'Nội dung chi tiết sẽ hiển thị tại đây...'}
                    </p>
                  </motion.div>
                </div>
              </div>
            </div>
          )}

          {/* TAB: CONTENT & HEADINGS */}
          {activeTab === 'content' && (
            <form onSubmit={handleSaveSettingsOnly} className="max-w-4xl space-y-5">
              <div>
                <h1 className="font-display text-2xl font-bold text-[#F7F1E5]">
                  Nội dung Tiêu đề & Chủ quyền Biển đảo
                </h1>
                <p className="text-xs sm:text-sm text-stone-300 mt-1">
                  Cập nhật tiêu đề lớn, chủ đề trung tâm sơ đồ và nội dung tuyên truyền chủ quyền biển đảo.
                </p>
              </div>

              <div className="rounded-2xl bg-[#191412] border border-amber-200/15 p-6 space-y-4">
                <div>
                  <label className="block text-xs font-medium text-stone-300 mb-1">
                    Tiêu đề lớn trang chính
                  </label>
                  <input
                    type="text"
                    value={settingsDraft.siteTitle}
                    onChange={(e) =>
                      setSettingsDraft({ ...settingsDraft, siteTitle: e.target.value })
                    }
                    className="w-full bg-[#110E0D] border border-amber-200/20 rounded-xl px-4 py-2.5 text-sm text-[#F5EFE6]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-stone-300 mb-1">
                    Mô tả dưới tiêu đề
                  </label>
                  <input
                    type="text"
                    value={settingsDraft.subtitle}
                    onChange={(e) =>
                      setSettingsDraft({ ...settingsDraft, subtitle: e.target.value })
                    }
                    className="w-full bg-[#110E0D] border border-amber-200/20 rounded-xl px-4 py-2.5 text-sm text-[#F5EFE6]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-stone-300 mb-1">
                    Tiêu đề nút trung tâm Sơ đồ tư duy
                  </label>
                  <input
                    type="text"
                    value={settingsDraft.centerNodeTitle}
                    onChange={(e) =>
                      setSettingsDraft({ ...settingsDraft, centerNodeTitle: e.target.value })
                    }
                    className="w-full bg-[#110E0D] border border-amber-200/20 rounded-xl px-4 py-2.5 text-sm text-[#F5EFE6]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-stone-300 mb-1">
                    Mô tả nút trung tâm
                  </label>
                  <input
                    type="text"
                    value={settingsDraft.centerNodeSubtitle}
                    onChange={(e) =>
                      setSettingsDraft({ ...settingsDraft, centerNodeSubtitle: e.target.value })
                    }
                    className="w-full bg-[#110E0D] border border-amber-200/20 rounded-xl px-4 py-2.5 text-sm text-[#F5EFE6]"
                  />
                </div>
                <div className="pt-3 border-t border-amber-200/15">
                  <label className="block text-xs font-medium text-stone-300 mb-1">
                    Tiêu đề mục Chủ quyền Biển đảo
                  </label>
                  <input
                    type="text"
                    value={settingsDraft.sovereigntyTitle}
                    onChange={(e) =>
                      setSettingsDraft({ ...settingsDraft, sovereigntyTitle: e.target.value })
                    }
                    className="w-full bg-[#110E0D] border border-amber-200/20 rounded-xl px-4 py-2.5 text-sm text-[#F5EFE6]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-stone-300 mb-1">
                    Nội dung mục Chủ quyền Biển đảo
                  </label>
                  <textarea
                    rows={3}
                    value={settingsDraft.sovereigntyText}
                    onChange={(e) =>
                      setSettingsDraft({ ...settingsDraft, sovereigntyText: e.target.value })
                    }
                    className="w-full bg-[#110E0D] border border-amber-200/20 rounded-xl px-4 py-2.5 text-sm text-[#F5EFE6]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-stone-300 mb-1">
                    Ảnh minh họa Biển đảo Việt Nam (URL)
                  </label>
                  <input
                    type="text"
                    value={settingsDraft.sovereigntyImage}
                    onChange={(e) =>
                      setSettingsDraft({ ...settingsDraft, sovereigntyImage: e.target.value })
                    }
                    className="w-full bg-[#110E0D] border border-amber-200/20 rounded-xl px-4 py-2.5 text-xs text-[#F5EFE6]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 bg-amber-600 hover:bg-amber-500 text-stone-950 font-semibold text-xs sm:text-sm px-5 py-2.5 rounded-xl cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  <span>{saving ? 'Đang lưu...' : 'LƯU THAY ĐỔI'}</span>
                </button>
              </div>
            </form>
          )}

          {/* TAB: IMAGE MANAGER */}
          {activeTab === 'images' && (
            <div className="space-y-6 max-w-6xl">
              <div>
                <h1 className="font-display text-2xl font-bold text-[#F7F1E5]">
                  Quản lý Thư viện Hình ảnh
                </h1>
                <p className="text-xs sm:text-sm text-stone-300 mt-1">
                  Thêm ảnh bằng đường dẫn URL hoặc tải ảnh trực tiếp lên máy chủ để sử dụng cho các nhánh và hình nền.
                </p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <form
                  onSubmit={handleAddImageUrl}
                  className="lg:col-span-5 rounded-2xl bg-[#191412] border border-amber-200/15 p-5 space-y-4"
                >
                  <h2 className="text-sm font-semibold text-amber-200">Thêm hình ảnh mới</h2>
                  <div>
                    <label className="block text-xs text-stone-300 mb-1">Tên hình ảnh</label>
                    <input
                      type="text"
                      value={newImgTitle}
                      onChange={(e) => setNewImgTitle(e.target.value)}
                      placeholder="Ví dụ: Tư liệu Hội nghị 1930"
                      className="w-full bg-[#110E0D] border border-amber-200/20 rounded-xl px-3.5 py-2 text-sm text-[#F5EFE6]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-stone-300 mb-1">Mô tả Alt Text</label>
                    <input
                      type="text"
                      value={newImgAlt}
                      onChange={(e) => setNewImgAlt(e.target.value)}
                      placeholder="Mô tả ngắn nội dung ảnh"
                      className="w-full bg-[#110E0D] border border-amber-200/20 rounded-xl px-3.5 py-2 text-sm text-[#F5EFE6]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-stone-300 mb-1">Đường dẫn URL ảnh</label>
                    <input
                      type="text"
                      value={newImgUrl}
                      onChange={(e) => setNewImgUrl(e.target.value)}
                      placeholder="https://... hoặc /src/assets/..."
                      className="w-full bg-[#110E0D] border border-amber-200/20 rounded-xl px-3.5 py-2 text-xs text-[#F5EFE6]"
                    />
                  </div>

                  {newImgUrl && (
                    <div>
                      <p className="text-xs text-stone-400 mb-1.5">Xem trước trước khi lưu:</p>
                      <SafeImage
                        src={newImgUrl}
                        alt={newImgAlt || newImgTitle || 'Preview'}
                        aspectClass="aspect-[16/9]"
                        hoverZoom={false}
                      />
                    </div>
                  )}

                  <div className="flex flex-wrap gap-3">
                    <button
                      type="submit"
                      disabled={saving}
                      className="flex-1 inline-flex items-center justify-center gap-2 bg-amber-600 hover:bg-amber-500 text-stone-950 font-semibold text-xs py-2.5 px-4 rounded-xl cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Lưu từ URL</span>
                    </button>

                    <label className="flex-1 inline-flex items-center justify-center gap-2 bg-[#261E1B] hover:bg-[#312622] border border-amber-200/25 text-amber-100 font-medium text-xs py-2.5 px-4 rounded-xl cursor-pointer">
                      <Upload className="w-4 h-4" />
                      <span>Tải ảnh từ máy</span>
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp,image/gif"
                        onChange={handleFileUpload}
                        className="hidden"
                      />
                    </label>
                  </div>
                </form>

                <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {data.images.map((img) => (
                    <div
                      key={img.id}
                      className="rounded-xl bg-[#191412] border border-amber-200/15 p-3.5 space-y-2.5"
                    >
                      <SafeImage src={img.url} alt={img.altText} aspectClass="aspect-[4/3]" />
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-[#F7F1E5] truncate">
                            {img.title}
                          </p>
                          <p className="text-xs text-stone-400 truncate">{img.url}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            setConfirmDelete({ kind: 'image', id: img.id, label: img.title })
                          }
                          className="p-1.5 rounded-lg text-stone-400 hover:text-red-400 hover:bg-red-950/40 cursor-pointer shrink-0"
                          title="Xóa ảnh"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB: BACKGROUNDS */}
          {activeTab === 'backgrounds' && (
            <div className="space-y-6 max-w-5xl">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h1 className="font-display text-2xl font-bold text-[#F7F1E5]">
                    Quản lý Background
                  </h1>
                  <p className="text-xs sm:text-sm text-stone-300 mt-1">
                    Thay đổi hình nền trang chính, màn hình Loading, từng nhánh và Admin Dashboard.
                  </p>
                </div>
                <button
                  type="button"
                  disabled={saving}
                  onClick={handleSaveBackgrounds}
                  className="inline-flex items-center gap-2 bg-amber-600 hover:bg-amber-500 text-stone-950 font-semibold text-xs sm:text-sm px-5 py-2.5 rounded-xl cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  <span>LƯU BACKGROUND</span>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {backgroundsDraft.map((bg, idx) => (
                  <div
                    key={bg.id}
                    className="rounded-2xl bg-[#191412] border border-amber-200/15 p-4 space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-semibold text-amber-200">{bg.label}</h3>
                      <span className="font-mono text-xs text-stone-400">{bg.target}</span>
                    </div>

                    <SafeImage
                      src={bg.imageUrl}
                      alt={bg.label}
                      aspectClass="aspect-[16/9]"
                      hoverZoom={false}
                    />

                    <div>
                      <label className="block text-xs text-stone-300 mb-1">URL hình nền</label>
                      <input
                        type="text"
                        value={bg.imageUrl}
                        onChange={(e) => {
                          const copy = [...backgroundsDraft];
                          copy[idx] = { ...bg, imageUrl: e.target.value };
                          setBackgroundsDraft(copy);
                        }}
                        className="w-full bg-[#110E0D] border border-amber-200/20 rounded-xl px-3 py-2 text-xs text-[#F5EFE6]"
                      />
                    </div>

                    <div>
                      <div className="flex items-center justify-between text-xs text-stone-300 mb-1">
                        <span>Độ tối lớp phủ (Overlay)</span>
                        <span className="font-mono tabular-nums">
                          {Math.round(bg.overlayOpacity * 100)}%
                        </span>
                      </div>
                      <input
                        type="range"
                        min={0.25}
                        max={0.95}
                        step={0.02}
                        value={bg.overlayOpacity}
                        onChange={(e) => {
                          const copy = [...backgroundsDraft];
                          copy[idx] = { ...bg, overlayOpacity: Number(e.target.value) };
                          setBackgroundsDraft(copy);
                        }}
                        className="w-full accent-amber-500"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB: ANIMATIONS */}
          {activeTab === 'animations' && (
            <div className="space-y-6 max-w-6xl">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h1 className="font-display text-2xl font-bold text-[#F7F1E5]">
                    Quản lý Animation
                  </h1>
                  <p className="text-xs sm:text-sm text-stone-300 mt-1">
                    Chọn hiệu ứng chuyển cảnh từ danh sách, bấm Xem trước và Lưu vào cơ sở dữ liệu.
                  </p>
                </div>
                <button
                  type="button"
                  disabled={saving}
                  onClick={handleSaveAnimations}
                  className="inline-flex items-center gap-2 bg-amber-600 hover:bg-amber-500 text-stone-950 font-semibold text-xs sm:text-sm px-5 py-2.5 rounded-xl cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  <span>LƯU</span>
                </button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <div className="lg:col-span-7 space-y-3">
                  {animationsDraft.map((anim, idx) => (
                    <div
                      key={anim.id}
                      className="rounded-xl bg-[#191412] border border-amber-200/15 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div>
                        <p className="text-sm font-semibold text-[#F7F1E5]">{anim.label}</p>
                        <p className="text-xs text-stone-400 font-mono">{anim.target}</p>
                      </div>

                      <div className="flex items-center gap-2.5">
                        <select
                          value={anim.preset}
                          onChange={(e) => {
                            const nextPreset = e.target.value as AnimationPreset;
                            const copy = [...animationsDraft];
                            copy[idx] = { ...anim, preset: nextPreset };
                            setAnimationsDraft(copy);
                            setPreviewAnimPreset(nextPreset);
                            setPreviewAnimTrigger((t) => t + 1);
                          }}
                          className="bg-[#110E0D] border border-amber-200/20 rounded-xl px-3 py-2 text-xs text-[#F5EFE6]"
                        >
                          {ANIMATION_OPTIONS.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>

                        <button
                          type="button"
                          onClick={() => {
                            setPreviewAnimPreset(anim.preset);
                            setPreviewAnimTrigger((t) => t + 1);
                          }}
                          className="inline-flex items-center gap-1.5 bg-[#261E1B] hover:bg-[#312622] border border-amber-300/25 text-amber-200 text-xs font-medium px-3 py-2 rounded-xl cursor-pointer whitespace-nowrap shrink-0"
                        >
                          <Play className="w-3.5 h-3.5" />
                          <span>XEM TRƯỚC</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Live Animation Sandbox */}
                <div className="lg:col-span-5 rounded-2xl bg-[#191412] border border-amber-400/30 p-5 space-y-4">
                  <div className="flex items-center justify-between border-b border-amber-200/15 pb-3">
                    <span className="text-xs font-semibold tracking-widest uppercase text-amber-300">
                      LIVE PREVIEW ({previewAnimPreset})
                    </span>
                    <button
                      type="button"
                      onClick={() => setPreviewAnimTrigger((t) => t + 1)}
                      className="text-xs text-amber-200 hover:underline cursor-pointer"
                    >
                      Chạy lại
                    </button>
                  </div>

                  <motion.div
                    key={`${previewAnimPreset}-${previewAnimTrigger}`}
                    initial={previewMotion.initial}
                    animate={previewMotion.animate}
                    transition={previewMotion.transition}
                    className={`rounded-xl bg-[#110E0D] border border-amber-300/30 p-5 space-y-3 ${
                      previewMotion.className || ''
                    }`}
                  >
                    <p className="text-xs font-mono text-amber-300">1911 – 1930</p>
                    <h3 className="font-display text-lg font-bold text-[#F7F1E5]">
                      Minh họa chuyển động: {previewAnimPreset.toUpperCase()}
                    </h3>
                    <p className="text-xs text-stone-300 leading-relaxed">
                      Hiệu ứng này sẽ áp dụng mượt mà cho khu vực được chọn sau khi bạn nhấn nút LƯU.
                    </p>
                  </motion.div>
                </div>
              </div>
            </div>
          )}

          {/* TAB: SETTINGS (Audio + Reset) */}
          {activeTab === 'settings' && (
            <div className="space-y-6 max-w-3xl">
              <div>
                <h1 className="font-display text-2xl font-bold text-[#F7F1E5]">
                  Cài đặt Hệ thống & Âm thanh
                </h1>
                <p className="text-xs sm:text-sm text-stone-300 mt-1">
                  Cấu hình nhạc nền tùy chọn (mặc định tắt để tôn trọng trình duyệt) và khôi phục dữ liệu mẫu.
                </p>
              </div>

              <div className="rounded-2xl bg-[#191412] border border-amber-200/15 p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <Volume2 className="w-4 h-4 text-amber-300" />
                    <span className="text-sm font-medium text-[#F5EFE6]">
                      Cho phép hiển thị nút phát nhạc nền
                    </span>
                  </div>
                  <input
                    type="checkbox"
                    checked={settingsDraft.audioEnabled}
                    onChange={(e) =>
                      setSettingsDraft({ ...settingsDraft, audioEnabled: e.target.checked })
                    }
                    className="w-4 h-4 accent-amber-500 cursor-pointer"
                  />
                </div>

                <div>
                  <label className="block text-xs text-stone-300 mb-1">
                    Đường dẫn file nhạc nền (MP3/WAV HTTPS URL)
                  </label>
                  <input
                    type="text"
                    value={settingsDraft.audioUrl}
                    onChange={(e) =>
                      setSettingsDraft({ ...settingsDraft, audioUrl: e.target.value })
                    }
                    placeholder="https://example.com/nhac-nen-trang-trong.mp3"
                    className="w-full bg-[#110E0D] border border-amber-200/20 rounded-xl px-3.5 py-2 text-xs text-[#F5EFE6]"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between text-xs text-stone-300 mb-1">
                    <span>Âm lượng mặc định</span>
                    <span className="font-mono tabular-nums">
                      {Math.round((settingsDraft.audioVolume ?? 0.3) * 100)}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.05}
                    value={settingsDraft.audioVolume ?? 0.3}
                    onChange={(e) =>
                      setSettingsDraft({
                        ...settingsDraft,
                        audioVolume: Number(e.target.value),
                      })
                    }
                    className="w-full accent-amber-500"
                  />
                </div>

                <button
                  type="button"
                  disabled={saving}
                  onClick={() => handleSaveSettingsOnly()}
                  className="inline-flex items-center gap-2 bg-amber-600 hover:bg-amber-500 text-stone-950 font-semibold text-xs sm:text-sm px-5 py-2.5 rounded-xl cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  <span>Lưu cài đặt</span>
                </button>
              </div>

              <div className="rounded-2xl bg-[#191412] border border-red-500/25 p-6 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h3 className="text-sm font-semibold text-red-200">
                    Khôi phục dữ liệu lịch sử mặc định
                  </h3>
                  <p className="text-xs text-stone-400 mt-1">
                    Đặt lại 4 nhánh chuẩn và 20 ý lịch sử ban đầu theo chương trình THCS.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setConfirmDelete({
                      kind: 'reset',
                      id: 'reset',
                      label: 'Toàn bộ dữ liệu mặc định',
                    })
                  }
                  className="inline-flex items-center gap-2 bg-red-900/70 hover:bg-red-800 text-red-100 text-xs font-semibold px-4 py-2.5 rounded-xl cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Khôi phục mặc định</span>
                </button>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
