import mongoose from 'mongoose';
import express from "express";
import cors from "cors";
import pendingCertificate from "./models/PendingCertificateSchema.js";
import doctorModel from "./models/DoctorModel.js";
import  triggerFraudDetection from './fraudDetection.js'; 
import submitCertificateOnChain from "./blockchain.js";
import counterModel from "./models/CounterModel.js";
import patientModel from "./models/PatientModel.js";
const app=express();
app.use(cors());
app.use(cors({
  origin: "*",  
}));
app.use(express.json());
app.listen(8001);
const connectDB = async () => {
  try {
    const conn = await mongoose.connect('mongodb+srv://goks456:gokulesh306@medcertcluster.sjevk.mongodb.net/HospitalDB?retryWrites=true&w=majority&appName=MedCertCluster');
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error('Error connecting to MongoDB:', error);
    process.exit(1);
  }
};
await connectDB();
app.get("/",function(request,response){response.json({"message":"Server Working"}).status(200)});
app.get("/getPendingCertificate/", async (req, res) => {
  try {
    const certificates = await pendingCertificate.pendingCertificateModel.find({});
    res.json(certificates);
  } catch (error) {
    console.error("Error fetching pending certificates:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

app.post("/submitCertificateForVerification", async (req, res) => {
  console.log("Request body:", req.body);
  try {
    let counter = await counterModel.findOneAndUpdate(
      { _id: "certificateId" }, 
      { $inc: { sequence_value: 1 } }, 
      { new: true, upsert: true } 
    );
    let newId = counter.sequence_value; 

    
    let {
      patientName,
      medicalCondition,
      doctorName,
      hospitalName,
      issueDate,
      expiryDate,
      isApproved,      
      approvalCount    
    } = req.body;

   
    issueDate = Math.floor(new Date(issueDate).getTime() / 1000);
    expiryDate = Math.floor(new Date(expiryDate).getTime() / 1000);

    
    const newCertificate = new pendingCertificate.pendingCertificateModel({
      id: newId, 
      patientName,
      medicalCondition,
      doctorName: "GOKULESH",
      hospitalName: "CMC VELLORE",
      issueDate,
      expiryDate,
      isApproved: isApproved || false,
      approvalCount: approvalCount || 0
    });

    
    const savedCertificate = await newCertificate.save();
    const totalDoctors = await doctorModel.doctorModel.countDocuments({});
    const threshold = Math.ceil(totalDoctors * 0.66);

    let txReceipt = null;
    if (savedCertificate.approvalCount >= threshold) {
      console.log(`Approval count (${savedCertificate.approvalCount}) meets threshold (${threshold}). Submitting on-chain.`);
      const blockchainData = {
        patientName,
        medicalCondition,
        doctorName,
        hospitalName,
        issueDate,
        expiryDate
      };
      txReceipt = await submitCertificateOnChain(blockchainData);
    } else {
      console.log(`Approval count (${savedCertificate.approvalCount}) does not meet threshold (${threshold}). Not submitting on-chain.`);
    }

    res.status(201).json({
      savedCertificate,
      blockchainReceipt: txReceipt
    });
  } catch (error) {
    console.error("Error submitting certificate for verification:", error);
    if (error.code === 11000) {
      return res.status(409).json({ error: "Certificate with this ID already exists." });
    }
    res.status(500).json({ error: "Internal server error." });
  }
});


app.post('/login/', async (req, res) => {
  const { email, password, role } = req.body; 
  console.log(email, password, role);

  try {
    let user;
    
    if (role === 'doctor') {
      user = await doctorModel.doctorModel.findOne({ email, password });
      if (user) {
        return res.status(200).json({
          success: true,
          user: {
            email: user.email,
            role: 'doctor',
            doctorId: user.doctorID
          }
        });
      }
    } else if (role === 'patient') {
      user = await patientModel.Patient.findOne({ email, password });
      if (user) {
        return res.status(200).json({
          success: true,
          user: {
            email: user.email,
            role: 'patient'
          }
        });
      }
    } else {
      return res.status(400).json({ success: false, message: 'Invalid role specified' });
    }

    return res.status(401).json({ success: false, message: 'Invalid email or password' });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});


app.post('/certificateVote', async (req, res) => {
  const { certificateId } = req.body;

  if (!certificateId) {
    return res.status(400).json({ success: false, message: 'Certificate ID is required.' });
  }

  try {
    const certificate = await pendingCertificate.pendingCertificateModel.findOne({ id: certificateId });
    if (!certificate) {
      return res.status(404).json({ success: false, message: 'Certificate not found.' });
    }
    certificate.approvalCount = certificate.approvalCount + 1;
    await certificate.save();

    const totalDoctors = await doctorModel.doctorModel.countDocuments({});
  
    const threshold = Math.ceil(totalDoctors * 0.66);

    console.log(`Approval count: ${certificate.approvalCount} / Threshold: ${threshold}`);

    if (certificate.approvalCount >= threshold) {
      console.log("Threshold reached. Triggering fraud detection...");
      const txReceipt = await triggerFraudDetection.triggerFraudDetection(certificate.id);
      console.log("Fraud detection triggered:", txReceipt);
    }

    res.json({
      success: true,
      message: 'Vote recorded successfully.',
      certificate: {
        id: certificate.id,
        approvalCount: certificate.approvalCount,
      },
    });
  } catch (error) {
    console.error('Error voting on certificate:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

