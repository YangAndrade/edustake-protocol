const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("EduStake Protocol", function () {
  async function deployFixture() {
    const [owner, user] = await ethers.getSigners();

    const EduToken = await ethers.getContractFactory("EduToken");
    const eduToken = await EduToken.deploy();

    const EduNFT = await ethers.getContractFactory("EduNFT");
    const eduNFT = await EduNFT.deploy();

    const MockOracle = await ethers.getContractFactory("MockOracle");
    const mockOracle = await MockOracle.deploy(2_000_00000000, 8);

    const EduStaking = await ethers.getContractFactory("EduStaking");
    const eduStaking = await EduStaking.deploy(
      await eduToken.getAddress(),
      await mockOracle.getAddress()
    );

    const EduDAO = await ethers.getContractFactory("EduDAO");
    const eduDAO = await EduDAO.deploy(await eduToken.getAddress());

    await eduToken.transfer(user.address, ethers.parseUnits("1000", 18));
    await eduToken.transfer(await eduStaking.getAddress(), ethers.parseUnits("100000", 18));

    return { owner, user, eduToken, eduNFT, mockOracle, eduStaking, eduDAO };
  }

  it("mints NFT achievement", async function () {
    const { user, eduNFT } = await deployFixture();

    await eduNFT.mint(user.address);

    expect(await eduNFT.ownerOf(0)).to.equal(user.address);
  });

  it("allows staking and reward claiming", async function () {
    const { user, eduToken, eduStaking } = await deployFixture();
    const amount = ethers.parseUnits("100", 18);

    await eduToken.connect(user).approve(await eduStaking.getAddress(), amount);
    await eduStaking.connect(user).stake(amount);

    expect(await eduStaking.stakedBalance(user.address)).to.equal(amount);

    await ethers.provider.send("evm_increaseTime", [30 * 24 * 60 * 60]);
    await ethers.provider.send("evm_mine");

    await expect(eduStaking.connect(user).claimReward()).to.emit(eduStaking, "RewardClaimed");
  });

  it("creates and votes on a DAO proposal", async function () {
    const { user, eduDAO } = await deployFixture();

    await eduDAO.connect(user).createProposal("Aumentar recompensas para alunos ativos");
    await eduDAO.connect(user).vote(1, true);

    const proposal = await eduDAO.proposals(1);

    expect(proposal.votesFor).to.be.greaterThan(0);
  });
});
