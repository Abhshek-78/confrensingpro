import { Server, Socket } from "socket.io";
let connections = {};
let messages = {};
let timeonline = {};
let usernames = {};
let userLanguages = {};

export const connectToSocket = (server) => {
    const io = new Server(server, {
        cors: {
            origin: "*",
            methods: ["GET", "POST"],
            allowedHeaders: ["*"],
            credentials: true
        }
    });

    io.on("connection", (socket) => {
        socket.on("join call", (data) => {
            const path = typeof data === 'string' ? data : data.path;
            const username = typeof data === 'string' ? socket.id : (data.username || socket.id);
            const speakLanguage = typeof data === 'object' ? data.speakLanguage || 'en' : 'en';
            const listenLanguage = typeof data === 'object' ? data.listenLanguage || 'en' : 'en';
            
            if (connections[path] === undefined) {
                connections[path] = [];
                usernames[path] = {};
                userLanguages[path] = {};
            }
            connections[path].push(socket.id);
            usernames[path][socket.id] = username;
            userLanguages[path][socket.id] = { speakLanguage, listenLanguage };
            timeonline[socket.id] = new Date();
            
            // Notify all users in the room about new user
            for (let a = 0; a < connections[path].length; a++) {
                io.to(connections[path][a]).emit("user join", socket.id, connections[path], usernames[path], userLanguages[path]);
            }
            
            // Send existing messages to new user
            if (messages[path] !== undefined) {
                for (let a = 0; a < messages[path].length; a++) {
                    io.to(socket.id).emit("chat message", messages[path][a]['data'],
                        messages[path][a]['sender'], messages[path][a]['socket-id-sender']
                    );
                }
            }
        });

        socket.on("signal", (toId, message) => {
            console.log(`Forwarding signal from ${socket.id} to ${toId}`);
            io.to(toId).emit("signal", socket.id, message);
        });

        socket.on("speech message", (data) => {
            const [matchingRoom, found] = Object.entries(connections)
                .reduce(([room, isFound], [roomKey, roomValue]) => {
                    if (!isFound && roomValue.includes(socket.id)) {
                        return [roomKey, true];
                    }
                    return [room, isFound];
                }, ['', false]);

            if (found === true) {
                connections[matchingRoom].forEach(element => {
                    if (element !== socket.id) {
                        io.to(element).emit("speech message", data, socket.id);
                    }
                });
            }
        });

        socket.on("chat message", (data, sender) => {
            const [matchingRoom, found] = Object.entries(connections)
                .reduce(([room, isFound], [roomKey, roomValue]) => {
                    if (!isFound && roomValue.includes(socket.id)) {
                        return [roomKey, true];
                    }
                    return [room, isFound];
                }, ['', false]);

            if (found === true) {
                if (messages[matchingRoom] === undefined) {
                    messages[matchingRoom] = [];
                }
                messages[matchingRoom].push({ 'sender': sender, 'data': data, 'socket-id-sender': socket.id });
                console.log("messages", matchingRoom, ":", sender, data);
                connections[matchingRoom].forEach(element => {
                    io.to(element).emit("chat message", data, sender, socket.id);
                });
            }
        });

        socket.on("disconnect", () => {
            var diffTime = Math.abs(timeonline[socket.id] - new Date());
            var key;
            for (const [k, v] of Object.entries(connections)) {
                for (let a = 0; a < v.length; a++) {
                    if (v[a] === socket.id) {
                        key = k;
                        for (let a = 0; a < connections[key].length; a++) {
                            io.to(connections[key][a]).emit('user left', socket.id);
                        }
                        var index = connections[key].indexOf(socket.id);
                        connections[key].splice(index, 1);
                        delete usernames[key][socket.id];
                        if (userLanguages[key]) {
                            delete userLanguages[key][socket.id];
                        }

                        if (connections[key].length === 0) {
                            delete connections[key];
                            delete usernames[key];
                            delete userLanguages[key];
                        }
                    }
                }
            }
        });
    });

    return io;
};
