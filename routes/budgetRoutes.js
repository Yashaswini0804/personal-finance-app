const express = require("express");
const Budget = require("../models/budgetModel");
const Transaction = require("../models/transactionModel");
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

// Set budget
router.post("/", auth, async (req, res) => {
  const { category, amount, month } = req.body;
  const budget = new Budget({ userId: req.user.id, category, amount, month });
  await budget.save();
  res.json(budget);
});

// Get all budgets
router.get("/", auth, async (req, res) => {
  const budgets = await Budget.find({ userId: req.user.id });
  res.json(budgets);
});

// Simple monthly report
router.get("/report", auth, async (req, res) => {
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth(), 1);
  const end = new Date(now.getFullYear(), now.getMonth() + 1, 0);

  const transactions = await Transaction.find({
    date: { $gte: start, $lte: end },
  });

  const income = transactions.filter(t => t.type === "income").reduce((acc, t) => acc + t.amount, 0);
  const expenses = transactions.filter(t => t.type === "expense").reduce((acc, t) => acc + t.amount, 0);
  const savings = income - expenses;

  res.json({ income, expenses, savings });
});

module.exports = router;