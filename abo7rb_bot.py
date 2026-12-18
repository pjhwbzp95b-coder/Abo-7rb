import os
import discord
from discord.ext import commands

TOKEN = os.getenv("DISCORD_BOT_TOKEN")
WELCOME_CHANNEL_ID = int(os.getenv("WELCOME_CHANNEL_ID", "0"))
SUGGESTIONS_CHANNEL_ID = int(os.getenv("SUGGESTIONS_CHANNEL_ID", "0"))

intents = discord.Intents.default()
intents.members = True
intents.message_content = True
bot = commands.Bot(command_prefix="!", intents=intents)

@bot.event
async def on_ready():
    print(f"ABO 7RB Bot is online: {bot.user}")

@bot.event
async def on_member_join(member):
    channel = member.guild.get_channel(WELCOME_CHANNEL_ID) if WELCOME_CHANNEL_ID else None
    if channel:
        await channel.send(f"ياهلا {member.mention} نورت السيرفر! 👑")

@bot.command(name="اقتراح")
async def suggest(ctx, *, text: str = None):
    if not text:
        return await ctx.reply("اكتب: `!اقتراح فكرتك`")
    channel = ctx.guild.get_channel(SUGGESTIONS_CHANNEL_ID) if SUGGESTIONS_CHANNEL_ID else None
    if channel is None:
        return await ctx.reply("قناة الاقتراحات غير محددة في إعدادات الاستضافة.")
    embed = discord.Embed(title="💡 اقتراح جديد", description=text, color=0x777777)
    embed.set_footer(text=f"بواسطة {ctx.author}")
    msg = await channel.send(embed=embed)
    await msg.add_reaction("👍")
    await msg.add_reaction("👎")
    await ctx.reply("تم إرسال اقتراحك!")

@bot.command(name="تذكرة")
async def ticket(ctx):
    guild = ctx.guild
    name = f"ticket-{ctx.author.id}"
    if discord.utils.get(guild.text_channels, name=name):
        return await ctx.reply("لديك تذكرة مفتوحة بالفعل.")
    overwrites = {
        guild.default_role: discord.PermissionOverwrite(view_channel=False),
        ctx.author: discord.PermissionOverwrite(view_channel=True, send_messages=True, read_message_history=True),
        guild.me: discord.PermissionOverwrite(view_channel=True, send_messages=True, manage_channels=True)
    }
    channel = await guild.create_text_channel(name, overwrites=overwrites)
    await channel.send(f"أهلاً {ctx.author.mention}! اكتب مشكلتك هنا. للإغلاق اكتب `!اغلاق`.")
    await ctx.reply(f"تم فتح التذكرة: {channel.mention}")

@bot.command(name="اغلاق")
@commands.guild_only()
async def close_ticket(ctx):
    if not ctx.channel.name.startswith("ticket-"):
        return await ctx.reply("استخدم الأمر داخل روم التذكرة.")
    await ctx.reply("سيتم إغلاق التذكرة.")
    await ctx.channel.delete(reason=f"Closed by {ctx.author}")

@bot.command(name="السيرفر")
async def server_info(ctx):
    g = ctx.guild
    embed = discord.Embed(title=f"معلومات {g.name}", color=0x777777)
    embed.add_field(name="الأعضاء", value=g.member_count or "غير معروف")
    embed.add_field(name="صاحب السيرفر", value=str(g.owner))
    await ctx.reply(embed=embed)

if not TOKEN:
    raise RuntimeError("Set DISCORD_BOT_TOKEN in your hosting environment.")
bot.run(TOKEN)
