const out = document.getElementById('out');
const message = document.getElementById('message');

out.addEventListener('click', async () => {
  out.disabled = true;
  message.textContent = await window.shepherd.signOut();
});