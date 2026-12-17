"use strict";

const lang = document.documentElement.lang;
const en = lang === "en";
const say = (ru, eng) => en ? eng : ru;
const tasks = [
  [say("Что хотите изменить?", "What would you like to change?"),
   say(["Сократить ручную работу", "Связать несколько систем", "Запустить новый сервис", "Другое или пока не знаю"],
       ["Reduce manual work", "Connect existing systems", "Launch a new service", "Other or still exploring"])],
  [say("Кто будет пользоваться решением?", "Who will use it?"),
   say(["Одна команда", "Несколько отделов", "Клиенты или партнёры", "Пока не определились"],
       ["One team", "Several departments", "Clients or partners", "Still deciding"])],
  [say("С чего хотите начать?", "How would you like to start?"),
   say(["Обсудить идею", "Получить оценку сроков и стоимости", "Проверить идею на прототипе", "Доработать существующее решение"],
       ["Discuss an idea", "Estimate time and cost", "Test an idea with a prototype", "Improve existing software"])]
];

function count(event) {
  if (navigator.doNotTrack === "1" || navigator.globalPrivacyControl || location.hostname !== "gios0201-ops.github.io") return;
  fetch("https://portfolio-events.novelclout2.chatgpt.site/v1/" + lang + "/" + event, {
    method: "POST", credentials: "omit", keepalive: true, referrerPolicy: "no-referrer"
  }).catch(() => {});
}
if (!document.hidden) count("view");
else document.addEventListener("visibilitychange", () => { if (!document.hidden) count("view"); }, {once: true});
document.addEventListener("click", event => {
  const link = event.target.closest("a");
  if (!link) return;
  if (link.matches(".lang")) count("language");
  if (link.hostname === "github.com") count("github");
  if (link.hostname === "t.me") count("telegram");
});

const form = document.querySelector("#request");
const field = selector => form.querySelector(selector);
const choices = field(".answers");
const notes = field("#notes");
const message = field("#message");
const statusLine = field("#status");
const picked = [];
let step = 0;
let lastDraft = "";
let started = false;

function draft() {
  const labels = say(["Задача", "Пользователи", "Первый шаг"], ["Goal", "Users", "First step"]);
  return [say("Егор, здравствуйте!", "Hello Egor!"), ...picked.map((answer,i) => labels[i] + " — " + answer), notes.value.trim()].filter(Boolean).join("\n");
}

function render(focus = true) {
  const done = step === tasks.length;
  statusLine.textContent = "";
  field(".step").textContent = done ? say("Проверьте текст", "Review your draft") :
    say("Вопрос " + (step + 1) + " из 3", "Question " + (step + 1) + " of 3");
  form.querySelectorAll(".meter i").forEach((bar,i) => bar.classList.toggle("on", i <= step));
  field(".note").hidden = step !== 2;
  field(".draft").hidden = field(".copy").hidden = !done;
  field("fieldset").hidden = done;
  field(".back").hidden = step === 0;
  field(".primary").textContent = done ? say("Открыть Telegram", "Open Telegram") :
    step === 2 ? say("Составить заявку", "Create draft") : say("Далее", "Next");
  choices.replaceChildren();
  if (done) {
    const next = draft();
    if (lastDraft !== next) message.value = next;
    lastDraft = next;
    count("brief_ready");
    if (focus) message.focus();
    return;
  }
  field("legend").textContent = tasks[step][0];
  tasks[step][1].forEach(value => {
    const option = document.createElement("label");
    const radio = document.createElement("input");
    radio.type = "radio";
    radio.name = "option";
    radio.value = value;
    radio.required = true;
    radio.checked = value === picked[step];
    option.append(radio, value);
    choices.append(option);
  });
  if (focus) field("legend").focus();
}

form.addEventListener("change", event => {
  if (event.target.name !== "option") return;
  picked[step] = event.target.value;
  if (!started) { started = true; count("brief_start"); }
});
field(".back").onclick = () => { if (step > 0) { step--; render(); } };
field(".copy").onclick = async () => {
  try {
    await navigator.clipboard.writeText(message.value);
    statusLine.textContent = say("Текст скопирован", "Message copied");
  } catch {
    message.select();
    statusLine.textContent = say("Скопируйте выделенный текст", "Copy the selected text");
  }
};
form.onsubmit = event => {
  event.preventDefault();
  if (step < tasks.length) {
    picked[step] = field("input:checked").value;
    step++;
    render();
    return;
  }
  const text = message.value.trim();
  if (!text) {
    message.focus();
    statusLine.textContent = say("Введите сообщение", "Enter a message");
    return;
  }
  count("brief_telegram");
  location.assign("https://t.me/KEgor_IT?text=" + encodeURIComponent(text.toWellFormed ? text.toWellFormed() : text));
};
render(false);
form.hidden = false;
