import mongoose from "mongoose";
const certificateSchema = new mongoose.Schema({
    id: Number,
    patientName: String,
    medicalCondition: String,
    doctorName: String,
    hospitalName: String,
    issueDate: Number,
    expiryDate: Number,
    isApproved: Boolean,
    approvalCount: Number
  });
  const pendingCertificate = mongoose.model(
    "PendingCertificate",
    certificateSchema,
    "PendingVerificationCertificateCollection"
  );
  export default {pendingCertificateModel:pendingCertificate};