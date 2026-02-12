const express = require("express");
const User = require("../models/User");
const bcrypt = require("bcrypt");

const router = express.Router();

router.post("/signup", async (req, res) => {
    const { username, firstname, lastname, password } = req.body;

    const hash = await bcrypt.hash(password, 10);

    await User.create({
        username,
        firstname,
        lastname,
        password: hash
    });

    res.json({ message: "User created" });
});

router.post("/login", async (req, res) => {
    const { username, password } = req.body;

    const user = await User.findOne({ username });

    if (!user) return res.status(400).json({ message: "User not found" });

    const ok = await bcrypt.compare(password, user.password);

    if (!ok) return res.status(400).json({ message: "Wrong password" });

    res.json({ message: "Login success" });
});

module.exports = router;
