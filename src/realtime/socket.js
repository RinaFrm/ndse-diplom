const passport = require("passport");
const { Server } = require("socket.io");

const Chat = require("../modules/chat");

function configureSocket(server, sessionMiddleware) {
  const io = new Server(server, { cors: { origin: true, credentials: true } });

  io.use((socket, next) => {
    sessionMiddleware(socket.request, {}, (err) => {
      if (err) return next(err);
      passport.initialize()(socket.request, {}, (initErr) => {
        if (initErr) return next(initErr);
        passport.session()(socket.request, {}, (sessErr) => {
          if (sessErr) return next(sessErr);
          if (!socket.request.user) return next(new Error("unauthorized"));
          return next();
        });
      });
    });
  });

  io.on("connection", (socket) => {
    const me = socket.request.user;
    const meId = String(me._id);

    const unsubscribe = Chat.subscribe(async ({ chatId, message }) => {
      try {
        const chat = await Chat.findById(chatId);
        if (!chat) return;
        const users = Array.isArray(chat.users) ? chat.users.map(String) : [];
        if (!users.includes(meId)) return;
        socket.emit("newMessage", message);
      } catch {}
    });

    socket.on("getHistory", async (receiverId) => {
      try {
        const receiver = String(receiverId ?? "");
        if (!receiver) return;

        const chat = await Chat.find([me._id, receiver]);
        if (!chat) {
          socket.emit("chatHistory", []);
          return;
        }

        const messages = await Chat.getHistory(chat._id);
        socket.emit("chatHistory", messages);
      } catch {
        socket.emit("chatHistory", []);
      }
    });

    socket.on("sendMessage", async (data) => {
      try {
        const receiver = String(data?.receiver ?? "");
        const text = String(data?.text ?? "");
        if (!receiver || !text.trim()) return;
        if (receiver === meId) return;
        await Chat.sendMessage({ author: me._id, receiver, text });
      } catch {}
    });

    socket.on("disconnect", () => {
      unsubscribe();
    });
  });

  return io;
}

module.exports = { configureSocket };

