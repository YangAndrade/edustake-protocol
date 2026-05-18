// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/**
 * @dev Interface mínima do AggregatorV3 da Chainlink.
 * Evita uma dependência extra apenas para consultar o preço ETH/USD.
 */
interface AggregatorV3Interface {
    function decimals() external view returns (uint8);

    function latestRoundData()
        external
        view
        returns (
            uint80 roundId,
            int256 answer,
            uint256 startedAt,
            uint256 updatedAt,
            uint80 answeredInRound
        );
}

/**
 * @title PriceOracleConsumer
 * @dev Consulta preço ETH/USD em testnet usando Chainlink Data Feeds.
 */
contract PriceOracleConsumer {
    AggregatorV3Interface public immutable priceFeed;

    constructor(address feedAddress) {
        require(feedAddress != address(0), "Feed invalido");
        priceFeed = AggregatorV3Interface(feedAddress);
    }

    function getLatestEthUsdPrice() external view returns (int256 price, uint8 decimals) {
        (, int256 answer,, uint256 updatedAt,) = priceFeed.latestRoundData();

        require(answer > 0, "Preco invalido");
        require(updatedAt > 0, "Rodada incompleta");

        return (answer, priceFeed.decimals());
    }
}
