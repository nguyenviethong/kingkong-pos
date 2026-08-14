const { app, BrowserWindow,screen, ipcMain, dialog, Notification,Tray,Menu } = require('electron');
//app.commandLine.appendSwitch('ignore-certificate-errors', 'true');

//Đặt App User Model ID trước khi tạo cửa sổ hay hiển thị thông báo
app.setAppUserModelId('com.kiotlix.banhang') // <-- thay bằng ID riêng của bạn

const path = require('path');
const fs = require('fs');
const https = require('https');
const WebSocket = require('ws'); // Cần cài: npm install ws
const { autoUpdater } = require('electron-updater');
process.env['ELECTRON_DISABLE_SECURITY_WARNINGS'] = 'true';

const UPDATE_CHECK_INTERVAL = 4 * 60 * 60 * 1000;

let welcomeWindow;
let mainWindow;
let customerWindow;
let wss
let payWindow = null; // 🟢 Khai báo biến toàn cục
let tray;

// Load SSL
//const server = https.createServer({
//  key: fs.readFileSync('./ssl/key.pem'),
//  cert: fs.readFileSync('./ssl/cert.pem')
//});
function showNotification (title, body) {
  new Notification({   
	  title: title,
	  body: body
  }).show()
}

function setupAutoUpdater() {
  if (!app.isPackaged) {
	console.log('Auto update is disabled in development mode.');
	return;
  }

  autoUpdater.autoDownload = true;
  autoUpdater.autoInstallOnAppQuit = true;

  autoUpdater.on('checking-for-update', () => {
	console.log('Checking for application updates...');
  });

  autoUpdater.on('update-available', (info) => {
	showNotification(
	  'Có phiên bản mới',
	  `KingKong POS ${info.version} đang được tải về.`
	);
  });

  autoUpdater.on('update-not-available', () => {
	console.log('The application is up to date.');
  });

  autoUpdater.on('update-downloaded', (info) => {
	dialog.showMessageBox({
	  type: 'info',
	  title: 'Cập nhật đã sẵn sàng',
	  message: `Phiên bản ${info.version} đã tải xong.`,
	  detail: 'Khởi động lại ứng dụng để hoàn tất cập nhật.',
	  buttons: ['Khởi động lại', 'Để sau'],
	  defaultId: 0,
	  cancelId: 1,
	  noLink: true
	}).then(({ response }) => {
	  if (response === 0) {
		autoUpdater.quitAndInstall(false, true);
	  }
	});
  });

  autoUpdater.on('error', (error) => {
	console.error('Auto update error:', error);
  });

  const checkForUpdates = () => {
	autoUpdater.checkForUpdatesAndNotify().catch((error) => {
	  console.error('Unable to check for updates:', error);
	});
  };

  setTimeout(checkForUpdates, 5000);
  const updateTimer = setInterval(checkForUpdates, UPDATE_CHECK_INTERVAL);
  updateTimer.unref();
}
// Khởi động HTTPS/WSS server
function createWebSocketServer() {
  const PORT = 8081;

  try {
    wss = new WebSocket.Server({ port: PORT });
	//wss = new WebSocket.Server({ server });
    console.log(`WebSocket server dang chay tai ws://localhost:${PORT}`);

    wss.on('connection', (ws) => {
      console.log('Client moi da ket noi');
      ws.on('message', (message) => {
        console.log('Nhan:');
        // Phát lại cho các client khác (ví dụ: POS gửi -> display nhận)
        wss.clients.forEach(client => {
          if (client.readyState === WebSocket.OPEN && client !== ws) {
            client.send(message.toString());
          }
        });
      });
    });
  } catch (err) {
    console.error('❌ Lỗi khi khởi động WebSocket:', err);
  }
}

