// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import { OFT } from "@layerzerolabs/oft-evm/contracts/OFT.sol";

/**
 * @title Laikos Universal Token (LEY)
 * @dev LayerZero OFT with the fixed Laikos supply minted on exactly one source chain.
 *      Satellite deployments start with zero supply and receive tokens through OFT messages.
 */
contract LaikosOFT is OFT {
    uint256 public constant TOTAL_SUPPLY = 8_231_613_070 * 10 ** 18;

    error InvalidInitialSupply(uint256 supplied);

    constructor(
        string memory tokenName,
        string memory tokenSymbol,
        address lzEndpoint,
        address delegate,
        uint256 initialSupply
    ) OFT(tokenName, tokenSymbol, lzEndpoint, delegate) {
        if (initialSupply != 0 && initialSupply != TOTAL_SUPPLY) {
            revert InvalidInitialSupply(initialSupply);
        }

        if (initialSupply == TOTAL_SUPPLY) {
            _mint(delegate, initialSupply);
        }
    }
}
