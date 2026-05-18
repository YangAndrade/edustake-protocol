# EduStake Protocol

MVP de protocolo Web3 desenvolvido para a atividade da Unidade 1, Capítulo 5.

O EduStake Protocol é uma plataforma descentralizada educacional em que usuários utilizam um token ERC-20, recebem NFTs de participação, fazem staking para gerar recompensas e participam de decisões por meio de uma DAO simplificada.

## Problema Resolvido

Plataformas educacionais tradicionais normalmente centralizam certificados, recompensas e decisões administrativas. O EduStake Protocol propõe uma alternativa Web3 em que:

- O progresso do aluno pode ser representado por NFT.
- A participação é recompensada com tokens.
- Usuários podem fazer staking para receber recompensas.
- Decisões simples podem ser votadas pela comunidade.
- Recompensas podem ser ajustadas com dados externos via oráculo.

## Arquitetura

```mermaid
flowchart LR
    User[Usuário] --> Token[EduToken ERC-20]
    User --> NFT[EduNFT ERC-721]
    User --> Staking[EduStaking]
    User --> DAO[EduDAO]
    Staking --> Token
    Staking --> Oracle[PriceOracleConsumer]
    Oracle --> Chainlink[Chainlink ETH/USD]
    DAO --> Token
```

## Contratos

- `EduToken.sol`: token ERC-20 usado para staking, recompensas e governança.
- `EduNFT.sol`: NFT ERC-721 usado como certificado ou conquista.
- `EduStaking.sol`: contrato de staking com recompensa e proteção contra reentrancy.
- `EduDAO.sol`: governança simples com criação de propostas e votação.
- `PriceOracleConsumer.sol`: integração com Chainlink para consultar ETH/USD.
- `MockOracle.sol`: oráculo falso usado apenas em testes locais.

## Justificativa dos Padrões ERC

O padrão ERC-20 foi escolhido para representar um ativo fungível usado em staking, recompensa e votação. O padrão ERC-721 foi escolhido porque certificados e conquistas educacionais são itens únicos, com identidade própria.

## Segurança

O projeto aplica:

- Solidity `^0.8.24`, que possui proteção nativa contra overflow e underflow.
- `Ownable` da OpenZeppelin para controle de acesso.
- `ReentrancyGuard` no contrato de staking.
- Validações com `require`.
- Uso de bibliotecas da OpenZeppelin para ERC-20 e ERC-721.

## Instalação

```bash
npm install
```

## Compilação

```bash
npm run compile
```

## Testes

```bash
npm test
```

## Configuração de Testnet

Crie um arquivo `.env` baseado em `.env.example`:

```env
SEPOLIA_RPC_URL=https://eth-sepolia.g.alchemy.com/v2/SUA_CHAVE
PRIVATE_KEY=SUA_PRIVATE_KEY_SEM_0X
ETHERSCAN_API_KEY=SUA_CHAVE_ETHERSCAN
```

## Deploy na Sepolia

```bash
npm run deploy:sepolia
```

Depois do deploy, copie os endereços impressos no terminal para o `.env`:

```env
EDU_TOKEN_ADDRESS=
EDU_NFT_ADDRESS=
EDU_STAKING_ADDRESS=
EDU_DAO_ADDRESS=
PRICE_ORACLE_CONSUMER_ADDRESS=
```

## Demonstração Web3

O projeto possui uma mini interface em `frontend/` para apresentação em vídeo.

```bash
npm run ui
```

Acesse:

```text
http://127.0.0.1:4173
```

Na interface é possível conectar a MetaMask, visualizar saldos, consultar contratos no explorer, mintar NFT, aprovar/stakar EDU e criar/votar em proposta na DAO.

Mint de NFT:

```bash
npm run mint:nft
```

Stake de tokens:

```bash
npm run stake
```

Criação de proposta e voto na DAO:

```bash
npm run vote
```

Transações executadas na Sepolia:

- Mint de NFT: https://sepolia.etherscan.io/tx/0x969736a1beebb02385dfd183e139968c554de962449a45682f3892f8238359d2
- Stake de tokens: https://sepolia.etherscan.io/tx/0x16fcbac2122f77b8a96a600525e5dbe0f62549b83010385a28bc47896655fef1
- Criação de proposta: https://sepolia.etherscan.io/tx/0x2378da8dee756f00ad672e4e4a955a4da40a917c09d667fe9555ef1f266da522
- Voto na DAO: https://sepolia.etherscan.io/tx/0xc295bbc434aeb6a4996c927796e071ec606584c7842243c7dfb98ecc60897691

## Endereços em Testnet

Deploy realizado na rede Sepolia:

- EduToken: `0xff50bBDbc968d90ab29262587C14966F9C2e3293`
- EduNFT: `0x83f70c3d55D6e2f772294118674E37a9edB1DDfA`
- PriceOracleConsumer: `0xF84Fdd2A63D280E8D22E39641020b976C96eE476`
- EduStaking: `0x3c24536eed92f41ED103553d7ea65fe29446618e`
- EduDAO: `0x5f22A4c5cceE7dCDEB3516B792ef6D8D174b3dfE`

## Links do Explorer

- EduToken: https://sepolia.etherscan.io/address/0xff50bBDbc968d90ab29262587C14966F9C2e3293
- EduNFT: https://sepolia.etherscan.io/address/0x83f70c3d55D6e2f772294118674E37a9edB1DDfA
- PriceOracleConsumer: https://sepolia.etherscan.io/address/0xF84Fdd2A63D280E8D22E39641020b976C96eE476
- EduStaking: https://sepolia.etherscan.io/address/0x3c24536eed92f41ED103553d7ea65fe29446618e
- EduDAO: https://sepolia.etherscan.io/address/0x5f22A4c5cceE7dCDEB3516B792ef6D8D174b3dfE
