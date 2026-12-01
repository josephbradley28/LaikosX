// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import { Ownable } from "@openzeppelin/contracts/access/Ownable.sol";
import { OFTAdapter } from "@layerzerolabs/oft-evm/contracts/OFTAdapter.sol";

/**
 * @title Laikos source-chain adapter
 * @dev Wraps the existing Ethereum LEY ERC20 for LayerZero transfers. Deploy
 *      exactly one adapter for the Laikos cross-chain network. Sending LEY
 *      locks it here before satellite OFTs mint a matching representation.
 */
contract LaikosOFTAdapter is OFTAdapter {
    constructor(
        address laikosToken,
        address lzEndpoint,
        address delegate
    ) OFTAdapter(laikosToken, lzEndpoint, delegate) Ownable(delegate) {}
}
