import os
import asyncio
import discord
from discord.ext import commands
from discord import app_commands


def env_int(name: str, default: int = 0) -> int:
    val = os.getenv(name, "").strip()
    return int(val) if val.isdigit() else default


TOKEN = MTU3OTM3NzE5OTkzMTMyNjU1OA.GV40MN.-cd1bNKgazw39oR3_iLBKJXtHKeC-CQa-94moA os.getenv("DISCORD_TOKEN", "").strip()
WELCOME_CHANNEL_ID = MTU3OTM3NzE5OTkzMTMyNjU1OA.GV40MN.-cd1bNKgazw39oR3_iLBKJXtHKeC-CQa-94moA env_int("WELCOME_CHANNEL_ID")
SUGGESTIONS_CHANNEL_ID = MTU3OTM3NzE5OTkzMTMyNjU1OA.GV40MN.-cd1bNKgazw39oR3_iLBKJXtHKeC-CQa-94moA env_int("SUGGESTIONS_CHANNEL_ID")
TICKETS_CATEGORY_ID = MTU3OTM3NzE5OTkzMTMyNjU1OA.GV40MN.-cd1bNKgazw39oR3_iLBKJXtHKeC-CQa-94moA env_int("TICKETS_CATEGORY_ID")
STAFF_ROLE_ID = MTU3OTM3NzE5OTkzMTMyNjU1OA.GV40MN.-cd1bNKgazw39oR3_iLBKJXtHKeC-CQa-94moA env_int("STAFF_ROLE_ID")

intents = discord.Intents.default()
intents.members = True
intents.message_content = True


class CloseTicketView(discord.ui.View):
    def __init__(self):
        super().__init__(timeout=None)

    @discord.ui.button(
        label="إغلاق التذكرة",
        style=discord.ButtonStyle.danger,
        emoji="🔒",
        custom_id="abo7rb_close_ticket_btn",
    )
    async def close_ticket(self, interaction: discord.Interaction, button: discord.ui.Button):
        await interaction.response.send_message("سيتم إغلاق وحذف التذكرة خلال 3 ثوانٍ...")
        await asyncio.sleep(3)
        await interaction.channel.delete(reason=f"تم الإغلاق بواسطة {interaction.user}")


class OpenTicketView(discord.ui.View):
    def __init__(self):
        super().__init__(timeout=None)

    @discord.ui.button(
        label="فتح تذكرة",
        style=discord.ButtonStyle.primary,
        emoji="🎫",
        custom_id="abo7rb_open_ticket_btn",
    )
    async def open_ticket(self, interaction: discord.Interaction, button: discord.ui.Button):
        guild = interaction.guild
        existing = discord.utils.get(guild.text_channels, name=f"ticket-{interaction.user.id}")
        if existing:
            return await interaction.response.send_message(
                f"لديك تذكرة مفتوحة بالفعل: {existing.mention}", ephemeral=True
            )

        category = guild.get_channel(TICKETS_CATEGORY_ID) if TICKETS_CATEGORY_ID else None
        staff_role = guild.get_role(STAFF_ROLE_ID) if STAFF_ROLE_ID else None

        overwrites = {
            guild.default_role: discord.PermissionOverwrite(view_channel=False),
            interaction.user: discord.PermissionOverwrite(
                view_channel=True, send_messages=True, read_message_history=True
            ),
            guild.me: discord.PermissionOverwrite(
                view_channel=True, send_messages=True, manage_channels=True
            ),
        }
        if staff_role:
            overwrites[staff_role] = discord.PermissionOverwrite(
                view_channel=True, send_messages=True, read_message_history=True
            )

        channel = await guild.create_text_channel(
            name=f"ticket-{interaction.user.id}",
            category=category,
            overwrites=overwrites,
        )

        embed = discord.Embed(
            title="🎫 تذكرة دعم جديدة",
            description=f"مرحباً {interaction.user.mention}، اكتب استفسارك هنا وسيرد عليك فريق الإدارة قريباً.",
            color=0x5865F2,
        )
        mention_line = f"{interaction.user.mention}" + (f" | {staff_role.mention}" if staff_role else "")
        await channel.send(content=mention_line, embed=embed, view=CloseTicketView())
        await interaction.response.send_message(
            f"تم فتح تذكرتك بنجاح: {channel.mention}", ephemeral=True
        )


class Abo7rbBot(commands.Bot):
    def __init__(self):
        super().__init__(command_prefix="!", intents=intents)

    async def setup_hook(self):
        self.add_view(OpenTicketView())
        self.add_view(CloseTicketView())
        await self.tree.sync()


bot = Abo7rbBot()


@bot.event
async def on_ready():
    print(f"تم تشغيل البوت بنجاح: {bot.user} (ID: {bot.user.id})")


@bot.event
async def on_member_join(member: discord.Member):
    if not WELCOME_CHANNEL_ID:
        return
    channel = member.guild.get_channel(WELCOME_CHANNEL_ID)
    if channel:
        embed = discord.Embed(
            title=f"أهلاً بك في {member.guild.name}!",
            description=(
                f"حياك الله {member.mention}، نتمنى لك وقتاً ممتعاً معنا.\n"
                f"أنت العضو رقم **{member.guild.member_count}**."
            ),
            color=0x22C55E,
        )
        embed.set_thumbnail(url=member.display_avatar.url)
        await channel.send(embed=embed)


@bot.event
async def on_message(message: discord.Message):
    if message.author.bot or not message.guild:
        return

    if SUGGESTIONS_CHANNEL_ID and message.channel.id == SUGGESTIONS_CHANNEL_ID:
        content = message.content.strip()
        if not content:
            return
        await message.delete()

        embed = discord.Embed(
            title="💡 اقتراح جديد",
            description=content,
            color=0x6366F1,
        )
        embed.set_author(name=message.author.display_name, icon_url=message.author.display_avatar.url)
        embed.set_footer(text=f"ID: {message.author.id}")

        msg = await message.channel.send(embed=embed)
        await msg.add_reaction("👍")
        await msg.add_reaction("👎")
        return

    await bot.process_commands(message)


@bot.tree.command(name="setup_tickets", description="إرسال رسالة فتح التذاكر في هذه القناة")
@app_commands.checks.has_permissions(administrator=True)
async def setup_tickets(interaction: discord.Interaction):
    embed = discord.Embed(
        title="🎫 الدعم الفني والتذاكر",
        description="اضغط على الزر بالأسفل لفتح تذكرة خاصة والتواصل مع الإدارة.",
        color=0x111827,
    )
    await interaction.channel.send(embed=embed, view=OpenTicketView())
    await interaction.response.send_message("تم إرسال لوحة التذاكر بنجاح.", ephemeral=True)


if __name__ == "__main__":
    if not TOKEN:
        raise RuntimeError("عيّن المتغير البيئي DISCORD_TOKEN قبل تشغيل bot.py")
    bot.run(TOKEN)
