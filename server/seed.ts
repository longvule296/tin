import { DatabaseAdapter } from './db.ts';
import {
  AnimationConfig,
  BackgroundConfig,
  GalleryImage,
  MindMapNode,
  SiteSettings,
} from '../src/types/mindmap.ts';

export const DEFAULT_IMAGES = {
  backdrop: '/src/assets/images/vietnam_history_backdrop_1795686903268.jpg',
  nhaRong: '/src/assets/images/ben_nha_rong_1911_1795686903798.jpg',
  parisArchive: '/src/assets/images/paris_archive_1920_1795686904526.jpg',
  printingPress: '/src/assets/images/printing_press_1925_1795686904842.jpg',
  conference1930: '/src/assets/images/founding_conference_1930_1795686905692.jpg',
  seaIslands: '/src/assets/images/vietnam_sea_islands_1795686905187.jpg',
};

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  siteTitle: 'ĐẢNG CỘNG SẢN VIỆT NAM',
  subtitle: 'Sơ đồ tư duy Lịch sử Việt Nam (Giai đoạn 1911 – 1930)',
  centerNodeTitle: 'NGUYỄN ÁI QUỐC VÀ SỰ THÀNH LẬP ĐẢNG CỘNG SẢN VIỆT NAM',
  centerNodeSubtitle: 'Bước ngoặt vĩ đại của cách mạng giải phóng dân tộc Việt Nam đầu thế kỉ XX',
  sovereigntyTitle: 'Chủ quyền thiêng liêng đối với biển, đảo Việt Nam',
  sovereigntyText:
    'Việt Nam là quốc gia ven biển có chủ quyền đầy đủ, bất khả xâm phạm đối với hai quần đảo Hoàng Sa và Trường Sa cùng các vùng biển thuộc chủ quyền, quyền chủ quyền trên Biển Đông. Tinh thần yêu nước và ý chí bảo vệ độc lập dân tộc từ hành trình của Nguyễn Ái Quốc tiếp tục soi đường cho sự nghiệp giữ gìn toàn vẹn lãnh thổ, biển đảo Tổ quốc.',
  sovereigntyImage: DEFAULT_IMAGES.seaIslands,
  audioEnabled: false,
  audioUrl: '',
  audioVolume: 0.3,
};

