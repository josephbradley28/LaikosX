
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title Laikos Coin (LEY)
 * @dev Fixed-supply, non-mintable, non-burnable ERC20 token deployed to Sepolia.
 */
contract Laikos is ERC20, Ownable {
    uint256 private constant _initialSupply = 8_231_613_070 * 10 ** 18;

    constructor() ERC20("Laikos", "LEY") Ownable(msg.sender) {
        _mint(msg.sender, _initialSupply);
    }
}
