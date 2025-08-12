require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();

// ✅ Middleware
app.use(cors());
app.use(express.json());

// Add this near the top of your server.js file, after your imports
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.url}`);
  next();
});

// ✅ Validate required environment variables
const requiredEnvVars = ["MONGO_URI"];
const missingVars = requiredEnvVars.filter((v) => !process.env[v]);
if (missingVars.length) {
  console.error(`❌ Missing environment variables: ${missingVars.join(", ")}`);
  process.exit(1);
}

const PORT = process.env.PORT || 5001;
const MONGO_URI = process.env.MONGO_URI;

app.get("/", (req, res) => {
  res.send("🚀 API is running...");
});

// Add this near the top of your routes
app.get("/api/health", (req, res) => {
  const mongoStatus = mongoose.connection.readyState;
  const statusMap = {
    0: "disconnected",
    1: "connected",
    2: "connecting",
    3: "disconnecting",
  };

  res.json({
    status: "ok",
    timestamp: new Date().toISOString(),
    mongo: {
      status: statusMap[mongoStatus] || "unknown",
      readyState: mongoStatus,
    },
    env: {
      nodeEnv: process.env.NODE_ENV,
      port: process.env.PORT,
      // Don't include sensitive information like the full connection string
      mongoUriConfigured: !!process.env.MONGO_URI,
    },
  });
});

// VERY BASIC TEST ROUTE FOR DELETE
app.delete("/api/pingdelete", (req, res) => {
  console.log("!!! /api/pingdelete route hit !!!");
  res.status(200).json({ message: "DELETE ping successful!" });
});
// END OF VERY BASIC TEST ROUTE

// ✅ Routes
const reminderRoutes = require("./routes/reminder");
const ledgerRoutes = require("./routes/ledger");
const companyProfileRoutes = require("./routes/companyProfileRoutes");
const mlsFeeRoutes = require("./routes/mlsFee");
const miscSettingsRoutes = require("./routes/miscSettings");
const listingRoutes = require("./routes/listing");
const agentRoutes = require("./routes/agent");
const completeListingInfoRoutes = require("./routes/completeListingInfo");
const tradesRouter = require("./routes/trades");
const eftRouter = require("./routes/eft");
const realEstateTrustEFTRouter = require("./routes/realEstateTrustEFT");
const commissionTrustEFTRouter = require("./routes/commissionTrustEFT");
const generalAccountEFTRouter = require("./routes/generalAccountEFT");
const transactionRouter = require("./routes/transactions");
const financeTransactionRouter = require("./routes/financeTransactions");
const vendorRoutes = require("./routes/vendor");
const generalLedgerSetupRoutes = require("./routes/generalLedgerSetup");
const reconciliationSettingsRoutes = require("./routes/reconciliationSettings");

// Make sure all routes are properly exported as routers
app.use("/api/reminders", reminderRoutes);
app.use("/api/ledger", ledgerRoutes);
app.use("/api/company-profile", companyProfileRoutes);
app.use("/api/mls-fees", mlsFeeRoutes);
app.use("/api/misc-settings", miscSettingsRoutes);
app.use("/api/listings", listingRoutes);
app.use("/api/agents", agentRoutes);
app.use("/api/complete-listings", completeListingInfoRoutes);
app.use("/api/trades", tradesRouter);
app.use("/api/eft", eftRouter);
app.use("/api/real-estate-trust-eft", realEstateTrustEFTRouter);
app.use("/api/commission-trust-eft", commissionTrustEFTRouter);
app.use("/api/general-account-eft", generalAccountEFTRouter);
app.use("/api/transactions", transactionRouter);
app.use("/api/finance-transactions", financeTransactionRouter);
app.use("/api/vendors", vendorRoutes);
app.use("/api/general-ledger-setup", generalLedgerSetupRoutes);
app.use("/api/reconciliation-settings", reconciliationSettingsRoutes);

// Add a test endpoint for the listing by-number route
app.get("/api/test-listing-route/:number", async (req, res) => {
  try {
    res.json({
      message: "Test endpoint is working",
      number: req.params.number,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Add a direct route for listing lookup to bypass router issues

// ✅ MongoDB Connection
mongoose
  .connect(process.env.MONGO_URI || "mongodb://localhost:27017/realestatedb", {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => {
    console.log("✅ MongoDB connected successfully");
    // Test the connection after successful connection
    testMongoConnection();
  })
  .catch((err) => {
    console.error("❌ MongoDB connection error:", err);
    console.error(
      "Connection string used:",
      process.env.MONGO_URI || "mongodb://localhost:27017/realestatedb"
    );
    // Don't exit the process, just log the error
  });

// Test the MongoDB connection
const testMongoConnection = async () => {
  try {
    // Check if the connection is established
    if (mongoose.connection.readyState !== 1) {
      console.error(
        "MongoDB connection is not ready. Current state:",
        mongoose.connection.readyState
      );
      return false;
    }

    // Try a simple operation instead of admin().ping()
    const collections = await mongoose.connection.db
      .listCollections()
      .toArray();
    console.log(
      "MongoDB connection is healthy. Available collections:",
      collections.map((c) => c.name).join(", ")
    );
    return true;
  } catch (error) {
    console.error("MongoDB connection is not healthy:", error);
    return false;
  }
};

// ✅ Error Handling Middleware
const errorHandler = (err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: "Internal Server Error" });
};

app.use(errorHandler);

// Add this for debugging
app.use((err, req, res, next) => {
  console.error("Global error handler caught:");
  console.error("Error name:", err.name);
  console.error("Error message:", err.message);
  console.error("Error stack:", err.stack);

  res.status(500).json({
    message: "Server error",
    error: err.message,
    stack: process.env.NODE_ENV === "development" ? err.stack : undefined,
  });
});

// Add this near your server initialization code
const fixListingNumbers = async () => {
  try {
    const Listing = require("./models/Listing");

    // Find listings with problematic numbers
    const problematicListings = await Listing.find({
      listingNumber: { $gt: 1000 }, // Numbers that are too large
    }).sort({ createdAt: 1 });

    // Find the highest valid sequential number
    const highestValid = await Listing.findOne({
      listingNumber: { $lt: 1000 }, // Only consider reasonable listing numbers
    }).sort({ listingNumber: -1 });

    let nextValidNumber = highestValid ? highestValid.listingNumber + 1 : 1;

    // Update each problematic listing
    for (const listing of problematicListings) {
      const oldNumber = listing.listingNumber;
      listing.listingNumber = nextValidNumber++;
      await listing.save();
      console.log(`Fixed listing: #${oldNumber} → #${listing.listingNumber}`);
    }

    console.log("Listing numbers fixed successfully");
  } catch (error) {
    console.error("Error fixing listing numbers:", error);
  }
};

// Run the fix once when the server starts
// Comment this out after running it once
fixListingNumbers();

// ✅ Start Server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
