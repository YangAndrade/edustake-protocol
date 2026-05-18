const hre = require("hardhat");

async function main() {
  const daoAddress = process.env.EDU_DAO_ADDRESS;

  if (!daoAddress) {
    throw new Error("Defina EDU_DAO_ADDRESS no arquivo .env");
  }

  const eduDAO = await hre.ethers.getContractAt("EduDAO", daoAddress);

  const createTx = await eduDAO.createProposal(
    "Aumentar recompensas para alunos ativos no EduStake Protocol"
  );
  const createReceipt = await createTx.wait();

  const proposalId = await eduDAO.proposalCount();

  const voteTx = await eduDAO.vote(proposalId, true);
  const voteReceipt = await voteTx.wait();

  console.log("Proposal created in tx:", createReceipt.hash);
  console.log("Proposal id:", proposalId.toString());
  console.log("Vote transaction:", voteReceipt.hash);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
