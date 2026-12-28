import { defineConfig } from 'vitepress'

// Cấu hình trang học Redteam Academy.
// Nội dung dựa trên bộ cheatsheet InternalAllTheThings, viết lại theo hướng
// giải thích bản chất + lab tự dựng + luyện tập trên nền tảng ngoài.
export default defineConfig({
  title: 'Redteam Academy',
  base: '/redteam/',
  description: 'Học và thực hành redteam nội bộ: Linux, pivoting, Active Directory',
  lang: 'vi-VN',
  lastUpdated: true,
  cleanUrls: true,
  ignoreDeadLinks: true,
  appearance: 'dark',

  head: [
    ['meta', { name: 'robots', content: 'noindex' }],
    ['meta', { name: 'color-scheme', content: 'dark light' }]
  ],

  themeConfig: {
    outline: { level: [2, 3], label: 'Trên trang này' },
    docFooter: { prev: 'Bài trước', next: 'Bài sau' },
    darkModeSwitchLabel: 'Giao diện',
    sidebarMenuLabel: 'Mục lục',
    returnToTopLabel: 'Lên đầu trang',
    lastUpdatedText: 'Cập nhật',

    nav: [
      { text: 'Bắt đầu', link: '/gioi-thieu' },
      { text: 'Lộ trình', link: '/lo-trinh' },
      {
        text: 'Chủ đề',
        items: [
          { text: 'Truy cập ban đầu', link: '/initial-access/' },
          { text: 'Leo thang đặc quyền Linux', link: '/linux-privesc/' },
          { text: 'Leo thang đặc quyền Windows', link: '/windows-privesc/' },
          { text: 'Pivoting', link: '/pivoting/' },
          { text: 'Active Directory', link: '/active-directory/' },
          { text: 'Active Directory nâng cao', link: '/ad-nangcao/' },
          { text: 'Tấn công Cloud (AWS/Azure)', link: '/cloud/' },
          { text: 'Persistence (duy trì truy cập)', link: '/persistence/' },
          { text: 'Command & Control (C2)', link: '/c2/' },
          { text: 'Né tránh phòng thủ (EDR/AMSI)', link: '/evasion/' }
        ]
      },
      { text: 'Lab', link: '/lab/' },
      { text: 'Luyện tập ngoài', link: '/luyen-tap/' },
      { text: 'Cheatsheet', link: '/cheatsheet/' }
    ],

    sidebar: {
      '/initial-access/': [
        {
          text: 'Truy cập ban đầu',
          collapsed: false,
          items: [
            { text: 'Tổng quan & đạo đức', link: '/initial-access/' },
            { text: '1. Phishing', link: '/initial-access/phishing' },
            { text: '2. HTML smuggling', link: '/initial-access/html-smuggling' },
            { text: '3. Office macro', link: '/initial-access/office-macro' },
            { text: '4. ClickFix', link: '/initial-access/clickfix' },
            { text: 'Phát hiện & phòng thủ', link: '/initial-access/phong-thu' },
            { text: 'Tự kiểm tra', link: '/initial-access/tu-kiem-tra' }
          ]
        }
      ],
      '/cloud/': [
        {
          text: 'Tấn công Cloud (AWS/Azure)',
          collapsed: false,
          items: [
            { text: 'Tổng quan', link: '/cloud/' },
            { text: '1. Nền tảng cloud', link: '/cloud/nen-tang' },
            { text: '2. AWS', link: '/cloud/aws' },
            { text: '3. Azure / Entra ID', link: '/cloud/azure' },
            { text: 'Phát hiện & phòng thủ', link: '/cloud/phong-thu' },
            { text: 'Tự kiểm tra', link: '/cloud/tu-kiem-tra' }
          ]
        }
      ],
      '/c2/': [
        {
          text: 'Command & Control (C2)',
          collapsed: false,
          items: [
            { text: 'Tổng quan & đạo đức', link: '/c2/' },
            { text: '1. Kiến trúc C2', link: '/c2/kien-truc' },
            { text: '2. Kênh liên lạc', link: '/c2/kenh-lien-lac' },
            { text: '3. Các framework', link: '/c2/frameworks' },
            { text: 'Phát hiện & phòng thủ', link: '/c2/phong-thu' },
            { text: 'Tự kiểm tra', link: '/c2/tu-kiem-tra' }
          ]
        }
      ],
      '/persistence/': [
        {
          text: 'Persistence (duy trì truy cập)',
          collapsed: false,
          items: [
            { text: 'Tổng quan & OPSEC', link: '/persistence/' },
            { text: '1. Trên Linux', link: '/persistence/linux' },
            { text: '2. Trên Windows', link: '/persistence/windows' },
            { text: '3. Trong Active Directory', link: '/persistence/active-directory' },
            { text: 'Phát hiện & phòng thủ', link: '/persistence/phong-thu' },
            { text: 'Tự kiểm tra', link: '/persistence/tu-kiem-tra' }
          ]
        }
      ],
      '/linux-privesc/': [
        {
          text: 'Leo thang đặc quyền Linux',
          collapsed: false,
          items: [
            { text: 'Tổng quan', link: '/linux-privesc/' },
            { text: '1. Liệt kê hệ thống', link: '/linux-privesc/liet-ke' },
            { text: '2. Sudo cấu hình sai', link: '/linux-privesc/sudo' },
            { text: '3. SUID và PATH hijack', link: '/linux-privesc/suid' },
            { text: '4. Linux capabilities', link: '/linux-privesc/capabilities' },
            { text: '5. Cron job', link: '/linux-privesc/cron' },
            { text: 'Phát hiện & phòng thủ', link: '/linux-privesc/phong-thu' },
            { text: 'Tự kiểm tra', link: '/linux-privesc/tu-kiem-tra' }
          ]
        }
      ],
      '/windows-privesc/': [
        {
          text: 'Leo thang đặc quyền Windows',
          collapsed: false,
          items: [
            { text: 'Tổng quan', link: '/windows-privesc/' },
            { text: '1. Liệt kê hệ thống', link: '/windows-privesc/liet-ke' },
            { text: '2. Token đặc quyền', link: '/windows-privesc/token-dac-quyen' },
            { text: '3. Dịch vụ cấu hình sai', link: '/windows-privesc/dich-vu' },
            { text: '4. Registry & MSI', link: '/windows-privesc/registry-msi' },
            { text: '5. UAC bypass', link: '/windows-privesc/uac' },
            { text: 'Phát hiện & phòng thủ', link: '/windows-privesc/phong-thu' },
            { text: 'Tự kiểm tra', link: '/windows-privesc/tu-kiem-tra' }
          ]
        }
      ],
      '/pivoting/': [
        {
          text: 'Pivoting',
          collapsed: false,
          items: [
            { text: 'Tổng quan', link: '/pivoting/' },
            { text: '1. Mô hình mạng nhiều lớp', link: '/pivoting/mo-hinh' },
            { text: '2. Port forwarding với SSH', link: '/pivoting/ssh' },
            { text: '3. SOCKS proxy & proxychains', link: '/pivoting/socks' },
            { text: '4. Chisel & Ligolo-ng', link: '/pivoting/chisel-ligolo' },
            { text: 'Phát hiện & phòng thủ', link: '/pivoting/phong-thu' },
            { text: 'Tự kiểm tra', link: '/pivoting/tu-kiem-tra' }
          ]
        }
      ],
      '/active-directory/': [
        {
          text: 'Active Directory',
          collapsed: false,
          items: [
            { text: 'Tổng quan', link: '/active-directory/' },
            { text: '1. Nền tảng AD & Kerberos', link: '/active-directory/nen-tang' },
            { text: '2. Liệt kê domain', link: '/active-directory/liet-ke' },
            { text: '3. Password spraying', link: '/active-directory/spraying' },
            { text: '4. AS-REP roasting', link: '/active-directory/asrep' },
            { text: '5. Kerberoasting', link: '/active-directory/kerberoasting' },
            { text: '6. Lạm dụng ACL', link: '/active-directory/acl' },
            { text: 'Phát hiện & phòng thủ', link: '/active-directory/phong-thu' },
            { text: 'Tự kiểm tra', link: '/active-directory/tu-kiem-tra' }
          ]
        }
      ],
      '/ad-nangcao/': [
        {
          text: 'Active Directory nâng cao',
          collapsed: false,
          items: [
            { text: 'Tổng quan', link: '/ad-nangcao/' },
            { text: '1. ADCS — nền tảng', link: '/ad-nangcao/adcs-nen-tang' },
            { text: '2. ADCS — ESC1', link: '/ad-nangcao/adcs-esc1' },
            { text: '3. ADCS — ESC8 (relay)', link: '/ad-nangcao/adcs-esc8' },
            { text: '4. NTLM relay & coerce', link: '/ad-nangcao/relay-coerce' },
            { text: '5. Kerberos delegation', link: '/ad-nangcao/delegation' },
            { text: '6. Trust giữa domain', link: '/ad-nangcao/trust' },
            { text: 'Phát hiện & phòng thủ', link: '/ad-nangcao/phong-thu' },
            { text: 'Tự kiểm tra', link: '/ad-nangcao/tu-kiem-tra' }
          ]
        }
      ],
      '/evasion/': [
        {
          text: 'Né tránh phòng thủ (EDR/AMSI)',
          collapsed: false,
          items: [
            { text: 'Tổng quan & OPSEC', link: '/evasion/' },
            { text: '1. AMSI', link: '/evasion/amsi' },
            { text: '2. Cơ chế EDR', link: '/evasion/edr-co-che' },
            { text: '3. Kỹ thuật né tránh', link: '/evasion/ne-tranh' },
            { text: '4. Living off the land', link: '/evasion/lolbas' },
            { text: 'Phát hiện & phòng thủ', link: '/evasion/phong-thu' },
            { text: 'Tự kiểm tra', link: '/evasion/tu-kiem-tra' }
          ]
        }
      ],
      '/lab/': [
        {
          text: 'Lab trên máy bạn',
          collapsed: false,
          items: [
            { text: 'Giới thiệu & an toàn', link: '/lab/' },
            { text: 'Lab Linux privesc', link: '/lab/linux' },
            { text: 'Lab pivoting', link: '/lab/pivoting' },
            { text: 'Lab Active Directory', link: '/lab/active-directory' }
          ]
        }
      ],
      '/cheatsheet/': [
        {
          text: 'Cheatsheet — tra cứu nhanh',
          collapsed: false,
          items: [
            { text: 'Giới thiệu', link: '/cheatsheet/' },
            { text: 'Leo quyền Linux', link: '/cheatsheet/linux-privesc' },
            { text: 'Leo quyền Windows', link: '/cheatsheet/windows-privesc' },
            { text: 'Pivoting', link: '/cheatsheet/pivoting' },
            { text: 'Active Directory', link: '/cheatsheet/active-directory' }
          ]
        }
      ],
      '/luyen-tap/': [
        {
          text: 'Luyện tập nền tảng ngoài',
          collapsed: false,
          items: [
            { text: 'Chọn nền tảng', link: '/luyen-tap/' },
            { text: 'Máy theo chủ đề', link: '/luyen-tap/may-theo-chu-de' },
            { text: 'Lab Active Directory lớn', link: '/luyen-tap/ad-lab-lon' }
          ]
        }
      ]
    },

    socialLinks: [
      { icon: 'github', link: 'https://github.com/swisskyrepo/InternalAllTheThings' }
    ],

    footer: {
      message: 'Chỉ dùng cho học tập và kiểm thử được ủy quyền. Dựa trên InternalAllTheThings (tác giả swisskyrepo).',
      copyright: 'Tự dựng cho mục đích học redteam.'
    },

    search: {
      provider: 'local',
      options: {
        locales: {
          root: {
            translations: {
              button: { buttonText: 'Tìm kiếm', buttonAriaLabel: 'Tìm kiếm' },
              modal: {
                noResultsText: 'Không có kết quả cho',
                resetButtonTitle: 'Xóa tìm kiếm',
                footer: { selectText: 'chọn', navigateText: 'di chuyển', closeText: 'đóng' }
              }
            }
          }
        }
      }
    }
  }
})
