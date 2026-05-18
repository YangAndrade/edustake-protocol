const SEPOLIA_CHAIN_ID = 11155111n;
const EXPLORER = "https://sepolia.etherscan.io";

const contracts = {
  EduToken: "0xff50bBDbc968d90ab29262587C14966F9C2e3293",
  EduNFT: "0x83f70c3d55D6e2f772294118674E37a9edB1DDfA",
  PriceOracleConsumer: "0xF84Fdd2A63D280E8D22E39641020b976C96eE476",
  EduStaking: "0x3c24536eed92f41ED103553d7ea65fe29446618e",
  EduDAO: "0x5f22A4c5cceE7dCDEB3516B792ef6D8D174b3dfE",
};

const tokenAbi = [
  "function balanceOf(address account) view returns (uint256)",
  "function approve(address spender, uint256 amount) returns (bool)",
];

const nftAbi = ["function mint(address to) returns (uint256)"];

const stakingAbi = [
  "function stake(uint256 amount)",
  "function stakedBalance(address user) view returns (uint256)",
];

const daoAbi = [
  "function proposalCount() view returns (uint256)",
  "function createProposal(string description) returns (uint256)",
  "function vote(uint256 proposalId, bool support)",
];

const oracleAbi = ["function getLatestEthUsdPrice() view returns (int256 price, uint8 decimals)"];

const state = {
  provider: null,
  signer: null,
  account: null,
  token: null,
  nft: null,
  staking: null,
  dao: null,
  oracle: null,
};

const $ = (id) => document.getElementById(id);

function shortAddress(address) {
  if (!address) return "-";
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

function explorerLink(type, hashOrAddress) {
  return `${EXPLORER}/${type}/${hashOrAddress}`;
}

function log(message, txHash) {
  const item = document.createElement("li");
  item.innerHTML = txHash
    ? `${message} <a href="${explorerLink("tx", txHash)}" target="_blank" rel="noreferrer">Ver transação</a>`
    : message;
  $("activityLog").prepend(item);
}

function setBusy(buttonId, busy) {
  const button = $(buttonId);
  button.disabled = busy;
  button.dataset.originalText ||= button.textContent;
  button.textContent = busy ? "Aguardando..." : button.dataset.originalText;
}

async function ensureSepolia() {
  const network = await state.provider.getNetwork();
  if (network.chainId === SEPOLIA_CHAIN_ID) {
    $("networkBadge").textContent = "Sepolia";
    $("networkBadge").classList.remove("muted");
    return;
  }

  await window.ethereum.request({
    method: "wallet_switchEthereumChain",
    params: [{ chainId: "0xaa36a7" }],
  });
}

function hydrateContracts() {
  state.token = new ethers.Contract(contracts.EduToken, tokenAbi, state.signer);
  state.nft = new ethers.Contract(contracts.EduNFT, nftAbi, state.signer);
  state.staking = new ethers.Contract(contracts.EduStaking, stakingAbi, state.signer);
  state.dao = new ethers.Contract(contracts.EduDAO, daoAbi, state.signer);
  state.oracle = new ethers.Contract(contracts.PriceOracleConsumer, oracleAbi, state.provider);
}

async function refreshData() {
  if (!state.account) return;

  const [eduBalance, stakedBalance, proposalCount, priceData] = await Promise.all([
    state.token.balanceOf(state.account),
    state.staking.stakedBalance(state.account),
    state.dao.proposalCount(),
    state.oracle.getLatestEthUsdPrice(),
  ]);

  const price = ethers.formatUnits(priceData.price, priceData.decimals);

  $("walletAddress").textContent = state.account;
  $("eduBalance").textContent = `${Number(ethers.formatUnits(eduBalance, 18)).toFixed(4)} EDU`;
  $("stakedBalance").textContent = `${Number(ethers.formatUnits(stakedBalance, 18)).toFixed(4)} EDU`;
  $("proposalCount").textContent = proposalCount.toString();
  $("ethPrice").textContent = `$${Number(price).toLocaleString("en-US", { maximumFractionDigits: 2 })}`;
}

async function connectWallet() {
  if (!window.ethereum) {
    log("MetaMask não encontrada. Instale a extensão para usar a DApp.");
    return;
  }

  state.provider = new ethers.BrowserProvider(window.ethereum);
  await state.provider.send("eth_requestAccounts", []);
  await ensureSepolia();

  state.signer = await state.provider.getSigner();
  state.account = await state.signer.getAddress();
  hydrateContracts();

  $("connectWallet").textContent = shortAddress(state.account);
  log(`Carteira conectada: ${state.account}`);
  await refreshData();
}

async function mintNft() {
  setBusy("mintNft", true);
  try {
    const tx = await state.nft.mint(state.account);
    log("Mint de NFT enviado.", tx.hash);
    await tx.wait();
    log("Mint de NFT confirmado.", tx.hash);
  } finally {
    setBusy("mintNft", false);
  }
}

async function approveStake() {
  setBusy("approveStake", true);
  try {
    const amount = ethers.parseUnits($("stakeAmount").value || "0", 18);
    const tx = await state.token.approve(contracts.EduStaking, amount);
    log("Aprovação de EDU enviada.", tx.hash);
    await tx.wait();
    log("Aprovação confirmada.", tx.hash);
  } finally {
    setBusy("approveStake", false);
  }
}

async function stakeTokens() {
  setBusy("stakeTokens", true);
  try {
    const amount = ethers.parseUnits($("stakeAmount").value || "0", 18);
    const tx = await state.staking.stake(amount);
    log("Stake enviado.", tx.hash);
    await tx.wait();
    log("Stake confirmado.", tx.hash);
    await refreshData();
  } finally {
    setBusy("stakeTokens", false);
  }
}

async function createProposal() {
  setBusy("createProposal", true);
  try {
    const description = $("proposalText").value.trim();
    const tx = await state.dao.createProposal(description);
    log("Criação de proposta enviada.", tx.hash);
    await tx.wait();
    log("Proposta criada.", tx.hash);
    await refreshData();
  } finally {
    setBusy("createProposal", false);
  }
}

async function voteProposal() {
  setBusy("voteProposal", true);
  try {
    const proposalId = await state.dao.proposalCount();
    const tx = await state.dao.vote(proposalId, true);
    log(`Voto a favor enviado na proposta ${proposalId}.`, tx.hash);
    await tx.wait();
    log("Voto confirmado.", tx.hash);
    await refreshData();
  } finally {
    setBusy("voteProposal", false);
  }
}

function renderContracts() {
  $("contractsList").innerHTML = Object.entries(contracts)
    .map(
      ([name, address]) => `
        <a class="contract-link" href="${explorerLink("address", address)}" target="_blank" rel="noreferrer">
          <strong>${name}</strong>
          <span>${address}</span>
        </a>
      `
    )
    .join("");
}

function bindEvents() {
  $("connectWallet").addEventListener("click", connectWallet);
  $("refreshData").addEventListener("click", refreshData);
  $("mintNft").addEventListener("click", mintNft);
  $("approveStake").addEventListener("click", approveStake);
  $("stakeTokens").addEventListener("click", stakeTokens);
  $("createProposal").addEventListener("click", createProposal);
  $("voteProposal").addEventListener("click", voteProposal);
  $("clearLog").addEventListener("click", () => {
    $("activityLog").innerHTML = "";
  });
}

renderContracts();
bindEvents();
log("Interface carregada. Conecte a MetaMask para começar.");
