const express = require("express");
const router = express.Router();
const { EFTRecord, EFTCounter } = require("../models/EFT");
const Trade = require("../models/Trade");
const Ledger = require("../models/Ledger");

// POST to create a new EFT and get the next number
router.post("/", async (req, res) => {
  try {
    const { tradeId, amount, recipient } = req.body;

    if (!tradeId) {
      return res.status(400).json({ message: "Trade ID is required" });
    }

    const trade = await Trade.findById(tradeId);
    if (!trade) {
      return res.status(404).json({ message: "Trade not found" });
    }

    const nextEFTNumber = await EFTCounter.getNextEFTNumber();

    const newEFT = new EFTRecord({
      eftNumber: nextEFTNumber,
      tradeId: tradeId,
      amount: amount,
      recipient: recipient,
      date: new Date(),
    });

    await newEFT.save();

    res.status(201).json({ eftNumber: nextEFTNumber });
  } catch (error) {
    console.error("Error creating EFT record:", error);
    res.status(500).json({ message: "Server error while creating EFT record" });
  }
});

// POST to create EFT transaction
router.post("/eft", async (req, res) => {
  try {
    const { tradeId, amount, recipient } = req.body;

    if (!tradeId) {
      return res.status(400).json({ message: "Trade ID is required" });
    }

    const trade = await Trade.findById(tradeId);
    if (!trade) {
      return res.status(404).json({ message: "Trade not found" });
    }

    const nextEFTNumber = await EFTCounter.getNextEFTNumber();

    const newEFT = new EFTRecord({
      eftNumber: nextEFTNumber,
      tradeId: tradeId,
      amount: amount,
      recipient: recipient,
      date: new Date(),
    });

    await newEFT.save();

    // Create ledger entries
    const ledgerDescription = `Trade #: ${trade.tradeNumber}, Paid to: ${recipient}`;
    // Debit Commission Trust Account (10004)
    const debitEntry = new Ledger({
      accountNumber: "10004",
      accountName: "CASH - COMMISSION TRUST ACCOUNT",
      debit: amount,
      credit: 0,
      description: ledgerDescription,
      eftNumber: nextEFTNumber,
    });
    await debitEntry.save();
    // Credit Trust Account (10002)
    const creditEntry = new Ledger({
      accountNumber: "10002",
      accountName: "CASH - TRUST",
      debit: 0,
      credit: amount,
      description: ledgerDescription,
      eftNumber: nextEFTNumber,
    });
    await creditEntry.save();

    res.status(201).json({
      message: "EFT transaction created successfully",
      eftNumber: nextEFTNumber,
      eftRecord: newEFT,
    });
  } catch (error) {
    console.error("Error creating EFT transaction:", error);
    res
      .status(500)
      .json({ message: "Server error while creating EFT transaction" });
  }
});

router.post("/balance-deposit", async (req, res) => {
  console.log("Reached balance-deposit endpoint", req.body);
  // ... rest of your code ...
});

module.exports = router;
