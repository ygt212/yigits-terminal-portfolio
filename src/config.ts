export const config = {
    // Kullanıcı Bilgileri
    user: {
        name: 'Yiğit',
        title: 'Vibe Coder',
        location: 'Çankırı, Türkiye',
        socials: {
            github: 'https://github.com/ygt212',
            linkedin: 'https://www.linkedin.com/in/talha-yi%C4%9Fit-y%C4%B1ld%C4%B1r%C4%B1m-9aa84a27a/',
            instagram: 'https://www.instagram.com/yigityyildirm/'
        },
        // 'about' komutu çıktısı
        bio: [
            'Modern web teknolojilerinde uzmanlaşmış tutkulu bir geliştiriciyim.',
            'Karmaşık problemlere zarif çözümler üretmeyi severim.',
            'Açık kaynak tutkunu ve sürekli öğrenen biriyim.',
            'JavaScript ekosistemine her zaman güvenirim.'
        ],
        // 'skills' komutu çıktısı
        skills: [
            {
                category: 'Arayüz (Frontend)',
                items: ['React', 'Next.js', 'TypeScript', 'Tailwind CSS', 'Framer Motion', 'Three.js']
            },
            {
                category: 'Sunucu (Backend)',
                items: ['Next.js', 'Node.js', 'MDX']
            }
        ]
    },

    // Terminal Görünümü ve Davranışı
    terminal: {
        prompt: {
            user: 'ygt',
            host: 'portfolio',
            symbol: '$'
        },
        colors: {
            user: '#50fa7b',
            host: '#bd93f9',
            cmd: '#f8f8f2',
        },
        ui: {
            windowTitle: 'ygt@portfolio — bash',
            bootLogo: `
██╗   ██╗ ██████╗ ████████╗
╚██╗ ██╔╝██╔════╝ ╚══██╔══╝
 ╚████╔╝ ██║  ███╗   ██║   
  ╚██╔╝  ██║   ██║   ██║   
   ██║   ╚██████╔╝   ██║   
   ╚═╝    ╚═════╝    ╚═╝   
      `,
            bootHeader: 'AMIBIOS (C) 2025 American Megatrends, Inc.',
            bootSubHeader: 'ASUS TERMINAL-Portfolio ACPI BIOS Revision 1002'
        }
    },

    // 'welcome' komutu çıktısı
    welcome: {
        message: [
            'Etkileşimli terminal portfolyoma hoş geldiniz!',
            'Burası çalışmalarımı keşfetmeniz için tasarlandı.',
            'Buradaki her şey klavye komutlarına yanıt verir.'
        ],
        tips: [
            'Komutları görmek için "help" yazın',
            'Hakkımda bilgi için "about" yazın',
            'Projelerimi görmek için "projects" yazın',
            'İpucu: Geçmiş komutlar için ↑/↓ ok tuşlarını kullanın.'
        ]
    }
};
