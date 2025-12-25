// ============================================
// YERLEŞİK TERMINAL KOMUTLARI
// Modüler ve kendi başına çalışabilen komut yapıları
// ============================================

import { commandRegistry, text, error, success, info, ascii, link, ok, fail } from './command-registry';
import type { CommandDefinition } from '@/types';
import { config } from '@/config';

// ============================================
// HELP KOMUTU
// ============================================

const helpCommand: CommandDefinition = {
    name: 'help',
    description: 'Mevcut komutları listeler',
    usage: 'help [komut]',
    handler: (ctx) => {
        const commands = commandRegistry.getAll();

        // Belirli bir komutun detayını göster
        if (ctx.args.length > 0) {
            const cmdName = ctx.args[0];
            const cmd = commandRegistry.get(cmdName);

            if (!cmd) {
                return fail(error(`Komut bulunamadı: ${cmdName}`));
            }

            return ok(
                info(`Komut: ${cmd.name}`),
                text(`Açıklama: ${cmd.description}`),
                text(`Kullanım: ${cmd.usage || cmd.name}`),
                ...(cmd.aliases ? [text(`Alternatifler: ${cmd.aliases.join(', ')}`)] : [])
            );
        }

        // Tüm komutları listele (gizli olanları hariç tut)
        const visibleCommands = commands.filter(c => !c.hidden);
        const maxLen = Math.max(...visibleCommands.map(c => c.name.length)) + 4;
        const sortedCommands = visibleCommands.sort((a, b) => a.name.localeCompare(b.name));

        return ok(
            text(''),
            ascii('  MEVCUT KOMUTLAR'),
            ascii('  ═══════════════'),
            text(''),
            ...sortedCommands.map(cmd =>
                text(`  ${cmd.name.padEnd(maxLen)} - ${cmd.description}`)
            ),
            text(''),
            info('Detaylı kullanım için "help <komut>" yazın.'),
            text('')
        );
    }
};

// ============================================
// CLEAR KOMUTU
// ============================================

const clearCommand: CommandDefinition = {
    name: 'clear',
    description: 'Terminal ekranını temizler',
    usage: 'clear',
    aliases: ['cls', 'c'],
    handler: () => {
        return {
            output: [],
            exitCode: 0,
            clearHistory: true // useTerminal tarafından işlenir
        };
    }
};

// ============================================
// ABOUT KOMUTU
// ============================================

const aboutCommand: CommandDefinition = {
    name: 'about',
    description: 'Hakkımda bilgi verir',
    usage: 'about',
    aliases: ['whoami', 'info'],
    handler: () => {
        const { user } = config;
        return ok(
            text(''),
            info(`Merhaba! Ben ${user.name}`),
            text(user.title),
            text(''),
            text(''),
            ...user.bio.map(line => text(line)),
            text(''),
            text(user.location),
            text('')
        );
    }
};

// ============================================
// SKILLS KOMUTU
// ============================================

const skillsCommand: CommandDefinition = {
    name: 'skills',
    description: 'Teknik yeteneklerimi listeler',
    usage: 'skills',
    aliases: ['stack', 'tech', 'yetenekler'],
    handler: () => {
        const output = [text('')];

        config.user.skills.forEach(skill => {
            output.push(info(`[ ${skill.category} ]`));
            output.push(text(`  ${skill.items.join(' • ')}`));
            output.push(text(''));
        });

        return ok(...output);
    }
};

// ============================================
// PROJECTS KOMUTU (ls projects kısayolu)
// ============================================

const projectsCommand: CommandDefinition = {
    name: 'projects',
    description: 'Tüm projeleri listeler',
    usage: 'projects',
    aliases: ['work', 'portfolio', 'projeler'],
    handler: async (ctx) => {
        // ls mantığını programatik olarak kullan
        const lsHandlers = commandRegistry.get('ls');
        if (lsHandlers) {
            return await lsHandlers.handler({
                ...ctx,
                args: ['projects']
            });
        }
        return fail(error('Projeler listelenemedi.'));
    }
};

// ============================================
// CONTACT KOMUTU
// ============================================

