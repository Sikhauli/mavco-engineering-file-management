// In socketService.js
const setupAdminSocket = (socket) => {
    socket.on('join_admin_room', () => {
      socket.join('admin_room');
    });
  
    socket.on('leave_admin_room', () => {
      socket.leave('admin_room');
    });
  };
  
  // Modify emitSocketEvent
  const emitSocketEvent = (event, data, room = null) => {
    if (!wss) return;
    
    wss.clients.forEach((client) => {
      if (client.readyState === WebSocket.OPEN) {
        if (!room || client.rooms.has(room)) {
          client.send(JSON.stringify({ event, data }));
        }
      }
    });
  };
  
  // When a new request comes in
  const notifyNewRequest = (request) => {
    emitSocketEvent('new_availability_request', request, 'admin_room');
  };