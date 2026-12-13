require("dotenv").config();
const express = require("express");
const cors = require("cors");
const { Client, GatewayIntentBits } = require("discord.js");

const required = ["DISCORD_BOT_TOKEN", "GUILD_ID", "DASHBOARD_KEY"];
for (const key of required) {
  if (!process.env[key]) {
    console.error(`Missing environment variable: ${key}`);
    process.exit(1);
  }
}

const app = express();
app.use(express.json());
app.use(cors({
  origin: process.env.ALLOWED_ORIGIN || false,
  methods: ["GET"],
  allowedHeaders: ["x-dashboard-key", "content-type"]
}));

const client = new Client({ intents: [GatewayIntentBits.Guilds] });
let ready = false;

client.once("ready", () => {
  ready = true;
  console.log(`Discord bot connected as ${client.user.tag}`);
});

function requireKey(req, res, next) {
  if (req.header("x-dashboard-key") !== process.env.DASHBOARD_KEY) {
    return res.status(401).json({ error: "Unauthorized" });
  }
  next();
}

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, discordConnected: ready });
});

app.get("/api/guild", requireKey, async (_req, res) => {
  if (!ready) return res.status(503).json({ error: "Discord bot is not ready yet" });
  try {
    const guild = await client.guilds.fetch(process.env.GUILD_ID);
    const [channels, roles] = await Promise.all([
      guild.channels.fetch(),
      guild.roles.fetch()
    ]);
    res.json({
      id: guild.id,
      name: guild.name,
      memberCount: guild.memberCount,
      channelCount: channels.filter(Boolean).size,
      roleCount: roles.filter(Boolean).size,
      channels: channels.filter(Boolean).map(c => ({
        id: c.id, name: c.name, type: c.type
      })).slice(0, 100),
      roles: roles.filter(Boolean).map(r => ({
        id: r.id, name: r.name, position: r.position
      })).sort((a, b) => b.position - a.position).slice(0, 100)
    });
  } catch (err) {
    console.error("Guild fetch failed:", err.message);
    res.status(502).json({ error: "Could not read this server. Check the bot invite and GUILD_ID." });
  }
});

const port = Number(process.env.PORT || 3000);
app.listen(port, () => console.log(`ABO 7RB backend listening on ${port}`));

client.login(process.env.DISCORD_BOT_TOKEN).catch(err => {
  console.error("Discord login failed. Check DISCORD_BOT_TOKEN.");
  console.error(err.message);
  process.exit(1);
});
