const $ = id => document.getElementById(id);
let data = null;
let activeTab = "roles";

function credentials() {
  return {
    guildId: $("guildId").value.trim(),
    key: $("adminKey").value
  };
}
function headers() {
  return { "Content-Type": "application/json", "x-admin-key": credentials().key };
}
function message(text, error = false) {
  $("message").textContent = text;
  $("message").style.color = error ? "#ff7888" : "#a99b9e";
}
async function request(url, options = {}) {
  const response = await fetch(url, options);
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(body.error || "حدث خطأ غير متوقع.");
  return body;
}
async function loadGuild() {
  const { guildId } = credentials();
  if (!/^\d{17,20}$/.test(guildId)) return message("أدخل Server ID صحيحاً.", true);
  if (!credentials().key) return message("أدخل مفتاح لوحة التحكم.", true);
  $("loadBtn").disabled = true;
  message("جارٍ تحميل بيانات السيرفر...");
  try {
    data = await request(`/api/guild/${guildId}`, { headers: headers() });
    $("guildName").textContent = data.guild.name;
    $("roleCount").textContent = data.roles.length;
    $("channelCount").textContent = data.channels.length;
    $("workspace").classList.remove("hidden");
    render();
    message("تم تحميل البيانات بنجاح.");
  } catch (e) { message(e.message, true); }
  finally { $("loadBtn").disabled = false; }
}
function render() {
  const list = activeTab === "roles" ? data.roles : data.channels;
  $("items").innerHTML = "";
  if (!list.length) {
    $("items").textContent = "لا توجد عناصر قابلة للعرض.";
    return;
  }
  for (const item of list) {
    const row = document.createElement("div");
    row.className = "item";
    const name = document.createElement("div");
    name.className = "item-name";
    name.textContent = item.name;
    const meta = document.createElement("small");
    meta.textContent = item.editable ? `ID: ${item.id}` : `ID: ${item.id} • غير قابل للتعديل`;
    name.append(meta);
    const actions = document.createElement("div");
    actions.className = "item-actions";
    const input = document.createElement("input");
    input.value = item.name;
    input.maxLength = 100;
    input.setAttribute("aria-label", `الاسم الجديد لـ ${item.name}`);
    const button = document.createElement("button");
    button.textContent = "حفظ الاسم";
    button.disabled = !item.editable;
    button.addEventListener("click", () => rename(item, input.value, button));
    actions.append(input, button);
    row.append(name, actions);
    $("items").append(row);
  }
}
async function rename(item, newName, button) {
  const clean = newName.trim();
  if (!clean || clean.length > 100) return message("الاسم يجب أن يكون بين 1 و100 حرف.", true);
  const kind = activeTab === "roles" ? "role" : "channel";
  const { guildId } = credentials();
  button.disabled = true;
  try {
    await request(`/api/guild/${guildId}/${kind}/${item.id}`, {
      method: "PATCH", headers: headers(), body: JSON.stringify({ name: clean })
    });
    item.name = clean;
    message(`تم تحديث الاسم إلى: ${clean}`);
    render();
  } catch (e) { message(e.message, true); button.disabled = false; }
}
$("loadBtn").addEventListener("click", loadGuild);
$("refreshBtn").addEventListener("click", loadGuild);
document.querySelectorAll(".tab").forEach(tab => tab.addEventListener("click", () => {
  activeTab = tab.dataset.tab;
  document.querySelectorAll(".tab").forEach(t => t.classList.toggle("active", t === tab));
  render();
}));