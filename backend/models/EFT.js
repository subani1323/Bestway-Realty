const mongoose = require("mongoose");

const EFTRecordSchema = new mongoose.Schema(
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
    // You can add other details from the receipt you want to store
    amount: Number,
    date: Date,
    recipient: String,
  },
  { timestamps: true }
);

const EFTCounterSchema = new mongoose.Schema({
  _id: {
    type: String,
    required: true,
    default: "eftCounter",
  },
  seq: {
    type: Number,
    default: 0,
  },
});

EFTCounterSchema.statics.getNextEFTNumber = async function () {
  const counter = await this.findByIdAndUpdate(
    { _id: "eftCounter" },
    { $inc: { seq: 1 } },
    { new: true, upsert: true }
  );
  return counter.seq;
};

const EFTRecord = mongoose.model("EFTRecord", EFTRecordSchema);
const EFTCounter = mongoose.model("EFTCounter", EFTCounterSchema);

module.exports = { EFTRecord, EFTCounter };
