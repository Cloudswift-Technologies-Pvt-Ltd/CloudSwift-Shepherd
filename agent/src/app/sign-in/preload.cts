// The only thing the sign-in page may ask the app to do.
const { contextBridge, ipcRenderer } = require('electron') as typeof import('electron');

contextBridge.exposeInMainWorld('shepherd', {
  signIn: (email: string, password: string) => ipcRenderer.invoke('sign-in', email, password),
});