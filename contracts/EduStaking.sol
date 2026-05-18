// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

interface IEduOracle {
    function getLatestEthUsdPrice() external view returns (int256 price, uint8 decimals);
}

/**
 * @title EduStaking
 * @dev Contrato de staking com recompensas em EDU ajustadas por oráculo.
 */
contract EduStaking is Ownable, ReentrancyGuard {
    IERC20 public immutable eduToken;
    IEduOracle public oracle;

    uint256 public constant REWARD_PRECISION = 1e18;
    uint256 public rewardRate = 5e16; // 5% base, representado com precisão 1e18.

    mapping(address => uint256) public stakedBalance;
    mapping(address => uint256) public lastStakeTimestamp;

    event Staked(address indexed user, uint256 amount);
    event Withdrawn(address indexed user, uint256 amount);
    event RewardClaimed(address indexed user, uint256 reward);
    event OracleUpdated(address indexed oracle);
    event RewardRateUpdated(uint256 rewardRate);

    constructor(address tokenAddress, address oracleAddress) Ownable(msg.sender) {
        require(tokenAddress != address(0), "Token invalido");
        require(oracleAddress != address(0), "Oracle invalido");

        eduToken = IERC20(tokenAddress);
        oracle = IEduOracle(oracleAddress);
    }

    function stake(uint256 amount) external nonReentrant {
        require(amount > 0, "Valor deve ser maior que zero");

        _claimReward(msg.sender);

        stakedBalance[msg.sender] += amount;
        lastStakeTimestamp[msg.sender] = block.timestamp;

        require(eduToken.transferFrom(msg.sender, address(this), amount), "Transferencia falhou");

        emit Staked(msg.sender, amount);
    }

    function withdraw(uint256 amount) external nonReentrant {
        require(amount > 0, "Valor deve ser maior que zero");
        require(stakedBalance[msg.sender] >= amount, "Saldo em staking insuficiente");

        _claimReward(msg.sender);

        stakedBalance[msg.sender] -= amount;
        lastStakeTimestamp[msg.sender] = block.timestamp;

        require(eduToken.transfer(msg.sender, amount), "Transferencia falhou");

        emit Withdrawn(msg.sender, amount);
    }

    function claimReward() external nonReentrant {
        _claimReward(msg.sender);
        lastStakeTimestamp[msg.sender] = block.timestamp;
    }

    function pendingReward(address user) public view returns (uint256) {
        uint256 balance = stakedBalance[user];

        if (balance == 0 || lastStakeTimestamp[user] == 0) {
            return 0;
        }

        uint256 stakingTime = block.timestamp - lastStakeTimestamp[user];
        uint256 baseReward = (balance * rewardRate * stakingTime) / (365 days * REWARD_PRECISION);
        uint256 oracleMultiplier = _oracleMultiplier();

        return (baseReward * oracleMultiplier) / REWARD_PRECISION;
    }

    function setOracle(address newOracle) external onlyOwner {
        require(newOracle != address(0), "Oracle invalido");
        oracle = IEduOracle(newOracle);

        emit OracleUpdated(newOracle);
    }

    function setRewardRate(uint256 newRewardRate) external onlyOwner {
        require(newRewardRate <= 50e16, "Taxa muito alta");
        rewardRate = newRewardRate;

        emit RewardRateUpdated(newRewardRate);
    }

    function _claimReward(address user) internal {
        uint256 reward = pendingReward(user);

        if (reward > 0) {
            require(eduToken.transfer(user, reward), "Recompensa falhou");
            emit RewardClaimed(user, reward);
        }
    }

    /**
     * @dev Ajuste simples por oráculo:
     * se ETH/USD estiver acima de 3000, a recompensa aumenta 20%.
     * se estiver abaixo de 1500, reduz 20%.
     * caso contrário, mantém a recompensa base.
     */
    function _oracleMultiplier() internal view returns (uint256) {
        (int256 price, uint8 decimals) = oracle.getLatestEthUsdPrice();
        uint256 normalizedPrice = uint256(price);
        uint256 ethUsd = normalizedPrice / (10 ** decimals);

        if (ethUsd > 3000) {
            return 12e17;
        }

        if (ethUsd < 1500) {
            return 8e17;
        }

        return REWARD_PRECISION;
    }
}
