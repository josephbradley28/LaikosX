// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import { MessagingParams, MessagingReceipt, MessagingFee, Origin } from
    "@layerzerolabs/lz-evm-protocol-v2/contracts/interfaces/ILayerZeroEndpointV2.sol";
import { ILayerZeroReceiver } from
    "@layerzerolabs/lz-evm-protocol-v2/contracts/interfaces/ILayerZeroReceiver.sol";

/// @dev In-process test fixture for capturing and delivering an OFT packet.
contract LocalOFTEndpoint {
    mapping(address => address) public delegates;
    uint64 private nonce;

    event PacketSent(address indexed sender, bytes32 indexed receiver, bytes payload, uint64 nonce, bytes32 guid);

    function setDelegate(address delegate) external {
        delegates[msg.sender] = delegate;
    }

    function quote(MessagingParams calldata, address) external pure returns (MessagingFee memory) {
        return MessagingFee(0, 0);
    }

    function send(MessagingParams calldata packet, address) external payable returns (MessagingReceipt memory) {
        uint64 packetNonce = ++nonce;
        bytes32 guid = keccak256(abi.encode(address(this), msg.sender, packet.dstEid, packetNonce));
        emit PacketSent(msg.sender, packet.receiver, packet.message, packetNonce, guid);
        return MessagingReceipt(guid, packetNonce, MessagingFee(0, 0));
    }

    function deliver(address receiver, Origin calldata origin, bytes32 guid, bytes calldata payload) external {
        ILayerZeroReceiver(receiver).lzReceive(origin, guid, payload, msg.sender, "");
    }
}
