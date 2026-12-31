const form = document.getElementById('form');
const email = document.getElementById('email');
const password = document.getElementById('password');
const button = document.getElementById('submit');
const message = document.getElementById('message');

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  button.disabled = true;
  message.textContent = 'Signing in...';
  const result = await window.shepherd.signIn(email.value, password.value);
  password.value = '';
  button.disabled = false;
  message.textContent = result;
});

// Shows why the person was sent back here.
message.textContent = new URLSearchParams(location.search).get('message') ?? '';
