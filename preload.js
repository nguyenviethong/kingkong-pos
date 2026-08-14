// preload.js
const { contextBridge, ipcRenderer } = require('electron');

// Expose các API an toàn cho AngularJS sử dụng
contextBridge.exposeInMainWorld('electronAPI', {
  sendToCustomer: (data) => ipcRenderer.send('update-customer-display', data),
  openVNPay: (url) => ipcRenderer.send('open-vnpay', url),
  onCustomerUpdate: (callback) => ipcRenderer.on('update-customer-display', (event, data) => callback(data)),
});
