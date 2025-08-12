const express = require("express");
const router = express.Router();
const {
  RealEstateTrustEFT,
  RealEstateTrustEFTCounter,
} = require("../models/RealEstateTrustEFT");
const Trade = require("../models/Trade");
const Ledger = require("../models/Ledger");

// POST to reset the EFT counter to 999 (so next EFT will be 1000)
router.post("/reset-counter", async (req, res) => {
  try {
    await RealEstateTrustEFTCounter.findByIdAndUpdate(
      { _id: "realEstateTrustEFTCounter" },
      { seq: 999 },
      { upsert: true }
    );
    res.json({ message: "EFT counter reset to 999. Next EFT will be 1000." });
  } catch (error) {
    console.error("Error resetting EFT counter:", error);
    res.status(500).json({ message: "Server error while resetting counter" });
  }
});

// POST to create a new Real Estate Trust EFT for Commission Transfer
router.post("/commission-transfer", async (req, res) => {
  try {
    const { tradeId, amount, recipient } = req.body;

    if (!tradeId) {
      return res.status(400).json({ message: "Trade ID is required" });
    }

    const trade = await Trade.findById(tradeId);
    if (!trade) {
      return res.status(404).json({ message: "Trade not found" });
    }

    const nextEFTNumber = await RealEstateTrustEFTCounter.getNextEFTNumber();

    const newEFT = new RealEstateTrustEFT({
      eftNumber: nextEFTNumber,
      tradeId: tradeId,
      amount: amount,
      recipient: recipient,
      type: "CommissionTransfer",
      description: "Transfer funds to Commission Trust",
      date: new Date(),
    });

    await newEFT.save();

    // Link EFT to Trade
    await Trade.findByIdAndUpdate(tradeId, {
      $push: { realEstateTrustEFTs: newEFT._id },
    });

    res.status(201).json({ eftNumber: nextEFTNumber });
  } catch (error) {
    console.error("Error creating Real Estate Trust EFT record:", error);
    res.status(500).json({ message: "Server error while creating EFT record" });
  }
});

// POST to create a new Real Estate Trust EFT for Balance of Deposit
router.post("/balance-deposit", async (req, res) => {
  try {
    const { tradeId, amount, recipient, description } = req.body;

    if (!tradeId) {
      return res.status(400).json({ message: "Trade ID is required" });
    }

    const trade = await Trade.findById(tradeId);
    if (!trade) {
      return res.status(404).json({ message: "Trade not found" });
    }

    const nextEFTNumber = await RealEstateTrustEFTCounter.getNextEFTNumber();

    const newEFT = new RealEstateTrustEFT({
      eftNumber: nextEFTNumber,
      tradeId: tradeId,
      amount: amount,
      recipient: recipient,
      type: "BalanceOfDeposit",
      description: description || "Refund of Balance of Deposit",
      date: new Date(),
    });

    await newEFT.save();

    // Link EFT to Trade
    await Trade.findByIdAndUpdate(tradeId, {
      $push: { realEstateTrustEFTs: newEFT._id },
    });

    // --- Add ledger entries for debit and credit ---
    const ledgerDescription = `Trade #: ${trade.tradeNumber}, Paid to: ${recipient}`;
    // Debit 21300 LIABILITY FOR TRUST FUNDS HELD
    const debitEntry = new Ledger({
      accountNumber: "21300",
      accountName: "LIABILITY FOR TRUST FUNDS HELD",
      debit: amount,
      credit: 0,
      description: ledgerDescription,
      eftNumber: nextEFTNumber,
    });
    await debitEntry.save();
    console.log("Saved debit ledger entry for 21300:", debitEntry);
    // Credit 10002 CASH - TRUST
    const creditEntry = new Ledger({
      accountNumber: "10002",
      accountName: "CASH - TRUST",
      debit: 0,
      credit: amount,
      description: ledgerDescription,
      eftNumber: nextEFTNumber,
    });
    await creditEntry.save();
    console.log("Saved credit ledger entry for 10002:", creditEntry);
    // --- End ledger entries ---

    res.status(201).json({ eftNumber: nextEFTNumber });
  } catch (error) {
    console.error("Error creating Real Estate Trust EFT record:", error);
    res.status(500).json({ message: "Server error while creating EFT record" });
  }
});