const contactCommand: CommandDefinition = {
    name: 'contact',
    description: 'İletişim bilgilerini gösterir',
    usage: 'contact',
    aliases: ['socials', 'iletisim'],
    handler: () => {
        const { socials } = config.user;
        return ok(
            text(''),
            info('Bana şu kanallardan ulaşabilirsiniz:'),
            text(''),
            link(`🔗 GitHub:    ${socials.github}`, socials.github),
            link(`💼 LinkedIn:  ${socials.linkedin}`, socials.linkedin),
            link(`📷 Instagram: ${socials.instagram}`, socials.instagram),
            text('')
        );
    }
};

// ============================================
// ECHO KOMUTU
// ============================================

const echoCommand: CommandDefinition = {
    name: 'echo',
    description: 'Yazılan mesajı ekrana basar',
    usage: 'echo <mesaj>',
    handler: (ctx) => {
        if (ctx.args.length === 0) {
            return ok(text(''));
        }
        return ok(text(ctx.args.join(' ')));
    }
};

// ============================================
// DATE KOMUTU
// ============================================

const dateCommand: CommandDefinition = {
    name: 'date',
    description: 'Güncel tarih ve saati gösterir',
    usage: 'date',
    aliases: ['time', 'now', 'tarih'],
    handler: () => {
        return ok(text(new Date().toString()));
    }
};

// ============================================
// HISTORY KOMUTU
// ============================================

const historyCommand: CommandDefinition = {
    name: 'history',
    description: 'Komut geçmişini gösterir',
    usage: 'history',
    aliases: ['gecmis'],
    handler: (ctx) => {
        return ok(
            text(''),
            ...ctx.history.map((item, index) =>
                text(`${(index + 1).toString().padStart(3, ' ')}  ${item.input}`)
            ),
            text('')
        );
    }
};

// ============================================
// WELCOME KOMUTU
// ============================================

const welcomeCommand: CommandDefinition = {
    name: 'welcome',
    description: 'Karşılama mesajını gösterir',
    usage: 'welcome',
    handler: () => {
        return ok(
            text(''),
            ascii(config.terminal.ui.bootLogo),
            info(`⚡ ${config.user.title} ⚡`),
            text(''),
            ...config.welcome.message.map(m => text(m)),
            text(''),
            info('Başlangıç İpuçları:'),
            ...config.welcome.tips.map(t => text(`  > ${t}`)),
            text('')
        );
    }
};

// ============================================
// NEOFETCH KOMUTU (Eğlence amaçlı)
// ============================================

const neofetchCommand: CommandDefinition = {
    name: 'neofetch',
    description: 'Sistem bilgilerini gösterir',
    usage: 'neofetch',
    aliases: ['sysinfo'],
    handler: () => {
        const { name } = config.user;
        const { user, host } = config.terminal.prompt;

        return ok(
            text(''),
            ascii(`
       ██████████████████  ${user}@${host}
      ██████████████████  ----------------
     ██████████████████  İşletim Sis: TerminalOS v1.0
    ██████████████████  Host: Next.js 16
   ██████████████████  Çekirdek: TypeScript 5
  ██████████████████  Çalışma Süresi: Sonsuza Dek
 ██████████████████  Kabuk (Shell): Bash (Simüle)
██████████████████  Tema: Retro Yeşil (CRT)
                    Font: JetBrains Mono
            `),
            text('')
        );
    }
};

// ============================================
// DOSYA SİSTEMİ KOMUTLARI (ls, cat)
// ============================================

const lsCommand: CommandDefinition = {
    name: 'ls',
    description: 'İçerikleri listeler',
    usage: 'ls [dizin]',
    aliases: ['dir', 'list', 'listele'],
    handler: async (ctx) => {
        const { listContent } = await import('@/app/actions');
        const content = await listContent();

        const dir = ctx.args[0]?.toLowerCase();

        if (dir === 'projects' || dir === 'projects/') {
            if (content.projects.length === 0) {
                return ok(text('Hiç proje bulunamadı.'));
            }
            return ok(
                text(''),
                info('📁 ~/projects/'),
                text(''),
                ...content.projects.map(p =>
                    text(`  📄 ${p.slug}.mdx  →  ${p.title}`)
                ),
                text(''),
                info(`Toplam: ${content.projects.length} dosya`),
                text('')
            );
        }

        // Ana dizini listele
        return ok(
            text(''),
            info('📁 ~/'),
            text(''),
            text('  📁 projects/     ' + `(${content.projects.length} dosya)`),
            text('  📄 about.txt'),
            text('  📄 skills.json'),
            text('  📄 contact.txt'),
            text(''),
            info('Kullanım: "ls projects" ile proje listesini görebilirsiniz.'),
            text('')
        );
    }
};