function createWindows() {
  // 1 Tạo WebSocket Server
  createWebSocketServer();
  // 2 Mở màn hình chào mừng
  welcomeWindow = new BrowserWindow({
    width: 600,
    height: 400,
    resizable: false,
    frame: false,
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false,
    },
  });
  welcomeWindow.loadFile(path.join(__dirname, 'welcome.html'));
  // Ví dụ test notification
  showNotification('Xin chào!', 'Ứng dụng Bán hàng của bạn đã khởi động!')
  
  const displays = screen.getAllDisplays();
  const externalDisplay = displays.find(d => d.bounds.x !== 0 || d.bounds.y !== 0);
  
  // 3 Lắng nghe sự kiện từ trang chào mừng (khi đã kết nối WebSocket thành công)
  ipcMain.on('connection-success', () => {
	console.log('Ket noi WebSocket thanh cong, mo customer display...');
	// === Cửa sổ POS chính ===
	//mainWindow = new BrowserWindow({width: 1024,height: 768,webPreferences: {nodeIntegration: true,contextIsolation: false});

	// 👉 Chỉ chọn 1 trong 2 cách load
	//mainWindow.loadURL('http://localhost:8280/kiot/');
	//mainWindow.loadFile(path.join(__dirname, 'customer_display.html'));
	  

	// === Cửa sổ khách hàng (màn hình phụ) ===
	if (externalDisplay) {
	  customerWindow = new BrowserWindow({
		x: externalDisplay.bounds.x, // đặt ngay góc trên bên trái màn hình phụ
		y: externalDisplay.bounds.y,
		width: externalDisplay.bounds.width, // full chiều rộng
		height: externalDisplay.bounds.height, // full chiều cao
		frame: false, // không có viền cửa sổ
		fullscreen: true, // hoặc thêm dòng này nếu muốn ẩn taskbar
		webPreferences: {
		  contextIsolation: false,    // BẮT BUỘC phải có dòng này
		  nodeIntegration: true,
		  enableRemoteModule: false,
		},
	  });
	  customerWindow.loadFile(path.join(__dirname, 'customer_display.html'));

	  // Dong man hinh chao sau khi man hinh khach hang da tai xong.
	  customerWindow.webContents.once('did-finish-load', () => {
		if (welcomeWindow && !welcomeWindow.isDestroyed()) {
		  welcomeWindow.close();
		  welcomeWindow = null;
		}
	  });
	}else{
		// Thông báo khi không có màn hình phụ
		console.log('Khong tim thay man hinh external.');
		// Nếu muốn hiện popup cảnh báo cho người dùng:
		dialog.showMessageBox({
		  type: 'warning',
		  title: 'Không phát hiện màn hình phụ',
		  message: 'Không tìm thấy màn hình external. Hãy kiểm tra lại kết nối. Cửa sổ hiển thị khách hàng sẽ không được mở.',
		  buttons: ['OK'],
		  defaultId: 0,
		}).then(result => {
		  if (result.response === 0) {
			// Nếu có cửa sổ welcomeWindow thì đóng
			if (typeof welcomeWindow !== 'undefined' && welcomeWindow && !welcomeWindow.isDestroyed()) {
			  welcomeWindow.close();
			  app.quit();
			  console.log('welcomeWindow da dong');
			} else {
			  console.log('Khong co welcomeWindow nao de dong');
			}
		  }
		});	
		
	}
	
  });

  // === IPC (truyền dữ liệu giữa 2 màn hình) ===
  ipcMain.on('update-customer-display', (event, data) => {
    if (customerWindow) {
      customerWindow.webContents.send('update-customer-display', data);
    }
  });
  
  ipcMain.on('close-welcome', () => {
	  if (welcomeWindow) {
		//welcomeWindow.close();
		if (!app.isQuiting) {
			welcomeWindow.hide()
		}else{
			welcomeWindow.close();
		}
	  }
	  //app.quit();
	  
	    // Ẩn chứ không thoát khi đóng
	  //welcomeWindow.on('close', (event) => {
		//if (!app.isQuiting) {
		  //event.preventDefault()
		  //welcomeWindow.hide()
		//}
		//return false
	  //})
	  
  });
	
  ipcMain.on('reconnect-welcome', () => {
	  createWebSocketServer();
  });
	
	ipcMain.on('open-vnpay', (event, url) => {
	  const parentWindow = customerWindow;
	  // Nếu cửa sổ đã mở thì không tạo lại
	  if (payWindow && !payWindow.isDestroyed()) {
		payWindow.focus();
		return;
	  }
	  payWindow = new BrowserWindow({
		parent: parentWindow,
		modal: true,
		width: 850,
		height: 800,
		frame: false, // không có viền cửa sổ
		//fullscreen: true,
		title: 'Thanh toán VNPAY',
		webPreferences: {
			nodeIntegration: false,
			contextIsolation: true,
			sandbox: false,
			webSecurity: false, // bỏ hạn chế CORS / CSP
		}
	  });

	  payWindow.loadURL(url);
	  
	  // Tự đóng sau 10 phút (600000)
	  const timer = setTimeout(() => {
		if (!payWindow.isDestroyed()) payWindow.close();
	  }, 2 * 60 * 1000);

	  payWindow.on('closed', () => clearTimeout(timer));
	  
	});
	// ✅ Nhận lệnh tắt cửa sổ VNPAY thủ công
	ipcMain.on('close-vnpay', () => {
	  if (payWindow && !payWindow.isDestroyed()) {
		console.log('close payWindow');
		payWindow.close();
		payWindow = null;
		console.log('Client moi da ket noi');
	  }
	});
}

app.whenReady().then(() => {

	createWindows();
	setupAutoUpdater();
	
	  // 👇 Tạo icon chạy ngầm ở system tray
	  tray = new Tray(path.join(__dirname, 'assets/icon.ico'))
	  const contextMenu = Menu.buildFromTemplate([
		{ label: 'Mở ứng dụng', click: () => mainWindow.show() },
		{ label: 'Thoát', click: () => {
			app.isQuiting = true
			app.quit()
		  }
		}
	  ])
	  tray.setToolTip('Ứng dụng Bán hàng')
	  tray.setContextMenu(contextMenu)

	  // Ví dụ: hiển thị thông báo khi khởi động
	  new Notification({
		title: 'Ứng dụng chạy nền',
		body: 'Ứng dụng Bán hàng đang chạy ngầm trong system tray.'
	  }).show()
	  
})
