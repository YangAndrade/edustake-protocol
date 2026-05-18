// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title EduDAO
 * @dev Governança simples baseada no saldo de EDU do votante.
 */
contract EduDAO is Ownable {
    IERC20 public immutable governanceToken;
    uint256 public proposalCount;
    uint256 public votingPeriod = 3 days;

    struct Proposal {
        string description;
        uint256 voteStart;
        uint256 voteEnd;
        uint256 votesFor;
        uint256 votesAgainst;
        bool executed;
    }

    mapping(uint256 => Proposal) public proposals;
    mapping(uint256 => mapping(address => bool)) public hasVoted;

    event ProposalCreated(uint256 indexed proposalId, string description, uint256 voteEnd);
    event Voted(uint256 indexed proposalId, address indexed voter, bool support, uint256 weight);
    event ProposalExecuted(uint256 indexed proposalId, bool approved);
    event VotingPeriodUpdated(uint256 votingPeriod);

    constructor(address tokenAddress) Ownable(msg.sender) {
        require(tokenAddress != address(0), "Token invalido");
        governanceToken = IERC20(tokenAddress);
    }

    function createProposal(string calldata description) external returns (uint256) {
        require(bytes(description).length > 0, "Descricao vazia");
        require(governanceToken.balanceOf(msg.sender) > 0, "Sem poder de voto");

        proposalCount++;

        proposals[proposalCount] = Proposal({
            description: description,
            voteStart: block.timestamp,
            voteEnd: block.timestamp + votingPeriod,
            votesFor: 0,
            votesAgainst: 0,
            executed: false
        });

        emit ProposalCreated(proposalCount, description, block.timestamp + votingPeriod);

        return proposalCount;
    }

    function vote(uint256 proposalId, bool support) external {
        Proposal storage proposal = proposals[proposalId];
        require(proposal.voteStart > 0, "Proposta inexistente");
        require(block.timestamp <= proposal.voteEnd, "Votacao encerrada");
        require(!hasVoted[proposalId][msg.sender], "Usuario ja votou");

        uint256 weight = governanceToken.balanceOf(msg.sender);
        require(weight > 0, "Sem poder de voto");

        hasVoted[proposalId][msg.sender] = true;

        if (support) {
            proposal.votesFor += weight;
        } else {
            proposal.votesAgainst += weight;
        }

        emit Voted(proposalId, msg.sender, support, weight);
    }

    function executeProposal(uint256 proposalId) external {
        Proposal storage proposal = proposals[proposalId];
        require(proposal.voteStart > 0, "Proposta inexistente");
        require(block.timestamp > proposal.voteEnd, "Votacao ainda ativa");
        require(!proposal.executed, "Proposta ja executada");

        proposal.executed = true;

        emit ProposalExecuted(proposalId, proposal.votesFor > proposal.votesAgainst);
    }

    function setVotingPeriod(uint256 newVotingPeriod) external onlyOwner {
        require(newVotingPeriod >= 1 hours, "Periodo muito curto");
        require(newVotingPeriod <= 30 days, "Periodo muito longo");

        votingPeriod = newVotingPeriod;

        emit VotingPeriodUpdated(newVotingPeriod);
    }
}
