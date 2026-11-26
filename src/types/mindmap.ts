export type AnimationPreset =
  | 'fade'
  | 'slide'
  | 'zoom'
  | 'blur'
  | 'scale'
  | 'rotate'
  | 'glitch'
  | 'cinematic'
  | 'typewriter'
  | 'flip'
  | 'particles';

export type UserRole = 'user' | 'admin';

export interface AuthUser {
  id: string;
  name: string;
  role: UserRole;
}

export interface MindMapNode {
  id: string;
  parentId: string | null;
  title: string;
  shortLabel: string;
  content: string;
  yearBadge: string;
  imageUrl: string;
  animation: AnimationPreset;
  color: string;
  order: number;
  positionHint: string;
  createdAt: string;
  updatedAt: string;
}

export interface GalleryImage {
  id: string;
  title: string;
  url: string;
  altText: string;
  category: string;
  createdAt: string;
}

export interface BackgroundConfig {
  id: string;
  target: string;
  label: string;
  imageUrl: string;
  overlayOpacity: number;
  updatedAt: string;
}

export interface AnimationConfig {
  id: string;
  target: string;
  label: string;
  preset: AnimationPreset;
  durationMs: number;
  updatedAt: string;
}

export interface SiteSettings {
  siteTitle: string;
  subtitle: string;
  centerNodeTitle: string;
  centerNodeSubtitle: string;
  sovereigntyTitle: string;
  sovereigntyText: string;
  sovereigntyImage: string;
  audioEnabled: boolean;
  audioUrl: string;
  audioVolume: number;
}

export interface MindMapPayload {
  settings: SiteSettings;
  nodes: MindMapNode[];
  images: GalleryImage[];
  backgrounds: BackgroundConfig[];
  animations: AnimationConfig[];
}

export const ANIMATION_OPTIONS: { value: AnimationPreset; label: string; description: string }[] = [
  { value: 'cinematic', label: 'Cinematic', description: 'Chuyển cảnh điện ảnh mượt mà với độ sâu nhẹ' },
  { value: 'fade', label: 'Fade', description: 'Hiện dần thanh thoát' },
  { value: 'slide', label: 'Slide', description: 'Trượt ngang dứt khoát' },
  { value: 'zoom', label: 'Zoom', description: 'Thu phóng tập trung vào trọng tâm' },
  { value: 'blur', label: 'Blur', description: 'Làm nét dần từ khung hình mờ' },
  { value: 'scale', label: 'Scale', description: 'Nở khối cân đối' },
  { value: 'rotate', label: 'Rotate', description: 'Xoay góc nhẹ trang trọng' },
  { value: 'flip', label: 'Flip', description: 'Lật trang tư liệu lịch sử' },
  { value: 'typewriter', label: 'Typewriter', description: 'Hiệu ứng chữ xuất hiện tuần tự' },
  { value: 'particles', label: 'Particles', description: 'Hạt ánh sáng tỏa nhẹ khi mở' },
  { value: 'glitch', label: 'Glitch', description: 'Nhiễu tín hiệu nhẹ hiện đại' },
];
