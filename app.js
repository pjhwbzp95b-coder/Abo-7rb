const API_URL = "https://abo-7rb-ai-2026.onrender.com/api/chat";

const form = document.getElementById("form");
const input = document.getElementById("message");
const chat = document.getElementById("chat");
const send = document.getElementById("send");
const welcome = document.getElementById("welcome");

function startChat() {
  welcome.classList.add("hidden");
  chat.classList.remove("hidden");
}

function addBubble(text, kind) {
  const el = document.createElement("div");
  el.className = `bubble ${kind}`;
  el.textContent = text;
  chat.appendChild(el);
  chat.scrollTop = chat.scrollHeight;
  return el;
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();

  const message = input.value.trim();
  if (!message || send.disabled) return;

  startChat();
  addBubble(message, "user");

  input.value = "";
  send.disabled = true;

  const pending = addBubble("يفكر...", "bot");

  try {
    const response = await fetch(API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ message })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "حدث خطأ في الخادم");
    }

    pending.textContent = data.reply || "ما قدرت أطلع رد.";
  } catch (error) {
    pending.textContent = "تعذر الاتصال: " + error.message;
  } finally {
    send.disabled = false;
    input.focus();
  }
});

document.querySelectorAll("[data-prompt]").forEach(button => {
  button.addEventListener("click", () => {
    startChat();
    input.value = button.dataset.prompt;
    input.focus();
  });
});

document.getElementById("newChat").addEventListener("click", () => {
  chat.innerHTML = "";
  chat.classList.add("hidden");
  welcome.classList.remove("hidden");
  input.value = "";
});
