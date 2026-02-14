import { ethers } from 'ethers';
const contractABI=[
    {
      "anonymous": false,
      "inputs": [
        {
          "indexed": true,
          "internalType": "uint256",
          "name": "id",
          "type": "uint256"
        }
      ],
      "name": "CertificateApproved",
      "type": "event"
    },
    {
      "anonymous": false,
      "inputs": [
        {
          "indexed": true,
          "internalType": "uint256",
          "name": "id",
          "type": "uint256"
        },
        {
          "indexed": false,
          "internalType": "string",
          "name": "patientName",
          "type": "string"
        },
        {
          "indexed": false,
          "internalType": "string",
          "name": "medicalCondition",
          "type": "string"
        }
      ],
      "name": "CertificateSubmitted",
      "type": "event"
    },
    {
      "inputs": [],
      "name": "certificateCount",
      "outputs": [
        {
          "internalType": "uint256",
          "name": "",
          "type": "uint256"
        }
      ],
      "stateMutability": "view",
      "type": "function",
      "constant": true
    },
    {
      "inputs": [
        {
          "internalType": "uint256",
          "name": "",
          "type": "uint256"
        }
      ],
      "name": "certificates",
      "outputs": [
        {
          "internalType": "uint256",
          "name": "id",
          "type": "uint256"
        },
        {
          "internalType": "string",
          "name": "patientName",
          "type": "string"
        },
        {
          "internalType": "string",
          "name": "medicalCondition",
          "type": "string"
        },
        {
          "internalType": "string",
          "name": "doctorName",
          "type": "string"
        },
        {
          "internalType": "string",
          "name": "hospitalName",
          "type": "string"
        },
        {
          "internalType": "uint256",
          "name": "issueDate",
          "type": "uint256"
        },
        {
          "internalType": "uint256",
          "name": "expiryDate",
          "type": "uint256"
        },
        {
          "internalType": "bool",
          "name": "isApproved",
          "type": "bool"
        },
        {
          "internalType": "uint256",
          "name": "approvalCount",
          "type": "uint256"
        }
      ],
      "stateMutability": "view",
      "type": "function",
      "constant": true
    },
    {
      "inputs": [
        {
          "internalType": "string",
          "name": "_patientName",
          "type": "string"
        },
        {
          "internalType": "string",
          "name": "_medicalCondition",
          "type": "string"
        },
        {
          "internalType": "string",
          "name": "_doctorName",
          "type": "string"
        },
        {
          "internalType": "string",
          "name": "_hospitalName",
          "type": "string"
        },
        {
          "internalType": "uint256",
          "name": "_issueDate",
          "type": "uint256"
        },
        {
          "internalType": "uint256",
          "name": "_expiryDate",
          "type": "uint256"
        }
      ],
      "name": "submitCertificate",
      "outputs": [],
      "stateMutability": "nonpayable",
      "type": "function"
    },
    {
      "inputs": [
        {
          "internalType": "uint256",
          "name": "_id",
          "type": "uint256"
        }
      ],
      "name": "approveCertificate",
      "outputs": [],
      "stateMutability": "nonpayable",
      "type": "function"
    },
    {
      "inputs": [
        {
          "internalType": "uint256",
          "name": "_id",
          "type": "uint256"
        }
      ],
      "name": "getCertificate",
      "outputs": [
        {
          "internalType": "string",
          "name": "patientName",
          "type": "string"
        },
        {
          "internalType": "string",
          "name": "medicalCondition",
          "type": "string"
        },
        {
          "internalType": "string",
          "name": "doctorName",
          "type": "string"
        },
        {
          "internalType": "string",
          "name": "hospitalName",
          "type": "string"
        },
        {
          "internalType": "uint256",
          "name": "issueDate",
          "type": "uint256"
        },
        {
          "internalType": "uint256",
          "name": "expiryDate",
          "type": "uint256"
        },
        {
          "internalType": "bool",
          "name": "isApproved",
          "type": "bool"
        }
      ],
      "stateMutability": "view",
      "type": "function",
      "constant": true
    }
  ];

const contractAddress = '0xeF2d97872Bc32e206C2B5D2DA88B4F8BDf94cd1f'; 
const provider = new ethers.providers.JsonRpcProvider('http://localhost:7545'); 
const privateKey = '0x078d32d0caa43ce2df05767c0f7b07166f5e7927f7572195f92f26cc7f4a0560'; 
const signer = provider.getSigner();
const contract = new ethers.Contract(contractAddress, contractABI, signer);

/**
 * Calls the smart contract function to submit a certificate.
 * @param {Object} certificateData - The certificate fields.
 * @returns {Promise<Object>} - The transaction receipt.
 */
const submitCertificateOnChain = async (certificateData) => {
  try {
    const {
      patientName,
      medicalCondition,
      doctorName,
      hospitalName,
      issueDate,
      expiryDate
    } = certificateData;
    console.log(certificateData);
    const tx = await contract.submitCertificate(
      patientName,
      medicalCondition,
      "GOKulesh",
      "ASHISSHHOSPITAL",
      issueDate,
      expiryDate
    );
    
    console.log('Transaction sent. Waiting for confirmation...');
    const receipt = await tx.wait();
    console.log('Transaction confirmed:', receipt);
    return receipt;
  } catch (error) {
    console.error('Error submitting certificate on-chain:', error);
    throw error;
  }
};
export default submitCertificateOnChain;
