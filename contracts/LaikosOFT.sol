
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@layerzerolabs/lz-evm-oapp-v2/contracts/oft/OFT.sol";

/**
 * @title Laikos Universal Token (LEY)
 * @dev Single token that works across all LayerZero-supported networks
 * @notice 8.2B total supply shared across ALL chains
 */
contract LaikosOFT is OFT {
    uint256 private constant _initialSupply = 8_231_613_070 * 10 ** 18;

    constructor(
        string memory _name,
        string memory _symbol,
        address _lzEndpoint,
        address _delegate
    ) OFT(_name, _symbol, _lzEndpoint, _delegate) {
        _mint(_delegate, _initialSupply);
    }

    /**
     * @dev Override to add any custom logic for cross-chain transfers
     */
    function _debit(
        uint256 _amountLD,
        uint256 _minAmountLD,
        uint32 _dstEid
    ) internal override returns (uint256 amountSentLD, uint256 amountReceivedLD) {
        // Add any custom logic here (fees, limits, etc.)
        return super._debit(_amountLD, _minAmountLD, _dstEid);
    }

    /**
     * @dev Override to add any custom logic for receiving transfers
     */
    function _credit(
        address _to,
        uint256 _amountLD,
        uint32 _srcEid
    ) internal override returns (uint256 amountReceivedLD) {
        // Add any custom logic here
        return super._credit(_to, _amountLD, _srcEid);
    }
}
