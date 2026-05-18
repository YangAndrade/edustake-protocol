const hre = require("hardhat");

const SEPOLIA_ETH_USD_FEED = "0x694AA1769357215DE4FAC081bf1f309aDC325306";

async function main() {
  const [deployer] = await hre.ethers.getSigners();

  console.log("Deploying with account:", deployer.address);
  console.log("Network:", hre.network.name);

  const EduToken = await hre.ethers.getContractFactory("EduToken");
  const eduToken = await EduToken.deploy();
  await eduToken.waitForDeployment();

  const EduNFT = await hre.ethers.getContractFactory("EduNFT");
  const eduNFT = await EduNFT.deploy();
  await eduNFT.waitForDeployment();

  const PriceOracleConsumer = await hre.ethers.getContractFactory("PriceOracleConsumer");
  const priceOracle = await PriceOracleConsumer.deploy(SEPOLIA_ETH_USD_FEED);
  await priceOracle.waitForDeployment();

  const EduStaking = await hre.ethers.getContractFactory("EduStaking");
  const eduStaking = await EduStaking.deploy(
    await eduToken.getAddress(),
    await priceOracle.getAddress()
  );
  await eduStaking.waitForDeployment();

  const EduDAO = await hre.ethers.getContractFactory("EduDAO");
  const eduDAO = await EduDAO.deploy(await eduToken.getAddress());
  await eduDAO.waitForDeployment();

  const rewardPool = hre.ethers.parseUnits("100000", 18);
  await (await eduToken.transfer(await eduStaking.getAddress(), rewardPool)).wait();

  console.log("\nDeployment complete:");
  console.log("EduToken:", await eduToken.getAddress());
  console.log("EduNFT:", await eduNFT.getAddress());
  console.log("PriceOracleConsumer:", await priceOracle.getAddress());
  console.log("EduStaking:", await eduStaking.getAddress());
  console.log("EduDAO:", await eduDAO.getAddress());
  console.log("\nReward pool sent to staking:", hre.ethers.formatUnits(rewardPool, 18), "EDU");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