export const DEFAULT_BRANCHES_AND_SUBNODES: Omit<MindMapNode, 'createdAt' | 'updatedAt'>[] = [
  // Branch 1
  {
    id: 'branch-1',
    parentId: null,
    title: 'Nguyễn Ái Quốc ra đi tìm đường cứu nước',
    shortLabel: 'Tìm đường cứu nước (1911)',
    content:
      'Từ Bến Nhà Rồng năm 1911, Nguyễn Tất Thành bắt đầu hành trình bôn ba qua nhiều châu lục để tìm con đường giải phóng dân tộc đúng đắn cho nhân dân Việt Nam.',
    yearBadge: '1911 – 1918',
    imageUrl: DEFAULT_IMAGES.nhaRong,
    animation: 'cinematic',
    color: '#B91C1C',
    order: 1,
    positionHint: 'top-left',
  },
  {
    id: 'sub-1-1',
    parentId: 'branch-1',
    title: 'Bối cảnh Việt Nam cuối thế kỉ XIX – đầu thế kỉ XX',
    shortLabel: 'Bối cảnh lịch sử',
    content:
      'Thực dân Pháp áp đặt chế độ cai trị hà khắc, vơ vét tài nguyên và bóc lột nặng nề các tầng lớp nhân dân ta. Xã hội Việt Nam rơi vào tình trạng mất độc lập và khủng hoảng sâu sắc về con đường cứu nước.',
    yearBadge: 'Cuối TK XIX',
    imageUrl: DEFAULT_IMAGES.backdrop,
    animation: 'fade',
    color: '#B91C1C',
    order: 1,
    positionHint: 'auto',
  },
  {
    id: 'sub-1-2',
    parentId: 'branch-1',
    title: 'Các phong trào yêu nước trước Nguyễn Ái Quốc',
    shortLabel: 'Phong trào tiền bối',
    content:
      'Nhiều sĩ phu và văn thân yêu nước như Phan Bội Châu, Phan Châu Trinh, Hoàng Hoa Thám đã anh dũng đấu tranh chống Pháp. Tuy nhiên, các phong trào này đều thất bại vì thiếu đường lối đúng và giai cấp lãnh đạo tiên tiến.',
    yearBadge: '1885 – 1910',
    imageUrl: DEFAULT_IMAGES.backdrop,
    animation: 'slide',
    color: '#B91C1C',
    order: 2,
    positionHint: 'auto',
  },
  {
    id: 'sub-1-3',
    parentId: 'branch-1',
    title: 'Ngày 5/6/1911: Rời Bến Nhà Rồng ra đi tìm đường cứu nước',
    shortLabel: 'Ngày 5/6/1911',
    content:
      'Ngày 5/6/1911, từ cảng Sài Gòn (Bến Nhà Rồng), Nguyễn Tất Thành lấy tên Văn Ba làm phụ bếp trên tàu Amiral Latouche-Tréville sang phương Tây. Người quyết tâm tìm hiểu bản chất các nước đế quốc để tìm lối thoát cho dân tộc.',
    yearBadge: '5/6/1911',
    imageUrl: DEFAULT_IMAGES.nhaRong,
    animation: 'zoom',
    color: '#B91C1C',
    order: 3,
    positionHint: 'auto',
  },
  {
    id: 'sub-1-4',
    parentId: 'branch-1',
    title: 'Khảo sát nhiều nước và tìm hiểu các con đường cách mạng',
    shortLabel: 'Hành trình khảo sát',
    content:
      'Trong những năm 1911 – 1917, Người đi qua nhiều quốc gia ở châu Âu, châu Phi, châu Mỹ và làm nhiều nghề lao động chân tay. Qua thực tế, Người nhận thấy ở đâu bọn thực dân cũng tàn ác và nhân dân lao động đều bị bóc lột.',
    yearBadge: '1911 – 1917',
    imageUrl: DEFAULT_IMAGES.nhaRong,
    animation: 'blur',
    color: '#B91C1C',
    order: 4,
    positionHint: 'auto',
  },
  {
    id: 'sub-1-5',
    parentId: 'branch-1',
    title: 'Từng bước hình thành nhận thức giải phóng dân tộc',
    shortLabel: 'Nhận thức mới',
    content:
      'Cuối năm 1917, Người trở lại Pháp, hòa mình vào phong trào công nhân và người Việt yêu nước tại Paris. Người dần nhận thức được sự cần thiết phải đoàn kết các dân tộc bị áp bức với giai cấp công nhân quốc tế.',
    yearBadge: '1917 – 1918',
    imageUrl: DEFAULT_IMAGES.parisArchive,
    animation: 'cinematic',
    color: '#B91C1C',
    order: 5,
    positionHint: 'auto',
  },

  // Branch 2
  {
    id: 'branch-2',
    parentId: null,
    title: 'Nguyễn Ái Quốc đến với chủ nghĩa Mác – Lênin',
    shortLabel: 'Chủ nghĩa Mác – Lênin (1920)',
    content:
      'Từ thực tiễn đấu tranh tại Pháp và ánh sáng Luận cương của V.I. Lênin năm 1920, Nguyễn Ái Quốc đã tìm thấy con đường cứu nước theo cách mạng vô sản.',
    yearBadge: '1919 – 1924',
    imageUrl: DEFAULT_IMAGES.parisArchive,
    animation: 'zoom',
    color: '#D97706',
    order: 2,
    positionHint: 'bottom-left',
  },
  {
    id: 'sub-2-1',
    parentId: 'branch-2',
    title: 'Hoạt động trong phong trào công nhân và cách mạng quốc tế',
    shortLabel: 'Phong trào công nhân',
    content:
      'Đầu năm 1919, Nguyễn Ái Quốc gia nhập Đảng Xã hội Pháp và tích cực tham gia các hoạt động ủng hộ nhân dân các nước thuộc địa. Người dùng ngòi bút sắc bén để vạch trần tội ác thực dân.',
    yearBadge: '1919',
    imageUrl: DEFAULT_IMAGES.parisArchive,
    animation: 'fade',
    color: '#D97706',
    order: 1,
    positionHint: 'auto',
  },
  {
    id: 'sub-2-2',
    parentId: 'branch-2',
    title: 'Gửi “Yêu sách của nhân dân An Nam” tới Hội nghị Versailles',
    shortLabel: 'Yêu sách 8 điểm (1919)',
    content:
      'Tháng 6/1919, thay mặt nhóm Người Việt Nam yêu nước, Nguyễn Ái Quốc gửi bản Yêu sách 8 điểm đòi quyền tự do, dân chủ cho nhân dân Việt Nam. Dù không được đáp ứng, sự kiện tạo tiếng vang lớn và giúp Người nhận rõ bản chất đế quốc.',
    yearBadge: '6/1919',
    imageUrl: DEFAULT_IMAGES.parisArchive,
    animation: 'slide',
    color: '#D97706',
    order: 2,
    positionHint: 'auto',
  },
  {
    id: 'sub-2-3',
    parentId: 'branch-2',
    title: 'Tiếp cận Luận cương của V.I. Lênin về dân tộc và thuộc địa',
    shortLabel: 'Luận cương Lênin (7/1920)',
    content:
      'Tháng 7/1920, Người đọc “Sơ thảo lần thứ nhất những luận cương về vấn đề dân tộc và vấn đề thuộc địa” của Lênin trên báo L’Humanité. Bản Luận cương đã giải đáp trúng khát vọng độc lập, tự do của dân tộc Việt Nam.',
    yearBadge: '7/1920',
    imageUrl: DEFAULT_IMAGES.parisArchive,
    animation: 'scale',
    color: '#D97706',
    order: 3,
    positionHint: 'auto',
  },
  {
    id: 'sub-2-4',
    parentId: 'branch-2',
    title: 'Tham gia sáng lập Đảng Cộng sản Pháp',
    shortLabel: 'Đại hội Tua (12/1920)',
    content:
      'Tại Đại hội Đảng Xã hội Pháp ở Tua tháng 12/1920, Nguyễn Ái Quốc bỏ phiếu tán thành gia nhập Quốc tế Cộng sản và cùng các đại biểu thành lập Đảng Cộng sản Pháp. Người trở thành chiến sĩ cộng sản đầu tiên của Việt Nam.',
    yearBadge: '12/1920',
    imageUrl: DEFAULT_IMAGES.parisArchive,
    animation: 'flip',
    color: '#D97706',
    order: 4,
    positionHint: 'auto',
  },
  {
    id: 'sub-2-5',
    parentId: 'branch-2',
    title: 'Xác định con đường giải phóng dân tộc gắn với cách mạng vô sản',
    shortLabel: 'Con đường vô sản',
    content:
      'Nguyễn Ái Quốc khẳng định dứt khoát: muốn cứu nước và giải phóng dân tộc không có con đường nào khác con đường cách mạng vô sản. Đây là bước ngoặt quyết định trong tư tưởng của Người.',
    yearBadge: '1920 – 1924',
    imageUrl: DEFAULT_IMAGES.parisArchive,
    animation: 'cinematic',
    color: '#D97706',
    order: 5,
    positionHint: 'auto',
  },

  // Branch 3
  {
    id: 'branch-3',
    parentId: null,
    title: 'Nguyễn Ái Quốc chuẩn bị thành lập Đảng',
    shortLabel: 'Chuẩn bị thành lập Đảng',
    content:
      'Từ 1921 đến 1929, Nguyễn Ái Quốc bền bỉ truyền bá chủ nghĩa Mác – Lênin, lập Hội Việt Nam Cách mạng Thanh niên, đào tạo cán bộ và xuất bản sách báo chuẩn bị mọi mặt cho Đảng ra đời.',
    yearBadge: '1921 – 1929',
    imageUrl: DEFAULT_IMAGES.printingPress,
    animation: 'slide',
    color: '#0F766E',
    order: 3,
    positionHint: 'top-right',
  },
  {
    id: 'sub-3-1',
    parentId: 'branch-3',
    title: 'Truyền bá chủ nghĩa Mác – Lênin vào Việt Nam',
    shortLabel: 'Truyền bá lý luận',
    content:
      'Qua các tờ báo *Người cùng khổ* (1922) và tác phẩm *Bản án chế độ thực dân Pháp* (1925), Nguyễn Ái Quốc tố cáo chủ nghĩa thực dân và truyền bá tư tưởng cách mạng về nước. Phong trào công nhân và yêu nước chuyển biến mạnh mẽ.',
    yearBadge: '1921 – 1925',
    imageUrl: DEFAULT_IMAGES.printingPress,
    animation: 'fade',
    color: '#0F766E',
    order: 1,
    positionHint: 'auto',
  },
  {
    id: 'sub-3-2',
    parentId: 'branch-3',
    title: 'Thành lập Hội Việt Nam Cách mạng Thanh niên (1925)',
    shortLabel: 'Thanh niên (6/1925)',
    content:
      'Tháng 6/1925 tại Quảng Châu (Trung Quốc), Nguyễn Ái Quốc thành lập Hội Việt Nam Cách mạng Thanh niên với hạt nhân là Cộng sản đoàn. Đây là tổ chức tiền thân trực tiếp đưa chủ nghĩa Mác – Lênin vào phong trào trong nước.',
    yearBadge: '6/1925',
    imageUrl: DEFAULT_IMAGES.printingPress,
    animation: 'zoom',
    color: '#0F766E',
    order: 2,
    positionHint: 'auto',
  },
  {
    id: 'sub-3-3',
    parentId: 'branch-3',
    title: 'Mở các lớp huấn luyện cán bộ cách mạng',
    shortLabel: 'Đào tạo cán bộ',
    content:
      'Nguyễn Ái Quốc trực tiếp giảng dạy nhiều khóa huấn luyện chính trị ngắn ngày tại Quảng Châu cho thanh niên yêu nước. Sau khóa học, các cán bộ bí mật trở về nước hoạt động theo phong trào “Vô sản hóa”.',
    yearBadge: '1925 – 1927',
    imageUrl: DEFAULT_IMAGES.printingPress,
    animation: 'blur',
    color: '#0F766E',
    order: 3,
    positionHint: 'auto',
  },
  {
    id: 'sub-3-4',
    parentId: 'branch-3',
    title: 'Xuất bản báo Thanh Niên',
    shortLabel: 'Báo Thanh Niên (1925)',
    content:
      'Ngày 21/6/1925, số đầu tiên của báo *Thanh Niên* do Nguyễn Ái Quốc sáng lập chính thức ra mắt. Đây là tờ báo cách mạng đầu tiên của nước ta, tuyên truyền sâu rộng đường lối cứu nước mới.',
    yearBadge: '21/6/1925',
    imageUrl: DEFAULT_IMAGES.printingPress,
    animation: 'typewriter',
    color: '#0F766E',
    order: 4,
    positionHint: 'auto',
  },
  {
    id: 'sub-3-5',
    parentId: 'branch-3',
    title: 'Tác phẩm “Đường Kách mệnh” chuẩn bị tư tưởng, chính trị, tổ chức',
    shortLabel: 'Đường Kách mệnh (1927)',
    content:
      'Năm 1927, các bài giảng của Nguyễn Ái Quốc được tập hợp thành sách *Đường Kách mệnh*, nêu rõ mục tiêu, lực lượng và phương pháp cách mạng Việt Nam. Tác phẩm là kim chỉ nam chuẩn bị trực tiếp cho sự ra đời của Đảng.',
    yearBadge: '1927',
    imageUrl: DEFAULT_IMAGES.printingPress,
    animation: 'cinematic',
    color: '#0F766E',
    order: 5,
    positionHint: 'auto',
  },

  // Branch 4
  {
    id: 'branch-4',
    parentId: null,
    title: 'Thành lập Đảng Cộng sản Việt Nam',
    shortLabel: 'Thành lập Đảng (1930)',
    content:
      'Đầu năm 1930 tại Hương Cảng, Nguyễn Ái Quốc chủ trì Hội nghị hợp nhất ba tổ chức cộng sản thành Đảng Cộng sản Việt Nam, mở ra bước ngoặt lịch sử vĩ đại của dân tộc.',
    yearBadge: '1929 – 1930',
    imageUrl: DEFAULT_IMAGES.conference1930,
    animation: 'particles',
    color: '#991B1B',
    order: 4,
    positionHint: 'bottom-right',
  },
  {
    id: 'sub-4-1',
    parentId: 'branch-4',
    title: 'Ba tổ chức cộng sản ra đời cuối năm 1929',
    shortLabel: 'Ba tổ chức cộng sản',
    content:
      'Cuối năm 1929, phong trào cách mạng phát triển mạnh mẽ dẫn đến sự ra đời liên tiếp của ba tổ chức: Đông Dương Cộng sản Đảng, An Nam Cộng sản Đảng và Đông Dương Cộng sản Liên đoàn.',
    yearBadge: 'Cuối 1929',
    imageUrl: DEFAULT_IMAGES.conference1930,
    animation: 'fade',
    color: '#991B1B',
    order: 1,
    positionHint: 'auto',
  },
  {
    id: 'sub-4-2',
    parentId: 'branch-4',
    title: 'Yêu cầu thống nhất cấp thiết các tổ chức cộng sản',
    shortLabel: 'Yêu cầu thống nhất',
    content:
      'Ba tổ chức cộng sản hoạt động riêng rẽ, có lúc công kích lẫn nhau làm phân tán sức mạnh cách mạng. Yêu cầu lịch sử cấp thiết đặt ra là phải sớm hợp nhất thành một Đảng duy nhất.',
    yearBadge: 'Cuối 1929',
    imageUrl: DEFAULT_IMAGES.conference1930,
    animation: 'slide',
    color: '#991B1B',
    order: 2,
    positionHint: 'auto',
  },
  {
    id: 'sub-4-3',
    parentId: 'branch-4',
    title: 'Nguyễn Ái Quốc triệu tập và chủ trì Hội nghị hợp nhất',
    shortLabel: 'Vai trò Nguyễn Ái Quốc',
    content:
      'Với tư cách phái viên của Quốc tế Cộng sản, Nguyễn Ái Quốc đã chủ động triệu tập và trực tiếp chủ trì Hội nghị hợp nhất. Uy tín lớn và đường lối sáng suốt của Người đã quy tụ các đại biểu về một mối.',
    yearBadge: 'Đầu 1930',
    imageUrl: DEFAULT_IMAGES.conference1930,
    animation: 'scale',
    color: '#991B1B',
    order: 3,
    positionHint: 'auto',
  },
  {
    id: 'sub-4-4',
    parentId: 'branch-4',
    title: 'Hội nghị hợp nhất đầu tháng 2/1930 tại Hương Cảng',
    shortLabel: 'Hội nghị Hương Cảng',
    content:
      'Hội nghị diễn ra từ ngày 6/1 đến 7/2/1930 tại Cửu Long (Hương Cảng, Trung Quốc). Các đại biểu nhất trí thông qua Chánh cương vắn tắt, Sách lược vắn tắt và Điều lệ vắn tắt do Nguyễn Ái Quốc soạn thảo.',
    yearBadge: '2/1930',
    imageUrl: DEFAULT_IMAGES.conference1930,
    animation: 'cinematic',
    color: '#991B1B',
    order: 4,
    positionHint: 'auto',
  },
  {
    id: 'sub-4-5',
    parentId: 'branch-4',
    title: 'Đảng Cộng sản Việt Nam ra đời – Bước ngoặt vĩ đại',
    shortLabel: 'Ý nghĩa lịch sử',
    content:
      'Các tổ chức cộng sản hợp nhất thành Đảng Cộng sản Việt Nam (ngày 3/2 trở thành ngày kỷ niệm thành lập Đảng). Đảng ra đời chấm dứt khủng hoảng đường lối, đưa cách mạng Việt Nam gắn với cách mạng thế giới và giành nhiều thắng lợi vẻ vang.',
    yearBadge: '3/2/1930',
    imageUrl: DEFAULT_IMAGES.seaIslands,
    animation: 'particles',
    color: '#991B1B',
    order: 5,
    positionHint: 'auto',
  },
];

