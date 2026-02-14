import React, { useState } from "react";

const DoctorDashboard = ({ doctorName, onLogout }) => {
  const [issuedCertificates, setIssuedCertificates] = useState([]);
  const [formData, setFormData] = useState({
    patientName: "",
    medicalCondition: "",
    issueDate: "",
    expiryDate: "",
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };
  const handleIssueCertificate = async (e) => {
    e.preventDefault();

    const certificateJson = {
      patientName: formData.patientName,
      medicalCondition: formData.medicalCondition,
      issueDate: formData.issueDate,
      expiryDate: formData.expiryDate,
    };

    try {
      const response = await fetch(
        "http://localhost:8001/submitCertificateForVerification",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(certificateJson),
        }
      );

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      console.log("Server response:", data);

      
      const newCertificate = {
        id: Date.now(), 
        patientName: formData.patientName,
        medicalCondition: formData.medicalCondition,
        issueDate: formData.issueDate,
        expiryDate: formData.expiryDate,
        isApproved: false,
      };

      setIssuedCertificates((prev) => [...prev, newCertificate]);

      setFormData({
        patientName: "",
        medicalCondition: "",
        issueDate: "",
        expiryDate: "",
      });

      alert("Medical certificate submitted successfully!");
    } catch (error) {
      console.error("Error submitting certificate:", error);
      alert("Failed to submit certificate.");
    }
  };

  const handleVerifyCertificate = (id) => {
    setIssuedCertificates((prev) =>
      prev.map((cert) =>
        cert.id === id ? { ...cert, isApproved: true } : cert
      )
    );
    alert("Certificate verified successfully!");
  };

  return (
    <div className="dashboard">
      <h2>Doctor Dashboard</h2>
      <p>Welcome, Dr. {doctorName}!</p>

      {/* Issue Certificate Form */}
      <form onSubmit={handleIssueCertificate} className="dashboard-form">
        <h3>Issue Medical Certificate</h3>

        <label>Patient Name</label>
        <input
          type="text"
          name="patientName"
          placeholder="Enter patient's name"
          value={formData.patientName}
          onChange={handleChange}
          required
        />

        <label>Medical Condition</label>
        <input
          type="text"
          name="medicalCondition"
          placeholder="Describe medical condition"
          value={formData.medicalCondition}
          onChange={handleChange}
          required
        />

        <label>Issue Date</label>
        <input
          type="date"
          name="issueDate"
          value={formData.issueDate}
          onChange={handleChange}
          required
        />

        <label>Expiry Date</label>
        <input
          type="date"
          name="expiryDate"
          value={formData.expiryDate}
          onChange={handleChange}
          required
        />

        <button type="submit" className="btn">
          Issue Certificate
        </button>
      </form>

      {/* Issued Certificates List */}
      <div className="issued-certificates">
        <h3>Submitted Certificates But Not Verified Yet</h3>
        {issuedCertificates.length > 0 ? (
          <ul>
            {issuedCertificates.map((cert) => (
              <li key={cert.id}>
                <strong>Patient:</strong> {cert.patientName},{" "}
                <strong>Condition:</strong> {cert.medicalCondition},{" "}
                <strong>Issue Date:</strong> {cert.issueDate},{" "}
                <strong>Status:</strong>{" "}
                {cert.isApproved ? "Approved" : "Pending"}
               
              </li>
            ))}
          </ul>
        ) : (
          <p>No certificates issued yet.</p>
        )}
      </div>
    </div>
  );
};

export default DoctorDashboard;
