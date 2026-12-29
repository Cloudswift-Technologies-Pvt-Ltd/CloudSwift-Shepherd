const read = document.getElementById('read');
const agree = document.getElementById('agree');
const decline = document.getElementById('decline');
const message = document.getElementById('message');

read.addEventListener('change', () => {
  agree.disabled = !read.checked;
});

agree.addEventListener('click', async () => {
  agree.disabled = true;
  message.textContent = await window.shepherd.acceptNotice();
  agree.disabled = !read.checked;
});

decline.addEventListener('click', async () => {
  message.textContent = await window.shepherd.declineNotice();
});