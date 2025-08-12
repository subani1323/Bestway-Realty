const express = require("express");
const router = express.Router();
const {
  GeneralAccountEFT,
  GeneralAccountEFTCounter,
} = require("../models/GeneralAccountEFT");
const Vendor = require("../models/Vendor");

// POST to create a new General Account EFT for A/P Expenses
router.post("/ap-expense", async (req, res) => {
  try {
    const {
      vendorId,
      amount,
      recipient,
      expenseCategory,
      description,
      invoiceNumber,
      hst,
      dueDate,
    } = req.body;

    if (!recipient) {
      return res.status(400).json({ message: "Recipient is required" });
    }

    // Check if vendor exists if vendorId is provided
    if (vendorId) {
      const vendor = await Vendor.findById(vendorId);
      if (!vendor) {
        return res.status(404).json({ message: "Vendor not found" });
      }
    }

    const nextEFTNumber = await GeneralAccountEFTCounter.getNextEFTNumber();

    const newEFT = new GeneralAccountEFT({
      eftNumber: nextEFTNumber,
      vendorId: vendorId,
      amount: amount,
      recipient: recipient,
      hst: hst,
      dueDate: dueDate,
      type: "APExpense",
      expenseCategory: expenseCategory,
      description: description,
      invoiceNumber: invoiceNumber,
      date: new Date(),
    });

    await newEFT.save();

    // Link EFT to Vendor if vendorId is provided
    if (vendorId) {
      await Vendor.findByIdAndUpdate(vendorId, {
        $push: { generalAccountEFTs: newEFT._id },
      });
    }

    res.status(201).json({ eftNumber: nextEFTNumber });
  } catch (error) {
    console.error("Error creating General Account EFT record:", error);
    res.status(500).json({ message: "Server error while creating EFT record" });
  }
});

// POST to create a new General Account EFT for General Expenses
router.post("/general-expense", async (req, res) => {
  try {
    const { amount, recipient, expenseCategory, description } = req.body;

    if (!recipient) {
      return res.status(400).json({ message: "Recipient is required" });
    }

    const nextEFTNumber = await GeneralAccountEFTCounter.getNextEFTNumber();

    const newEFT = new GeneralAccountEFT({
      eftNumber: nextEFTNumber,
      amount: amount,
      recipient: recipient,
      type: "GeneralExpense",
      expenseCategory: expenseCategory,
      description: description,
      date: new Date(),
    });

    await newEFT.save();

    res.status(201).json({ eftNumber: nextEFTNumber });
  } catch (error) {
    console.error("Error creating General Account EFT record:", error);
    res.status(500).json({ message: "Server error while creating EFT record" });
  }
});

// GET all General Account EFTs
router.get("/", async (req, res) => {
  try {
    const efts = await GeneralAccountEFT.find().populate("vendorId");
    res.json(efts);
  } catch (error) {
    console.error("Error fetching General Account EFTs:", error);
    res.status(500).json({ message: "Server error while fetching EFTs" });
  }
});

// GET single EFT by ID
router.get("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const eft = await GeneralAccountEFT.findById(id).populate("vendorId");
    if (!eft) {
      return res.status(404).json({ message: "EFT not found" });
    }
    res.json(eft);
  } catch (error) {
    console.error("Error fetching EFT:", error);
    res.status(500).json({ message: "Server error while fetching EFT" });
  }
});

// GET EFTs by vendor ID
router.get("/vendor/:vendorId", async (req, res) => {
  try {
    const { vendorId } = req.params;
    const efts = await GeneralAccountEFT.find({ vendorId }).populate(
      "vendorId"
    );
    res.json(efts);
  } catch (error) {
    console.error("Error fetching EFTs for vendor:", error);
    res.status(500).json({ message: "Server error while fetching EFTs" });
  }
});

// GET EFTs by expense category
router.get("/category/:category", async (req, res) => {
  try {
    const { category } = req.params;
    const efts = await GeneralAccountEFT.find({
      expenseCategory: category,
    }).populate("vendorId");
    res.json(efts);
  } catch (error) {
    console.error("Error fetching EFTs by category:", error);
    res.status(500).json({ message: "Server error while fetching EFTs" });
  }
});

// GET vendor with all related EFTs
router.get("/vendor/:vendorId/with-efts", async (req, res) => {
  try {
    const { vendorId } = req.params;
    const vendor = await Vendor.findById(vendorId).populate(
      "generalAccountEFTs"
    );
    res.json(vendor);
  } catch (error) {
    console.error("Error fetching vendor with EFTs:", error);
    res
      .status(500)
      .json({ message: "Server error while fetching vendor with EFTs" });
  }
});

// GET to check if an invoice number already exists
router.get("/check-invoice/:invoiceNumber", async (req, res) => {
  try {
    const { invoiceNumber } = req.params;
    const existing = await GeneralAccountEFT.findOne({ invoiceNumber });
    if (existing) {
      res.json({
        exists: true,
        paymentDate: existing.date,
        amount: existing.amount,
      });
    } else {
      res.json({ exists: false });
    }
  } catch (error) {
    res
      .status(500)
      .json({ message: "Server error while checking invoice number" });
  }
});

// PUT to update EFT status and other fields
router.put("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { eftCreated, eftNumber, hst } = req.body;

    const updateData = {};
    if (eftCreated !== undefined) updateData.eftCreated = eftCreated;
    if (eftNumber !== undefined) updateData.eftNumber = eftNumber;
    if (hst !== undefined) updateData.hst = hst;

    const updatedEFT = await GeneralAccountEFT.findByIdAndUpdate(
      id,
      updateData,
      { new: true, runValidators: true }
    );

    if (!updatedEFT) {
      return res.status(404).json({ message: "EFT not found" });
    }

    res.json(updatedEFT);
  } catch (error) {
    console.error("Error updating EFT:", error);
    res.status(500).json({ message: "Server error while updating EFT" });
  }
});

module.exports = router;
