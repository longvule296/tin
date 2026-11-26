import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { LogOut, Settings2, Volume2, VolumeX } from 'lucide-react';
import { fetchMindMapData, getCurrentUser, logoutUser } from './lib/api';
import type { AuthUser, MindMapNode, MindMapPayload } from './types/mindmap';
import { CustomCursor } from './components/CustomCursor';
import { LoginScreen } from './components/LoginScreen';
import { LoadingProgressScreen, WelcomeScreen } from './components/WelcomeAndLoading';
import { MindMapStage } from './components/MindMapStage';
import { BranchDetailView } from './components/BranchDetailView';
import { SovereigntySection } from './components/SovereigntySection';
import { AdminDashboard } from './components/AdminDashboard';

type AppViewPhase =
  | 'login'
  | 'welcome'
  | 'initial_loading'
  | 'mindmap'
  | 'branch_loading'
  | 'branch_detail'
  | 'admin';

export default function App() {
  const [mindMapData, setMindMapData] = useState<MindMapPayload | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [user, setUser] = useState<AuthUser | null>(null);
  const [phase, setPhase] = useState<AppViewPhase>('login');
  const [selectedBranchId, setSelectedBranchId] = useState<string | null>(null);

  // Audio player state (always OFF by default to respect autoplay rules)
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [audioPlaying, setAudioPlaying] = useState(false);

  const loadDataFromDb = useCallback(async () => {
    try {
      const payload = await fetchMindMapData();
      setMindMapData(payload);
      setLoadError(null);
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : 'Không thể tải dữ liệu từ máy chủ.');
    }
  }, []);

  useEffect(() => {
    loadDataFromDb();
    // Restore session if HttpOnly cookie exists
    getCurrentUser().then((res) => {
      if (res?.user) {
        setUser(res.user);
        setPhase('mindmap');
      }
    });
  }, [loadDataFromDb]);

  useEffect(() => {
    if (!audioRef.current || !mindMapData) return;
    audioRef.current.volume = mindMapData.settings.audioVolume ?? 0.3;
  }, [mindMapData]);

  const toggleAudio = () => {
    const audio = audioRef.current;
    if (!audio || !mindMapData?.settings.audioUrl) return;
    if (audioPlaying) {
      audio.pause();
      setAudioPlaying(false);
    } else {
      audio.volume = mindMapData.settings.audioVolume ?? 0.3;
      audio
        .play()
        .then(() => setAudioPlaying(true))
        .catch(() => setAudioPlaying(false));
    }
  };

  const branches = useMemo(
    () =>
      (mindMapData?.nodes || [])
        .filter((n) => !n.parentId)
        .sort((a, b) => a.order - b.order),
    [mindMapData]
  );

  const selectedBranch = useMemo(
    () => branches.find((b) => b.id === selectedBranchId) || null,
    [branches, selectedBranchId]
  );

  const selectedBranchSubNodes = useMemo(() => {
    if (!selectedBranch || !mindMapData) return [];
    return mindMapData.nodes
      .filter((n) => n.parentId === selectedBranch.id)
      .sort((a, b) => a.order - b.order);
  }, [mindMapData, selectedBranch]);

  const getBg = (target: string) =>
    mindMapData?.backgrounds.find((b) => b.target === target) ||
    mindMapData?.backgrounds.find((b) => b.target === 'main');

  const getAnim = (target: string) =>
    mindMapData?.animations.find((a) => a.target === target);

  const handleLoginSuccess = (loggedInUser: AuthUser) => {
    setUser(loggedInUser);
    setPhase('welcome');
  };

  const handleWelcomeComplete = useCallback(() => {
    setPhase('initial_loading');
  }, []);

  const handleInitialLoadingComplete = useCallback(() => {
    setPhase('mindmap');
  }, []);

  const handleSelectBranch = (branch: MindMapNode) => {
    setSelectedBranchId(branch.id);
    setPhase('branch_loading');
  };

  const handleBranchLoadingComplete = useCallback(() => {
    setPhase('branch_detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleLogout = async () => {
    if (audioRef.current) {
      audioRef.current.pause();
      setAudioPlaying(false);
    }
    await logoutUser();
    setUser(null);
    setSelectedBranchId(null);
    setPhase('login');
  };

  if (loadError && !mindMapData) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#110E0D] px-6 text-center">
        <div className="max-w-md rounded-2xl bg-[#191412] border border-red-500/35 p-6">
          <p className="text-sm text-red-200">{loadError}</p>
          <button
            type="button"
            onClick={loadDataFromDb}
            className="mt-4 px-4 py-2 rounded-xl bg-red-800 text-white text-xs font-medium cursor-pointer"
          >
            Thử lại
          </button>
        </div>
      </div>
    );
  }

  if (!mindMapData) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#110E0D] text-amber-200 text-sm">
        Đang khởi tạo dữ liệu lịch sử...
      </div>
    );
  }

  const mainBg = getBg('main');
  const loadingBg = getBg('loading');
  const mainAnim = getAnim('main_page');
  const subnodeAnim = getAnim('subnode_default');

  return (
    <div className="min-h-screen bg-[#110E0D] text-[#F5EFE6]">
      <CustomCursor isAdmin={user?.role === 'admin'} />

      {mindMapData.settings.audioEnabled && mindMapData.settings.audioUrl && (
        <audio ref={audioRef} src={mindMapData.settings.audioUrl} loop preload="none" />
      )}

      {phase === 'login' && (
        <LoginScreen
          backgroundUrl={mainBg?.imageUrl || '/src/assets/images/vietnam_history_backdrop_1795686903268.jpg'}
          onSuccess={handleLoginSuccess}
        />
      )}

      {phase === 'welcome' && user && (
        <WelcomeScreen
          userName={user.name}
          backgroundUrl={mainBg?.imageUrl || '/src/assets/images/vietnam_history_backdrop_1795686903268.jpg'}
          onComplete={handleWelcomeComplete}
        />
      )}

      {phase === 'initial_loading' && (
        <LoadingProgressScreen
          title="Đang mở Sơ đồ tư duy Lịch sử"
          subtitle="Hành trình tìm đường cứu nước của Nguyễn Ái Quốc và Sự thành lập Đảng (1911–1930)"
          backgroundUrl={loadingBg?.imageUrl || '/src/assets/images/vietnam_sea_islands_1795686905187.jpg'}
          overlayOpacity={loadingBg?.overlayOpacity ?? 0.74}
          showPartyTitleAt100={true}
          partyTitleText={mindMapData.settings.siteTitle}
          onComplete={handleInitialLoadingComplete}
        />
      )}

      {phase === 'branch_loading' && selectedBranch && (
        <LoadingProgressScreen
          title={selectedBranch.title}
          subtitle={selectedBranch.yearBadge ? `Giai đoạn ${selectedBranch.yearBadge}` : undefined}
          branchId={selectedBranch.id}
          backgroundUrl={
            getBg(selectedBranch.id)?.imageUrl ||
            selectedBranch.imageUrl ||
            loadingBg?.imageUrl ||
            '/src/assets/images/vietnam_history_backdrop_1795686903268.jpg'
          }
          overlayOpacity={getBg(selectedBranch.id)?.overlayOpacity ?? 0.76}
          showPartyTitleAt100={false}
          onComplete={handleBranchLoadingComplete}
        />
      )}

      {phase === 'admin' && user?.role === 'admin' && (
        <AdminDashboard
          user={user}
          data={mindMapData}
          onDataUpdated={setMindMapData}
          onRefreshFromServer={loadDataFromDb}
          onExitToSite={() => setPhase('mindmap')}
          onLogout={handleLogout}
        />
      )}

      {(phase === 'mindmap' || phase === 'branch_detail') && user && (
        <div className="relative min-h-screen overflow-x-hidden">
          {/* Dynamic Atmospheric Background */}
          {mainBg?.imageUrl && (
            <img
              src={mainBg.imageUrl}
              alt="Nền lịch sử Việt Nam"
              className="fixed inset-0 w-full h-full object-cover pointer-events-none"
            />
          )}
          <div
            className="fixed inset-0 bg-[#110E0D] pointer-events-none"
            style={{ opacity: mainBg?.overlayOpacity ?? 0.78 }}
          />

          {/* Clean 3-Zone Top Navigation Bar */}
          <header className="sticky top-0 z-40 backdrop-blur-md bg-[#110E0D]/80 border-b border-amber-200/15">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex items-center justify-between gap-8">
              {/* Zone 1: Brand Wordmark */}
              <button
                type="button"
                onClick={() => {
                  setSelectedBranchId(null);
                  setPhase('mindmap');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="font-display text-base sm:text-lg font-bold tracking-tight text-amber-200 whitespace-nowrap shrink-0 cursor-pointer"
              >
                Lịch Sử Đảng · 1911–1930
              </button>

              {/* Zone 2: Clean Single-Line Nav Links */}
              <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-stone-300">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedBranchId(null);
                    setPhase('mindmap');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="hover:text-amber-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Sơ đồ tư duy
                </button>
                <a
                  href="#sovereignty-section"
                  onClick={() => {
                    if (phase !== 'mindmap') setPhase('mindmap');
                  }}
                  className="hover:text-amber-200 transition-colors whitespace-nowrap shrink-0"
                >
                  Biển đảo Việt Nam
                </a>
                {mindMapData.settings.audioEnabled && mindMapData.settings.audioUrl && (
                  <button
                    type="button"
                    onClick={toggleAudio}
                    className="inline-flex items-center gap-1.5 hover:text-amber-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {audioPlaying ? (
                      <Volume2 className="w-4 h-4 text-amber-300" />
                    ) : (
                      <VolumeX className="w-4 h-4" />
                    )}
                    <span>{audioPlaying ? 'Tắt nhạc' : 'Âm thanh'}</span>
                  </button>
                )}
              </nav>

              {/* Zone 3: Primary Action (QUẢN LÝ for Admin ONLY, or Đăng xuất for normal User) */}
              <div className="flex items-center gap-3 shrink-0">
                {user.role === 'admin' ? (
                  <button
                    type="button"
                    onClick={() => setPhase('admin')}
                    className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-stone-950 bg-amber-400 hover:bg-amber-300 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-md"
                  >
                    <Settings2 className="w-3.5 h-3.5" />
                    <span>QUẢN LÝ</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-amber-100 bg-[#1F1816] hover:bg-[#2B201D] border border-amber-200/20 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Đăng xuất</span>
                  </button>
                )}
              </div>
            </div>
          </header>

          {/* Main Stage */}
          <main className="relative z-10">
            {phase === 'mindmap' && (
              <>
                <MindMapStage
                  settings={mindMapData.settings}
                  branches={branches}
                  allNodes={mindMapData.nodes}
                  mainAnimation={mainAnim?.preset || 'cinematic'}
                  mainDurationMs={mainAnim?.durationMs || 650}
                  onSelectBranch={handleSelectBranch}
                />
                <SovereigntySection settings={mindMapData.settings} />
              </>
            )}

            {phase === 'branch_detail' && selectedBranch && (
              <BranchDetailView
                branch={selectedBranch}
                allBranches={branches}
                subNodes={selectedBranchSubNodes}
                defaultSubAnimation={subnodeAnim?.preset || 'cinematic'}
                onBack={() => {
                  setPhase('mindmap');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                onSwitchBranch={handleSelectBranch}
              />
            )}
          </main>

          {/* Clean Quiet Footer */}
          <footer className="relative z-10 border-t border-amber-200/10 py-6 px-4 sm:px-6 lg:px-8">
            <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4 text-xs text-stone-400">
              <span>
                Tư liệu học tập Lịch sử Việt Nam · Xin chào, {user.name}
              </span>
              <button
                type="button"
                onClick={handleLogout}
                className="text-stone-300 hover:text-amber-200 underline underline-offset-4 cursor-pointer"
              >
                Đổi tài khoản / Đăng xuất
              </button>
            </div>
          </footer>
        </div>
      )}
    </div>
  );
}
