const WebSocket = require('ws');

// Tạo WebSocket server
const wss = new WebSocket.Server({ port: 8081 });

console.log('🚀 WebSocket Server đang chạy tại ws://localhost:8081');

wss.on('connection', function connection(ws) {
  console.log('🔗 Một client mới đã kết nối');

  ws.on('message', function incoming(message) {
    console.log('📨 Nhận dữ liệu:', message.toString());

    // Gửi lại dữ liệu đó cho tất cả client khác (broadcast)
    wss.clients.forEach(function each(client) {
      if (client !== ws && client.readyState === WebSocket.OPEN) {
        client.send(message.toString());
      }
    });
  });

  ws.on('close', () => console.log('❌ Client đã ngắt kết nối'));
});
