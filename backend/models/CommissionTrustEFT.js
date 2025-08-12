const mongoose = require("mongoose");

const CommissionTrustEFTSchema = new mongoose.Schema(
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
        "AgentCommissionTransfer",
        "RefundOfDeposit",
        "OutsideBrokerCommission",
        "OurBrokerageCommission",
      ],
      required: true,
    },
    agentId: String,
    agentName: String,
    description: String,
  },
  { timestamps: true }
);

const CommissionTrustEFTCounterSchema = new mongoose.Schema({
  _id: {
    type: String,
    required: true,
    default: "commissionTrustEFTCounter",
  },
  seq: {
    type: Number,
    default: 2000,
  },
});

CommissionTrustEFTCounterSchema.statics.getNextEFTNumber = async function () {
  const counter = await this.findByIdAndUpdate(
    { _id: "commissionTrustEFTCounter" },
    { $inc: { seq: 1 } },
    { new: true, upsert: true }
  );
  return counter.seq;
};

const CommissionTrustEFT = mongoose.model(
  "CommissionTrustEFT",
  CommissionTrustEFTSchema
);
const CommissionTrustEFTCounter = mongoose.model(
  "CommissionTrustEFTCounter",
  CommissionTrustEFTCounterSchema
);

module.exports = { CommissionTrustEFT, CommissionTrustEFTCounter };
