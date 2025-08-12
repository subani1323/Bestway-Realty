const mongoose = require("mongoose");

const RealEstateTrustEFTSchema = new mongoose.Schema(
  {
    eftNumber: {
      type: Number,
      required: true,
      unique: true,
    },
    tradeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Trade",
      required: true,
    },
    amount: Number,
    date: Date,
    recipient: String,
    type: {
      type: String,
      enum: [
        "CommissionTransfer",
        "BalanceOfDeposit",
        "RefundOfDeposit",
        "TrustDeposit",
      ],
      required: true,
    },
    description: String,
  },
  { timestamps: true }
);

const RealEstateTrustEFTCounterSchema = new mongoose.Schema({
  _id: {
    type: String,
    required: true,
    default: "realEstateTrustEFTCounter",
  },
  seq: {
    type: Number,
    default: 999,
  },
});

RealEstateTrustEFTCounterSchema.statics.getNextEFTNumber = async function () {
  const counter = await this.findByIdAndUpdate(
    { _id: "realEstateTrustEFTCounter" },
    { $inc: { seq: 1 } },
    { new: true, upsert: true }
  );
  return counter.seq;
};

const RealEstateTrustEFT = mongoose.model(
  "RealEstateTrustEFT",
  RealEstateTrustEFTSchema
);
const RealEstateTrustEFTCounter = mongoose.model(
  "RealEstateTrustEFTCounter",
  RealEstateTrustEFTCounterSchema
);

module.exports = { RealEstateTrustEFT, RealEstateTrustEFTCounter };
