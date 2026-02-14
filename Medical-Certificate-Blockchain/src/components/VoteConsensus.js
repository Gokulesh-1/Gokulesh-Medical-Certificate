import React, { useState, useEffect } from "react";

const VoteConsensus = () => {
  const [certificates, setCertificates] = useState([]);
  const [error, setError] = useState(null);
  const [votedCerts, setVotedCerts] = useState([]);
  
  useEffect(() => {
    fetch("http://localhost:8001/getPendingCertificate/")
      .then((res) => {
        if (!res.ok) {
          throw new Error(`HTTP error! Status: ${res.status}`);
        }
        return res.json();
      })
      .then((data) => {
        setCertificates(data);
      })
      .catch((err) => {
        console.error("Error fetching certificates:", err);
        setError(err.message);
      });
  }, []);

  const handleVote = async (certId) => {
    console.log(`Voted on certificate with ID: ${certId}`);
    try {
      const response = await fetch('http://localhost:8001/certificateVote', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ certificateId: certId })
      });
      
      const data = await response.json();
      if (response.ok && data.success) {
        console.log('Vote recorded:', data.certificate);
        setCertificates(prev =>
          prev.map(cert =>
            cert.id === certId ? { ...cert, approvalCount: data.certificate.approvalCount } : cert
          )
        );
        setVotedCerts((prev) => [...prev, certId]);
      } else {
        alert(data.message || 'Error recording vote.');
      }
    } catch (error) {
      console.error('Vote error:', error);
      alert('An error occurred while recording your vote.');
    }
    setVotedCerts((prev) => [...prev, certId]);
  };

  return (
    <div className="container mx-auto p-6 flex flex-col items-center border border-gray-300 rounded-lg shadow-md">
      <h2 className="text-2xl font-bold mb-4">Vote Consensus Page</h2>
      {error && <p className="text-red-500">Error: {error}</p>}
      {certificates.length ? (
        <div className="w-full text-center">
          <h3 className="text-lg font-semibold mb-4">Pending Certificates for Verification</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 place-items-center">
            {certificates.map((cert, index) => (
              <div key={cert.id || index} className="bg-white shadow-lg rounded-lg p-4 border border-gray-400 w-80">
                <p className="text-gray-700"><strong>ID:</strong> {cert.id}</p>
                <p className="text-gray-700"><strong>Patient:</strong> {cert.patientName}</p>
                <p className="text-gray-700"><strong>Condition:</strong> {cert.medicalCondition}</p>
                <p className="text-gray-700"><strong>Doctor:</strong> {cert.doctorName}</p>
                <p className="text-gray-700"><strong>Hospital:</strong> {cert.hospitalName}</p>
                <p className="text-gray-700">
                  <strong>Issue Date:</strong> {new Date(Number(cert.issueDate) * 1000).toLocaleDateString()}
                </p>
                <p className="text-gray-700">
                  <strong>Expiry Date:</strong> {new Date(Number(cert.expiryDate) * 1000).toLocaleDateString()}
                </p>
                <p className="text-gray-700">
                  <strong>Approved:</strong> {cert.isApproved ? "Yes" : "No"}
                </p>
                <p className="text-gray-700">
                  <strong>Approval Count:</strong> {cert.approvalCount}
                </p>
                <button
                  onClick={() => handleVote(cert.id)}
                  disabled={votedCerts.includes(cert.id)}
                  className={`mt-2 px-4 py-2 rounded ${
                    votedCerts.includes(cert.id)
                      ? "bg-gray-400 cursor-not-allowed"
                      : "bg-blue-500 hover:bg-blue-600 text-white"
                  }`}
                >
                  {votedCerts.includes(cert.id) ? "Voted" : "Vote"}
                </button>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <p className="text-gray-500">No pending certificates available for consensus.</p>
      )}
    </div>
  );
};

export default VoteConsensus;
