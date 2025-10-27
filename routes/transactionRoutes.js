const express = require("express");
const Transaction = require("../models/transactionModel");
const Wallet = require("../models/walletModel");
const jwt = require("jsonwebtoken");
const router = express.Router();

const auth = (req, res, next) => {
  const token = req.header("Authorization");
  if (!token) return res.status(401).json({ message: "No token" });
  try {
    const verified = jwt.verify(token, process.env.JWT_SECRET);
    req.user = verified;
    next();
  } catch {
    res.status(400).json({ message: "Invalid token" });
  }
};

// Add transaction
router.post("/", auth, async (req, res) => {
  const { walletId, type, amount, category, date, description } = req.body;
  const transaction = new Transaction({ walletId, type, amount, category, date, description });
  await transaction.save();

  const wallet = await Wallet.findById(walletId);
  if (type === "income") wallet.balance += amount;
  else wallet.balance -= amount;
  await wallet.save();

  res.json(transaction);
});

// Get transactions (with optional wallet & date filters)
router.get("/", auth, async (req, res) => {
  const { walletId, startDate, endDate } = req.query;
  let filters = {};
  if (walletId) filters.walletId = walletId;
  if (startDate && endDate) filters.date = { $gte: startDate, $lte: endDate };
  const transactions = await Transaction.find(filters);
  res.json(transactions);
});

// Delete transaction
router.delete("/:id", auth, async (req, res) => {
  await Transaction.findByIdAndDelete(req.params.id);
  res.json({ message: "Transaction deleted" });
});

module.exports = router;