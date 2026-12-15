const {
    Client,
    GatewayIntentBits,
    EmbedBuilder,
    ActionRowBuilder,
    ButtonBuilder,
    ButtonStyle,
    PermissionsBitField,
    Events
} = require('discord.js');

const TOKEN = 'YOUR_BOT_TOKEN_HERE';

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent,
        GatewayIntentBits.GuildMembers,
        GatewayIntentBits.GuildModeration
    ]
});

const guildSettings = new Map();

function getSettings(guildId) {
    if (!guildSettings.has(guildId)) {
        guildSettings.set(guildId, {
            antiLink: true,
            antiSpam: true,
            antiBot: true,
            antiRaid: false
        });
    }
    return guildSettings.get(guildId);
}

function createDashboard(guild) {
    const settings = getSettings(guild.id);

    const embed = new EmbedBuilder()
        .setTitle(`🛡️ لوحة تحكم الحماية - ${guild.name}`)
        .setDescription('مرحباً! استخدم الأزرار أدناه لتفعيل أو تعطيل أنظمة الحماية في السيرفر فوراً.')
        .setColor('#2b2d31')
        .addFields(
            { name: '🔗 منع الروابط (Anti-Link)', value: settings.antiLink ? '✅ مفعل' : '❌ معطل', inline: true },
            { name: '💬 منع السبام (Anti-Spam)', value: settings.antiSpam ? '✅ مفعل' : '❌ معطل', inline: true },
            { name: '🤖 منع البوتات (Anti-Bot)', value: settings.antiBot ? '✅ مفعل' : '❌ معطل', inline: true },
            { name: '🚨 وضع الطوارئ (Anti-Raid)', value: settings.antiRaid ? '✅ مفعل' : '❌ معطل', inline: true }
        )
        .setFooter({ text: 'نظام الحماية المتكامل | متاح للإدارة فقط' })
        .setTimestamp();

    const row = new ActionRowBuilder().addComponents(
        new ButtonBuilder()
            .setCustomId('toggle_antilink')
            .setLabel('منع الروابط')
            .setStyle(settings.antiLink ? ButtonStyle.Success : ButtonStyle.Secondary),
        new ButtonBuilder()
            .setCustomId('toggle_antispam')
            .setLabel('منع السبام')
            .setStyle(settings.antiSpam ? ButtonStyle.Success : ButtonStyle.Secondary),
        new ButtonBuilder()
            .setCustomId('toggle_antibot')
            .setLabel('منع البوتات')
            .setStyle(settings.antiBot ? ButtonStyle.Success : ButtonStyle.Secondary),
        new ButtonBuilder()
            .setCustomId('toggle_antiraid')
            .setLabel('وضع الطوارئ')
            .setStyle(settings.antiRaid ? ButtonStyle.Danger : ButtonStyle.Secondary)
    );

    return { embeds: [embed], components: [row] };
}

client.once(Events.ClientReady, () => {
    console.log(`✅ تم تسجيل الدخول باسم ${client.user.tag}`);
});

client.on(Events.GuildCreate, async (guild) => {
    getSettings(guild.id);

    const targetChannel = guild.systemChannel || guild.channels.cache.find(
        channel => channel.isTextBased() && channel.permissionsFor(guild.members.me).has(PermissionsBitField.Flags.SendMessages)
    );

    if (targetChannel) {
        const dashboard = createDashboard(guild);
        await targetChannel.send({
            content: '🎉 **شكراً لإضافتي! إليك لوحة التحكم الخاصة بحماية السيرفر:**',
            ...dashboard
        });
    }
});

client.on(Events.MessageCreate, async (message) => {
    if (message.author.bot || !message.guild) return;

    if (message.content === '!panel') {
        if (!message.member.permissions.has(PermissionsBitField.Flags.Administrator)) {
            return message.reply('❌ هذا الأمر متاح للمسؤولين (Administrators) فقط.');
        }
        const dashboard = createDashboard(message.guild);
        return message.channel.send(dashboard);
    }

    const settings = getSettings(message.guild.id);
    if (message.member.permissions.has(PermissionsBitField.Flags.Administrator)) return;

    if (settings.antiLink) {
        const linkRegex = /(https?:\/\/[^\s]+|discord\.gg\/[^\s]+)/gi;
        if (linkRegex.test(message.content)) {
            await message.delete().catch(() => {});
            const warn = await message.channel.send(`⚠️ ${message.author}، يُمنع إرسال الروابط هنا!`);
            setTimeout(() => warn.delete().catch(() => {}), 4000);
            return;
        }
    }
});

const userSpamMap = new Map();
client.on(Events.MessageCreate, async (message) => {
    if (message.author.bot || !message.guild) return;
    if (message.member.permissions.has(PermissionsBitField.Flags.Administrator)) return;

    const settings = getSettings(message.guild.id);
    if (!settings.antiSpam) return;

    const now = Date.now();
    const userData = userSpamMap.get(message.author.id) || { count: 0, lastMessage: now };

    if (now - userData.lastMessage < 3000) {
        userData.count++;
        if (userData.count >= 5) {
            await message.member.timeout(60 * 1000, 'نظام الحماية: سبام متكرر').catch(() => {});
            message.channel.send(`🔇 تم إسكات ${message.author} لمدة دقيقة بسبب السبام.`);
            userSpamMap.delete(message.author.id);
            return;
        }
    } else {
        userData.count = 1;
    }
    userData.lastMessage = now;
    userSpamMap.set(message.author.id, userData);
});

client.on(Events.InteractionCreate, async (interaction) => {
    if (!interaction.isButton()) return;

    if (!interaction.member.permissions.has(PermissionsBitField.Flags.Administrator)) {
        return interaction.reply({
            content: '❌ عذراً، التحكم في هذه اللوحة مخصص للإدارة (Administrators) فقط.',
            ephemeral: true
        });
    }

    const settings = getSettings(interaction.guild.id);

    switch (interaction.customId) {
        case 'toggle_antilink':
            settings.antiLink = !settings.antiLink;
            break;
        case 'toggle_antispam':
            settings.antiSpam = !settings.antiSpam;
            break;
        case 'toggle_antibot':
            settings.antiBot = !settings.antiBot;
            break;
        case 'toggle_antiraid':
            settings.antiRaid = !settings.antiRaid;
            break;
        default:
            return;
    }

    const updatedDashboard = createDashboard(interaction.guild);
    await interaction.update(updatedDashboard);
});

client.on(Events.GuildMemberAdd, async (member) => {
    const settings = getSettings(member.guild.id);

    if (member.user.bot && settings.antiBot) {
        await member.kick('نظام الحماية: منع دخول البوتات غير المصرح بها').catch(() => {});
        return;
    }

    if (settings.antiRaid) {
        await member.kick('نظام الحماية: وضع الطوارئ مفعل (Anti-Raid)').catch(() => {});
    }
});

client.login(TOKEN);
