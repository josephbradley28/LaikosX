// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import { Ownable } from "@openzeppelin/contracts/access/Ownable.sol";
import { OFT } from "@layerzerolabs/oft-evm/contracts/OFT.sol";

/**
 * @title Laikos cross-chain representation (LEY)
 * @dev Deploy on satellite EVM chains. The existing Ethereum ERC20 is the
 *      source token and is connected through LaikosOFTAdapter. This contract
 *      starts with zero supply; LayerZero messages from the trusted adapter
 *      can mint the corresponding representation on this chain.
 */
contract LaikosOFT is OFT {
    constructor(
        string memory tokenName,
        string memory tokenSymbol,
        address lzEndpoint,
        address delegate
    ) OFT(tokenName, tokenSymbol, lzEndpoint, delegate) Ownable(delegate) {}
}