export const DEFAULT_GALLERY_IMAGES: Omit<GalleryImage, 'createdAt'>[] = [
  {
    id: 'img-backdrop',
    title: 'Không gian Di sản Lịch sử Việt Nam',
    url: DEFAULT_IMAGES.backdrop,
    altText: 'Họa tiết trống đồng Đông Sơn và không gian lưu trữ lịch sử Việt Nam',
    category: 'background',
  },
  {
    id: 'img-nha-rong',
    title: 'Bến Nhà Rồng năm 1911',
    url: DEFAULT_IMAGES.nhaRong,
    altText: 'Minh họa Bến Nhà Rồng năm 1911 nơi Nguyễn Tất Thành ra đi tìm đường cứu nước',
    category: 'branch-1',
  },
  {
    id: 'img-paris-1920',
    title: 'Tư liệu Paris & Luận cương Lênin (1920)',
    url: DEFAULT_IMAGES.parisArchive,
    altText: 'Bàn làm việc tư liệu lịch sử và báo chí cách mạng tại Paris năm 1920',
    category: 'branch-2',
  },
  {
    id: 'img-printing-1925',
    title: 'In ấn Báo Thanh Niên & Đường Kách mệnh',
    url: DEFAULT_IMAGES.printingPress,
    altText: 'Máy in lịch sử và tài liệu tuyên truyền cách mạng giai đoạn 1925–1927',
    category: 'branch-3',
  },
  {
    id: 'img-conference-1930',
    title: 'Hội nghị hợp nhất thành lập Đảng (1930)',
    url: DEFAULT_IMAGES.conference1930,
    altText: 'Không gian Hội nghị hợp nhất các tổ chức cộng sản tại Cửu Long, Hương Cảng năm 1930',
    category: 'branch-4',
  },
  {
    id: 'img-sea-islands',
    title: 'Cờ Tổ quốc trên biển đảo Việt Nam',
    url: DEFAULT_IMAGES.seaIslands,
    altText: 'Cờ đỏ sao vàng tung bay trên biển đảo chủ quyền thiêng liêng của Việt Nam',
    category: 'sovereignty',
  },
];

