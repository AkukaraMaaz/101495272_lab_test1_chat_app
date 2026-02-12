const express = require("express");
const mongoose = require("mongoose");
const http = require("http");
const { Server } = require("socket.io");
const cors = require("cors");

const User = require("./models/User");
const GroupMessage = require("./models/GroupMessage");
const PrivateMessage = require("./models/PrivateMessage");



const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// serve frontend
app.use(express.static("public"));
app.use("/view", express.static("view"));


mongoose.connect("mongodb+srv://admin:NGX3qgmPYXdvJw6M@cluster0.ufwbikx.mongodb.net/?appName=Cluster0")
.then(()=>console.log("MongoDB Atlas connected"))
.catch(err=>console.log(err));


app.post("/api/signup", async (req, res) => {
    try {
        const { username, firstname, lastname, password } = req.body;

        const exists = await User.findOne({ username });
        if (exists) {
            return res.json({ message: "Username already exists" });
        }

        await User.create({
            username,
            firstname,
            lastname,
            password
        });

        res.json({ message: "Signup successful" });

    } catch (err) {
        res.json({ message: "Error" });
    }
});


app.post("/api/login", async (req, res) => {
    try {
        const { username, password } = req.body;

        const user = await User.findOne({ username });

        if (!user || user.password !== password) {
            return res.json({ message: "Invalid credentials" });
        }

        res.json({ message: "Login success" });

    } catch (err) {
        res.json({ message: "Error" });
    }
});



io.on("connection", (socket) => {

    console.log("User connected");


    socket.on("joinRoom", (room) => {
        socket.join(room);
        console.log("Joined room:", room);
    });

    socket.on("leaveRoom", (room) => {
        socket.leave(room);
        console.log("Left room:", room);
    });


    socket.on("groupMessage", async (data) => {


        io.to(data.room).emit("groupMessage", data);


        await GroupMessage.create({
            from_user: data.from_user,
            room: data.room,
            message: data.message
        });
    });



    socket.on("privateMessage", async (data) => {


        socket.to(data.to_user).emit("privateMessage", data);

        await PrivateMessage.create({
            from_user: data.from_user,
            to_user: data.to_user,
            message: data.message
        });
    });


    socket.on("typing", (room) => {
        socket.to(room).emit("typing");
    });


    socket.on("disconnect", () => {
        console.log("User disconnected");
    });
});


server.listen(3000, () => {
    console.log("Server running at http://localhost:3000/view/login.html");
});
