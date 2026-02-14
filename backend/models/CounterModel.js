import mongoose from "mongoose";

const counterSchema = new mongoose.Schema({
  _id: String,
  sequence_value: { type: Number, default: 1 }
});

const counterModel = mongoose.model("Counter", counterSchema,"CounterCollection");

export default counterModel;