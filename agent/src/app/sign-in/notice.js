const read = document.getElementById('read');
const agree = document.getElementById('agree');
const decline = document.getElementById('decline');
const message = document.getElementById('message');

let blocked = false;
let busy = false;

// While a request is running, nothing else can be clicked.
function refresh() {
  read.disabled = busy || blocked;
  agree.disabled = busy || blocked || !read.checked;
  decline.disabled = busy;
}

async function send(request) {
  busy = true;
  refresh();
  message.textContent = await request();
  busy = false;
  refresh();
}

read.addEventListener('change', refresh);
agree.addEventListener('click', () => send(() => window.shepherd.acceptNotice()));
decline.addEventListener('click', () => send(() => window.shepherd.declineNotice()));

window.shepherd.getNotice().then(({ version, sections, blocked: reason }) => {
  blocked = reason !== '';
  if (blocked) message.textContent = reason;
  refresh();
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
