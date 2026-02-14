const HealthcareFraudDetection = artifacts.require("HealthcareFraudDetection");

module.exports = function (deployer) {
  deployer.deploy(HealthcareFraudDetection);
};
