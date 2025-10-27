const express = require("express");
const Wallet = require("../models/walletModel");
const jwt = require("jsonwebtoken");
const router = express.Router();

// Middleware for auth
const auth = (req, res, next) => {
  const token = req.header("Authorization");
  if (!token) return res.status(401).json({ message: "No token provided" });
  try {
    const verified = jwt.verify(token, process.env.JWT_SECRET);
    req.user = verified;
    next();
  } catch {
    res.status(400).json({ message: "Invalid token" });
  }
};

// Create wallet
router.post("/", auth, async (req, res) => {
  const { name } = req.body;
  const wallet = new Wallet({ name, userId: req.user.id });
  await wallet.save();
  res.json(wallet);
});

// Get all wallets
router.get("/", auth, async (req, res) => {
  const wallets = await Wallet.find({ userId: req.user.id });
  res.json(wallets);
});

// Delete wallet
router.delete("/:walletId", auth, async (req, res) => {
  await Wallet.findByIdAndDelete(req.params.walletId);
  res.json({ message: "Wallet deleted" });
});

module.exports = router;