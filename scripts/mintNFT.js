const hre = require("hardhat");

async function main() {
  const [signer] = await hre.ethers.getSigners();
  const nftAddress = process.env.EDU_NFT_ADDRESS;

  if (!nftAddress) {
    throw new Error("Defina EDU_NFT_ADDRESS no arquivo .env");
  }

  const eduNFT = await hre.ethers.getContractAt("EduNFT", nftAddress);
  const tx = await eduNFT.mint(signer.address);
  const receipt = await tx.wait();

  console.log("NFT minted for:", signer.address);
  console.log("Transaction:", receipt.hash);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
