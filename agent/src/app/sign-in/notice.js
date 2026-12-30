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

window.shepherd.getNotice().then(({ version, sections }) => {
  document.getElementById('version').textContent = `Notice version: ${version}`;
  document.getElementById('draft').hidden = !version.endsWith('-draft');
  const notice = document.getElementById('notice');
  for (const section of sections) {
    const title = document.createElement('h4');
    title.textContent = section.title;
    notice.append(title);
    for (const line of section.lines) {
      const text = document.createElement('p');
      text.textContent = line;
      notice.append(text);
    }
  }
});
