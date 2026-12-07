require("dotenv").config();
const express = require("express");
const path = require("path");
const {
  Client,
  GatewayIntentBits,
  PermissionFlagsBits,
  ChannelType
} = require("discord.js");

const app = express();
app.use(express.json({ limit: "32kb" }));
app.use(express.static(path.join(__dirname, "public")));

const token = process.env.DISCORD_BOT_TOKEN;
const adminKey = process.env.ADMIN_KEY;
if (!token || !adminKey) {
  console.error("Set DISCORD_BOT_TOKEN and ADMIN_KEY in your environment.");
  process.exit(1);
}

const client = new Client({ intents: [GatewayIntentBits.Guilds] });

function requireAdmin(req, res, next) {
  const supplied = req.get("x-admin-key");
  if (!supplied || supplied !== adminKey) {
    return res.status(401).json({ error: "مفتاح لوحة التحكم غير صحيح." });
  }
  next();
}

async function getManageableGuild(guildId) {
  const guild = await client.guilds.fetch(guildId);
  const me = await guild.members.fetchMe();
  if (!me.permissions.has(PermissionFlagsBits.ManageRoles) ||
      !me.permissions.has(PermissionFlagsBits.ManageChannels)) {
    const err = new Error("البوت يحتاج صلاحية Manage Roles و Manage Channels.");
    err.status = 403;
    throw err;
  }
  return guild;
}

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, botReady: client.isReady() });
});

app.get("/api/guild/:guildId", requireAdmin, async (req, res) => {
  try {
    const guild = await getManageableGuild(req.params.guildId);
    const [roles, channels] = await Promise.all([
      guild.roles.fetch(),
      guild.channels.fetch()
    ]);

    res.json({
      guild: { id: guild.id, name: guild.name },
      roles: [...roles.values()]
        .filter(r => r.id !== guild.id && !r.managed)
        .map(r => ({ id: r.id, name: r.name, position: r.position, editable: r.editable }))
        .sort((a, b) => b.position - a.position),
      channels: [...channels.values()]
        .filter(c => c && [
          ChannelType.GuildText,
          ChannelType.GuildAnnouncement,
          ChannelType.GuildVoice,
          ChannelType.GuildCategory,
          ChannelType.GuildForum
        ].includes(c.type))
        .map(c => ({ id: c.id, name: c.name, type: c.type, editable: Boolean(c.manageable) }))
    });
  } catch (e) {
    res.status(e.status || 400).json({ error: e.message || "تعذر تحميل السيرفر." });
  }
});

app.patch("/api/guild/:guildId/role/:roleId", requireAdmin, async (req, res) => {
  try {
    const name = String(req.body.name || "").trim();
    if (!name || name.length > 100) return res.status(400).json({ error: "اسم الرتبة يجب أن يكون بين 1 و100 حرف." });
    const guild = await getManageableGuild(req.params.guildId);
    const role = await guild.roles.fetch(req.params.roleId);
    if (!role || role.managed || !role.editable) {
      return res.status(403).json({ error: "البوت لا يستطيع تعديل هذه الرتبة. تحقق من ترتيب الرتب." });
    }
    await role.setName(name, "ABO 7RB panel");
    res.json({ ok: true, id: role.id, name: role.name });
  } catch (e) {
    res.status(e.status || 400).json({ error: e.message || "فشل تعديل الرتبة." });
  }
});

app.patch("/api/guild/:guildId/channel/:channelId", requireAdmin, async (req, res) => {
  try {
    const name = String(req.body.name || "").trim();
    if (!name || name.length > 100) return res.status(400).json({ error: "اسم القناة يجب أن يكون بين 1 و100 حرف." });
    const guild = await getManageableGuild(req.params.guildId);
    const channel = await guild.channels.fetch(req.params.channelId);
    if (!channel || !channel.manageable) {
      return res.status(403).json({ error: "البوت لا يستطيع تعديل هذه القناة." });
    }
    await channel.setName(name, "ABO 7RB panel");
    res.json({ ok: true, id: channel.id, name: channel.name });
  } catch (e) {
    res.status(e.status || 400).json({ error: e.message || "فشل تعديل القناة." });
  }
});

app.get("*", (_req, res) => res.sendFile(path.join(__dirname, "public", "index.html")));

const port = process.env.PORT || 3000;
client.once("ready", () => {
  console.log(`ABO 7RB CLONER connected as ${client.user.tag}`);
  app.listen(port, () => console.log(`Panel running on port ${port}`));
});
client.login(token).catch(err => {
  console.error("Discord login failed. Check DISCORD_BOT_TOKEN.", err.message);
  process.exit(1);
});