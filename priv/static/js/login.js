import { $, login } from "/js/site.js";

const form = $("#login-form");
const msg = $("#login-msg");

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const button = form.querySelector("button");
  button.disabled = true;
  const ok = await login(form.password.value).catch(() => false);
  msg.hidden = false;
  msg.className = `msg ${ok ? "ok" : "err"}`;
  msg.textContent = ok ? "Accesso effettuato." : "Password non valida.";
  if (ok) setTimeout(() => { location.href = "/index.html"; }, 1000);
  else button.disabled = false;
});