const catCommand: CommandDefinition = {
    name: 'cat',
    description: 'Dosya içeriğini okur',
    usage: 'cat <yol>  (örn: cat projects/terminal-portfolio)',
    aliases: ['read', 'show', 'view', 'oku'],
    handler: async (ctx) => {
        if (ctx.args.length === 0) {
            return fail(
                error('Kullanım: cat <dosya-yolu>'),
                text('Örnek: cat projects/hello-world')
            );
        }

        const path = ctx.args[0];
        const { getContentByPath } = await import('@/app/actions');
        const result = await getContentByPath(path);

        if (result.type === 'error') {
            return fail(error(result.error || 'Bilinmeyen hata oluştu'));
        }

        if (result.type === 'project' && result.data) {
            const project = result.data as any;

            return ok(
                text(''),
                info('╔══════════════════════════════════════════════════════════════╗'),
                info(`║  📦 ${project.title.toUpperCase().padEnd(54)}║`),
                info('╚══════════════════════════════════════════════════════════════╝'),
                text(''),
                text(`📝 ${project.description}`),
                text(''),
                success('🛠️  Teknolojiler:'),
                text(`   ${project.technologies.join(' • ')}`),
                text(''),
                ...(project.githubUrl ? [link(`🔗 GitHub: ${project.githubUrl}`, project.githubUrl)] : []),
                ...(project.liveUrl ? [link(`🌐 Canlı:  ${project.liveUrl}`, project.liveUrl)] : []),
                text(''),
                info('─────────────────────────────────────────'),
                text(''),
                text(project.content),
                text(''),
                text(`📅 Tarih: ${project.date}`),
                text('')
            );
        }

        return fail(error('Dosya içeriği okunamadı.'));
    }
};

// ============================================
// EASTER EGG: MATRIX KOMUTU
// ============================================

const matrixCommand: CommandDefinition = {
    name: 'matrix',
    description: 'Matrix modunu aktifleştirir',
    usage: 'matrix',
    aliases: ['redpill', 'neo'],
    hidden: true,  // Easter Egg - help'te görünmez
    handler: (ctx) => {
        // Bu komut özel olarak işlenir - callback tetiklenir
        return {
            output: [
                { type: 'success', content: '' },
                { type: 'ascii', content: 'Wake up, Neo...' },
                { type: 'success', content: 'The Matrix has you...' },
                { type: 'info', content: 'Follow the white rabbit. 🐇' },
                { type: 'success', content: '' },
            ],
            exitCode: 0,
            triggerMatrix: true // Özel flag - TerminalWindow tarafından işlenecek
        };
    }
};

// ============================================
// EASTER EGG: RM KOMUTU (Sistem Çökmesi)
// ============================================

const rmCommand: CommandDefinition = {
    name: 'rm',
    description: 'Dosya siler (tehlikeli!)',
    usage: 'rm <dosya>',
    hidden: true,  // Easter Egg - help'te görünmez
    handler: (ctx) => {
        const args = ctx.args.join(' ').toLowerCase();

        // Check for dangerous patterns
        if (args.includes('-rf /') || args.includes('-rf *') || args.includes('-rf /*')) {
            // This triggers the crash sequence
            return {
                output: [
                    { type: 'error', content: '' },
                    { type: 'error', content: '⚠️  UYARI: Kritik sistem komutu algılandı!' },
                    { type: 'error', content: '' },
                    { type: 'error', content: '🗑️  DELETING SYSTEM FILES...' },
                    { type: 'error', content: '   /bin/bash... DELETED' },
                    { type: 'error', content: '   /etc/passwd... DELETED' },
                    { type: 'error', content: '   /usr/lib/*... DELETED' },
                    { type: 'error', content: '   /home/*... DELETED' },
                    { type: 'error', content: '   /var/log/*... DELETED' },
                    { type: 'error', content: '' },
                    { type: 'error', content: '💀 KERNEL PANIC - SYSTEM HALTED 💀' },
                ],
                exitCode: 1,
                triggerCrash: true // Özel flag - TerminalWindow tarafından işlenecek
            };
        }

        // Normal rm usage
        if (ctx.args.length === 0) {
            return fail(error('Kullanım: rm <dosya>'));
        }

        return ok(
            info(`Simülasyon: '${ctx.args.join(' ')}' silindi.`),
            text('(Gerçek bir dosya silinmedi)')
        );
    }
};

