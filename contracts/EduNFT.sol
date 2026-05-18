// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title EduNFT
 * @dev NFT ERC-721 usado para representar participação ou conquista no protocolo.
 */
contract EduNFT is ERC721, Ownable {
    uint256 public nextTokenId;

    constructor() ERC721("EduStake Achievement", "EDUNFT") Ownable(msg.sender) {}

    function mint(address to) external onlyOwner returns (uint256) {
        uint256 tokenId = nextTokenId;
        nextTokenId++;

        _safeMint(to, tokenId);
        return tokenId;
    }
}
