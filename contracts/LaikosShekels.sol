// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {ERC20} from "@openzeppelin/contracts/token/ERC20/ERC20.sol";

/// @notice Fixed-supply prototype for Laikos Shekels.
contract LaikosShekels is ERC20 {
    uint256 public constant INITIAL_SUPPLY = 20_072_026_000_000 * 10 ** 18;

    constructor(address treasury) ERC20("Laikos Shekels", "SHKL") {
        _mint(treasury, INITIAL_SUPPLY);
    }
}