// POST to create a new Real Estate Trust EFT for Refund of Deposit
router.post("/refund-deposit", async (req, res) => {
  try {
    const { tradeId, amount, recipient, description } = req.body;

    if (!tradeId) {
      return res.status(400).json({ message: "Trade ID is required" });
    }

    const trade = await Trade.findById(tradeId);
    if (!trade) {
      return res.status(404).json({ message: "Trade not found" });
    }

    const nextEFTNumber = await RealEstateTrustEFTCounter.getNextEFTNumber();

    const newEFT = new RealEstateTrustEFT({
      eftNumber: nextEFTNumber,
      tradeId: tradeId,
      amount: amount,
      recipient: recipient,
      type: "RefundOfDeposit",
      description: description || "Refund of Deposit",
      date: new Date(),
    });

    await newEFT.save();

    // Link EFT to Trade
    await Trade.findByIdAndUpdate(tradeId, {
      $push: { realEstateTrustEFTs: newEFT._id },
    });

    // --- Add ledger entries for debit and credit ---
    const ledgerDescription = `Trade #: ${trade.tradeNumber}, Paid to: ${recipient}`;
    // Debit 21300 LIABILITY FOR TRUST FUNDS HELD
    const debitEntry = new Ledger({
      accountNumber: "21300",
      accountName: "LIABILITY FOR TRUST FUNDS HELD",
      debit: amount,
      credit: 0,
      description: ledgerDescription,
      eftNumber: nextEFTNumber,
    });
    await debitEntry.save();
    // Credit 10002 CASH - TRUST
    const creditEntry = new Ledger({
      accountNumber: "10002",
      accountName: "CASH - TRUST",
      debit: 0,
      credit: amount,
      description: ledgerDescription,
      eftNumber: nextEFTNumber,
    });
    await creditEntry.save();
    // --- End ledger entries ---

    res.status(201).json({ eftNumber: nextEFTNumber });
  } catch (error) {
    console.error(
      "Error creating Real Estate Trust EFT record (refund):",
      error
    );
    res
      .status(500)
      .json({ message: "Server error while creating EFT record (refund)" });
  }
});

// POST to create a new Real Estate Trust EFT for Trust Deposit
router.post("/trust-deposit", async (req, res) => {
  try {
    const { tradeId, amount, receivedFrom, reference, description } = req.body;

    if (!tradeId) {
      return res.status(400).json({ message: "Trade ID is required" });
    }

    const trade = await Trade.findById(tradeId);
    if (!trade) {
      return res.status(404).json({ message: "Trade not found" });
    }

    const nextEFTNumber = await RealEstateTrustEFTCounter.getNextEFTNumber();

    const newEFT = new RealEstateTrustEFT({
      eftNumber: nextEFTNumber,
      tradeId: tradeId,
      amount: amount,
      recipient: receivedFrom,
      type: "TrustDeposit",
      description: description || `Trust deposit from ${receivedFrom}`,
      date: new Date(),
    });

    await newEFT.save();

    // Link EFT to Trade
    await Trade.findByIdAndUpdate(tradeId, {
      $push: { realEstateTrustEFTs: newEFT._id },
    });

    res.status(201).json({ eftNumber: nextEFTNumber });
  } catch (error) {
    console.error(
      "Error creating Real Estate Trust EFT record for deposit:",
      error
    );
    res
      .status(500)
      .json({ message: "Server error while creating EFT record for deposit" });
  }
});

// GET all Real Estate Trust EFTs
router.get("/", async (req, res) => {
  try {
    const efts = await RealEstateTrustEFT.find().populate("tradeId");
    res.json(efts);
  } catch (error) {
    console.error("Error fetching Real Estate Trust EFTs:", error);
    res.status(500).json({ message: "Server error while fetching EFTs" });
  }
});

// GET EFTs by trade ID
router.get("/trade/:tradeId", async (req, res) => {
  try {
    const { tradeId } = req.params;
    const efts = await RealEstateTrustEFT.find({ tradeId }).populate("tradeId");
    res.json(efts);
  } catch (error) {
    console.error("Error fetching EFTs for trade:", error);
    res.status(500).json({ message: "Server error while fetching EFTs" });
  }
});

// Check if EFT already exists for a trade and type
router.get("/check-existing/:tradeId/:type", async (req, res) => {
  try {
    const { tradeId, type } = req.params;

    const existingEFT = await RealEstateTrustEFT.findOne({
      tradeId: tradeId,
      type: type,
    });

    if (existingEFT) {
      res.json({
        exists: true,
        eftNumber: existingEFT.eftNumber,
        type: existingEFT.type,
        date: existingEFT.date,
        amount: existingEFT.amount,
        recipient: existingEFT.recipient,
      });
    } else {
      res.json({ exists: false });
    }
  } catch (error) {
    console.error("Error checking existing EFT:", error);
    res
      .status(500)
      .json({ message: "Server error while checking existing EFT" });
  }
});

// GET trade with all related EFTs
router.get("/trade/:tradeId/with-efts", async (req, res) => {
  try {
    const { tradeId } = req.params;
    const trade = await Trade.findById(tradeId)
      .populate("realEstateTrustEFTs")
      .populate("commissionTrustEFTs");
    res.json(trade);
  } catch (error) {
    console.error("Error fetching trade with EFTs:", error);
    res
      .status(500)
      .json({ message: "Server error while fetching trade with EFTs" });
  }
});

module.exports = router;
