const mongoose = require("mongoose");

const GeneralAccountEFTSchema = new mongoose.Schema(
  {
    eftNumber: {
      type: Number,
      required: true,
      unique: true,
    },
    vendorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Vendor",
    },
    amount: Number,
    date: Date,
    recipient: String,
    hst: Number,
    dueDate: Date,
    type: {
      type: String,
      enum: ["APExpense", "GeneralExpense"],
      required: true,
    },
    expenseCategory: String,
    description: String,
    invoiceNumber: String,
    eftCreated: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

const GeneralAccountEFTCounterSchema = new mongoose.Schema({
  _id: {
    type: String,
    required: true,
    default: "generalAccountEFTCounter",
  },
  seq: {
    type: Number,
    default: 3000,
  },
});

GeneralAccountEFTCounterSchema.statics.getNextEFTNumber = async function () {
  const counter = await this.findByIdAndUpdate(
    { _id: "generalAccountEFTCounter" },
    { $inc: { seq: 1 } },
    { new: true, upsert: true }
  );
  return counter.seq;
};

const GeneralAccountEFT = mongoose.model(
  "GeneralAccountEFT",
  GeneralAccountEFTSchema
);
const GeneralAccountEFTCounter = mongoose.model(
  "GeneralAccountEFTCounter",
  GeneralAccountEFTCounterSchema
);

module.exports = { GeneralAccountEFT, GeneralAccountEFTCounter };
