const hre = require("hardhat");

async function main() {
  const [signer] = await hre.ethers.getSigners();
  const tokenAddress = process.env.EDU_TOKEN_ADDRESS;
  const stakingAddress = process.env.EDU_STAKING_ADDRESS;
  const amount = hre.ethers.parseUnits("100", 18);

  if (!tokenAddress || !stakingAddress) {
    throw new Error("Defina EDU_TOKEN_ADDRESS e EDU_STAKING_ADDRESS no arquivo .env");
  }

  const eduToken = await hre.ethers.getContractAt("EduToken", tokenAddress);
  const eduStaking = await hre.ethers.getContractAt("EduStaking", stakingAddress);

  await (await eduToken.approve(stakingAddress, amount)).wait();
  const tx = await eduStaking.stake(amount);
  const receipt = await tx.wait();

  console.log("Staked:", hre.ethers.formatUnits(amount, 18), "EDU");
  console.log("User:", signer.address);
  console.log("Transaction:", receipt.hash);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
