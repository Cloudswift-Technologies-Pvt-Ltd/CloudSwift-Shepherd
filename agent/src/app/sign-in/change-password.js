const form = document.getElementById('form');
const current = document.getElementById('current');
const next = document.getElementById('next');
const again = document.getElementById('again');
const button = document.getElementById('submit');
const message = document.getElementById('message');

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (next.value !== again.value) {
    message.textContent = 'The new passwords do not match.';
    return;
  }
  button.disabled = true;
  message.textContent = 'Changing password...';
  message.textContent = await window.shepherd.changePassword(current.value, next.value);
  button.disabled = false;
});