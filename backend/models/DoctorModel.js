import mongoose from "mongoose";
const doctorSchema = new mongoose.Schema({
  doctorName: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  doctorID: { type: Number, required: true, unique: true },
  role: { type: String, default: 'doctor' }
});
doctorSchema.methods.checkPassword = function(candidatePassword) {
  return candidatePassword === this.password;
};
  const doctorModel = mongoose.model(
    "doctorModel",
    doctorSchema,
    "DoctorCollection"
  );
export default {doctorModel};