export const DEFAULT_BACKGROUNDS: Omit<BackgroundConfig, 'updatedAt'>[] = [
  {
    id: 'bg-main',
    target: 'main',
    label: 'Nền trang sơ đồ chính',
    imageUrl: DEFAULT_IMAGES.backdrop,
    overlayOpacity: 0.78,
  },
  {
    id: 'bg-loading',
    target: 'loading',
    label: 'Nền màn hình Loading (1% → 100%)',
    imageUrl: DEFAULT_IMAGES.seaIslands,
    overlayOpacity: 0.74,
  },
  {
    id: 'bg-branch-1',
    target: 'branch-1',
    label: 'Nền chuyển cảnh Nhánh 1',
    imageUrl: DEFAULT_IMAGES.nhaRong,
    overlayOpacity: 0.76,
  },
  {
    id: 'bg-branch-2',
    target: 'branch-2',
    label: 'Nền chuyển cảnh Nhánh 2',
    imageUrl: DEFAULT_IMAGES.parisArchive,
    overlayOpacity: 0.76,
  },
  {
    id: 'bg-branch-3',
    target: 'branch-3',
    label: 'Nền chuyển cảnh Nhánh 3',
    imageUrl: DEFAULT_IMAGES.printingPress,
    overlayOpacity: 0.76,
  },
  {
    id: 'bg-branch-4',
    target: 'branch-4',
    label: 'Nền chuyển cảnh Nhánh 4',
    imageUrl: DEFAULT_IMAGES.conference1930,
    overlayOpacity: 0.76,
  },
  {
    id: 'bg-admin',
    target: 'admin',
    label: 'Nền Admin Dashboard',
    imageUrl: DEFAULT_IMAGES.backdrop,
    overlayOpacity: 0.88,
  },
];

