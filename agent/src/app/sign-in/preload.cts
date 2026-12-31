// The only things the sign-in pages may ask the app to do.
const { contextBridge, ipcRenderer } = require('electron') as typeof import('electron');

contextBridge.exposeInMainWorld('shepherd', {
  signIn: (email: string, password: string) => ipcRenderer.invoke('sign-in', email, password),
  changePassword: (current: string, next: string) => ipcRenderer.invoke('change-password', current, next),
  acceptNotice: () => ipcRenderer.invoke('accept-notice'),
  declineNotice: () => ipcRenderer.invoke('decline-notice'),
  signOut: () => ipcRenderer.invoke('sign-out'),
  getNotice: () => ipcRenderer.invoke('get-notice'),
});