// ============================================
// CRACK KOMUTU - System Override Mini Oyun
// ============================================

const crackCommand: CommandDefinition = {
    name: 'crack',
    description: 'Sistem kırma simülasyonu başlatır',
    usage: 'crack',
    aliases: ['hack', 'bruteforce', 'kir'],
    handler: () => {
        // Not: Oyun aslında TerminalWindow'da startCrackGame() ile başlatılır
        // Bu sadece başlangıç metinlerini döner
        return {
            output: [
                { type: 'text', content: '' },
                { type: 'warning', content: '[SİSTEM]: Hedef IP taraması başlatılıyor...' },
                { type: 'success', content: '[BAŞARILI]: Port 443 açık. Güvenlik Duvarı: "IronWall v4"' },
                { type: 'text', content: '' },
                { type: 'info', content: '[BİLGİ]: Şifreli veri paketine ulaşmak için 1-100 arasında bir PIN girin.' },
                { type: 'error', content: '[UYARI]: Saldırı tespit edilmeden önce 7 deneme hakkınız var.' },
                { type: 'text', content: '' },
                { type: 'warning', content: '🔐 Brute Force Attack başlatıldı... Çıkmak için "exit" yazın.' },
                { type: 'text', content: '' }
            ],
            exitCode: 0,
            triggerCrack: true // Bu flag TerminalWindow tarafından işlenecek
        };
    }
};

// ============================================
// HINT KOMUTU - Easter Egg İpuçları
// ============================================


const easterEggHints = [
    {
        emoji: '🐇',
        hint: 'Gerçeklik sadece bir simülasyon mu? Beyaz tavşanı takip et... Ya da sadece filmin adını yaz.',
        category: 'Kırmızı Hap'
    },
    {
        emoji: '💣',
        hint: 'Bu sistemi çökertmeye cesaretin var mı? Linux\'un en tehlikeli, yasaklı silme komutunu biliyor musun? (Kök dizini hedefle...)',
        category: 'Tehlikeli Bölge'
    },
    {
        emoji: '🎮',
        hint: 'Eski oyuncular hile kodlarını asla unutmaz. YUKARI, YUKARI, AŞAĞI, AŞAĞI... Gerisini parmakların hatırlar.',
        category: 'Retro Gaming'
    }
];

const hintCommand: CommandDefinition = {
    name: 'hint',
    description: 'Gizli özellikler için ipucu verir',
    usage: 'hint',
    aliases: ['ipucu', 'secret', 'easter'],
    handler: () => {
        // Rastgele bir ipucu seç
        const randomIndex = Math.floor(Math.random() * easterEggHints.length);
        const selectedHint = easterEggHints[randomIndex];

        return ok(
            text(''),
            { type: 'info', content: `${selectedHint.emoji} [ ${selectedHint.category} ]` },
            text(''),
            { type: 'warning', content: `"${selectedHint.hint}"` },
            text(''),
            { type: 'text', content: '💡 İpucu: Başka ipuçları için tekrar "hint" yazabilirsin...' },
            text('')
        );
    }
};

// ============================================
// TÜM KOMUTLARI KAYDET
// ============================================

export function registerBuiltInCommands(): void {
    commandRegistry.register(helpCommand);
    commandRegistry.register(clearCommand);
    commandRegistry.register(aboutCommand);
    commandRegistry.register(skillsCommand);
    commandRegistry.register(projectsCommand);
    commandRegistry.register(contactCommand);
    commandRegistry.register(echoCommand);
    commandRegistry.register(dateCommand);
    commandRegistry.register(historyCommand);
    commandRegistry.register(welcomeCommand);
    commandRegistry.register(neofetchCommand);
    commandRegistry.register(lsCommand);
    commandRegistry.register(catCommand);
    commandRegistry.register(hintCommand);
    commandRegistry.register(crackCommand);
    // Easter Eggs (gizli - help'te görünmez)
    commandRegistry.register(matrixCommand);
    commandRegistry.register(rmCommand);
}

// Modül yüklendiğinde otomatik kaydet
registerBuiltInCommands();

