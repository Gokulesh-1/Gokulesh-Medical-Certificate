// SPDX-License-Identifier: MIT
pragma solidity >=0.4.22 <0.9.0;

contract HealthcareFraudDetection {
    struct MedicalCertificate {
        uint256 id;
        string patientName;
        string medicalCondition;
        string doctorName;
        string hospitalName;
        uint256 issueDate;
        uint256 expiryDate;
        bool isApproved;
        uint256 approvalCount;
    }

    
    mapping(uint256 => MedicalCertificate) public certificates;
    uint256 public certificateCount;

    event CertificateSubmitted(uint256 indexed id, string patientName, string medicalCondition);

    event CertificateApproved(uint256 indexed id);

    modifier certificateExists(uint256 _id) {
        require(certificates[_id].id != 0, "Certificate does not exist");
        _;
    }

    function submitCertificate(
        string memory _patientName,
        string memory _medicalCondition,
        string memory _doctorName,
        string memory _hospitalName,
        uint256 _issueDate,
        uint256 _expiryDate
    ) public {
        certificateCount++;
        certificates[certificateCount] = MedicalCertificate({
            id: certificateCount,
            patientName: _patientName,
            medicalCondition: _medicalCondition,
            doctorName: _doctorName,
            hospitalName: _hospitalName,
            issueDate: _issueDate,
            expiryDate: _expiryDate,
            isApproved: false,
            approvalCount: 0
        });

        emit CertificateSubmitted(certificateCount, _patientName, _medicalCondition);
    }

    function approveCertificate(uint256 _id) public certificateExists(_id) {
        MedicalCertificate storage cert = certificates[_id];
        require(!cert.isApproved, "Certificate already approved");

        cert.approvalCount++;

        if (cert.approvalCount >= 2) { 
            cert.isApproved = true;
            emit CertificateApproved(_id);
        }
    }

    function getCertificate(uint256 _id)
        public
        view
        certificateExists(_id)
        returns (
            string memory patientName,
            string memory medicalCondition,
            string memory doctorName,
            string memory hospitalName,
            uint256 issueDate,
            uint256 expiryDate,
            bool isApproved
        )
    {
        MedicalCertificate memory cert = certificates[_id];
        return (
            cert.patientName,
            cert.medicalCondition,
            cert.doctorName,
            cert.hospitalName,
            cert.issueDate,
            cert.expiryDate,
            cert.isApproved
        );
    }
}