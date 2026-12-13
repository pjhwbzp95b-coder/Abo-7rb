# ABO 7RB — Discord Backend

This backend connects a Discord bot and exposes **read-only** server information for your dashboard.

## Important: GitHub cannot run this backend
GitHub Pages only hosts static files. Keep your frontend on GitHub Pages, but deploy this Node.js backend to a Node hosting service (for example Render).

## 1) Create a Discord bot
1. Open the Discord Developer Portal and create an application.
2. Add a Bot and copy its token.
3. Invite it to your server with the `bot` scope and the `View Channels` permission.
4. Do not enable Administrator. Do not share the token with anyone.

## 2) Deploy the backend
1. Upload these files to a GitHub repository.
2. Create a new Node.js web service from that repository on your backend host.
3. Build command: `npm install`
4. Start command: `npm start`
5. Add environment variables in the host dashboard:
   - `DISCORD_BOT_TOKEN`
   - `GUILD_ID`
   - `DASHBOARD_KEY` (a long random secret)
   - `ALLOWED_ORIGIN` (your exact GitHub Pages origin, e.g. `https://username.github.io`)
6. Deploy and copy the backend URL.

## 3) Connect the frontend
Send requests to:
- `GET https://YOUR-BACKEND-URL/api/health`
- `GET https://YOUR-BACKEND-URL/api/guild`

For `/api/guild`, include this header:
`x-dashboard-key: YOUR_DASHBOARD_KEY`

**Security note:** Do not put the bot token or dashboard key in public HTML/JavaScript. A public GitHub Pages site cannot safely keep secrets. To connect a public frontend securely, add a server-side user login/session layer before exposing private dashboard data.

## Included capabilities
- Bot connection status
- Server name and ID
- Member count
- Channel and role counts
- Read-only channel and role lists

This starter intentionally does not include mass bans, mass kicks, channel/role deletion, webhook spam, mass DMs, or flooding.