export const DEFAULT_ANIMATIONS: Omit<AnimationConfig, 'updatedAt'>[] = [
  {
    id: 'anim-main-page',
    target: 'main_page',
    label: 'Hiệu ứng trang chính',
    preset: 'cinematic',
    durationMs: 650,
  },
  {
    id: 'anim-loading',
    target: 'loading',
    label: 'Hiệu ứng màn hình Loading',
    preset: 'fade',
    durationMs: 500,
  },
  {
    id: 'anim-page-transition',
    target: 'page_transition',
    label: 'Hiệu ứng chuyển trang / nhánh',
    preset: 'cinematic',
    durationMs: 550,
  },
  {
    id: 'anim-branch-default',
    target: 'branch_default',
    label: 'Hiệu ứng mặc định Nhánh lớn',
    preset: 'scale',
    durationMs: 450,
  },
  {
    id: 'anim-subnode-default',
    target: 'subnode_default',
    label: 'Hiệu ứng mặc định Nhánh nhỏ',
    preset: 'slide',
    durationMs: 400,
  },
];

export async function seedDatabaseIfEmpty(db: DatabaseAdapter, force = false): Promise<void> {
  const now = new Date().toISOString();

  const existingNodes = await db.query<{ id: string }>('SELECT id FROM mindmap_nodes LIMIT 1');
  if (force) {
    await db.run('DELETE FROM mindmap_nodes');
    await db.run('DELETE FROM images');
    await db.run('DELETE FROM backgrounds');
    await db.run('DELETE FROM animations');
    // Preserve adminCredentialHash if present
    await db.run("DELETE FROM site_settings WHERE key != 'adminCredentialHash'");
  }

  if (force || existingNodes.length === 0) {
    for (const node of DEFAULT_BRANCHES_AND_SUBNODES) {
      await db.run(
        `INSERT INTO mindmap_nodes
         (id, parent_id, title, short_label, content, year_badge, image_url, animation, color, sort_order, position_hint, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT (id) DO NOTHING`,
        [
          node.id,
          node.parentId,
          node.title,
          node.shortLabel,
          node.content,
          node.yearBadge,
          node.imageUrl,
          node.animation,
          node.color,
          node.order,
          node.positionHint,
          now,
          now,
        ]
      );
    }
  }

  const existingSettings = await db.query<{ key: string }>("SELECT key FROM site_settings WHERE key = 'siteTitle'");
  if (force || existingSettings.length === 0) {
    const entries = Object.entries(DEFAULT_SITE_SETTINGS);
    for (const [key, val] of entries) {
      await db.run(
        `INSERT INTO site_settings (key, value, updated_at)
         VALUES (?, ?, ?)
         ON CONFLICT (key) DO NOTHING`,
        [key, JSON.stringify(val), now]
      );
    }
  }

  const existingImages = await db.query<{ id: string }>('SELECT id FROM images LIMIT 1');
  if (force || existingImages.length === 0) {
    for (const img of DEFAULT_GALLERY_IMAGES) {
      await db.run(
        `INSERT INTO images (id, title, url, alt_text, category, created_at)
         VALUES (?, ?, ?, ?, ?, ?)
         ON CONFLICT (id) DO NOTHING`,
        [img.id, img.title, img.url, img.altText, img.category, now]
      );
    }
  }

  const existingBgs = await db.query<{ id: string }>('SELECT id FROM backgrounds LIMIT 1');
  if (force || existingBgs.length === 0) {
    for (const bg of DEFAULT_BACKGROUNDS) {
      await db.run(
        `INSERT INTO backgrounds (id, target, label, image_url, overlay_opacity, updated_at)
         VALUES (?, ?, ?, ?, ?, ?)
         ON CONFLICT (target) DO NOTHING`,
        [bg.id, bg.target, bg.label, bg.imageUrl, bg.overlayOpacity, now]
      );
    }
  }

  const existingAnims = await db.query<{ id: string }>('SELECT id FROM animations LIMIT 1');
  if (force || existingAnims.length === 0) {
    for (const anim of DEFAULT_ANIMATIONS) {
      await db.run(
        `INSERT INTO animations (id, target, label, preset, duration_ms, updated_at)
         VALUES (?, ?, ?, ?, ?, ?)
         ON CONFLICT (target) DO NOTHING`,
        [anim.id, anim.target, anim.label, anim.preset, anim.durationMs, now]
      );
    }
  }
}
