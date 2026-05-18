// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/**
 * @title MockOracle
 * @dev Oráculo falso usado apenas em testes locais do Hardhat.
 */
contract MockOracle {
    int256 private price;
    uint8 private priceDecimals;

    constructor(int256 initialPrice, uint8 initialDecimals) {
        price = initialPrice;
        priceDecimals = initialDecimals;
    }

    function setPrice(int256 newPrice) external {
        price = newPrice;
    }

    function getLatestEthUsdPrice() external view returns (int256, uint8) {
        return (price, priceDecimals);
    }
}
