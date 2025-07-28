
const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("Laikos Token", function () {
  let laikos;
  let owner;
  let addr1;
  let addr2;

  beforeEach(async function () {
    [owner, addr1, addr2] = await ethers.getSigners();
    
    const Laikos = await ethers.getContractFactory("Laikos");
    laikos = await Laikos.deploy();
    await laikos.waitForDeployment();
  });

  describe("Deployment", function () {
    it("Should set the right owner", async function () {
      expect(await laikos.owner()).to.equal(owner.address);
    });

    it("Should assign the total supply to the owner", async function () {
      const ownerBalance = await laikos.balanceOf(owner.address);
      expect(await laikos.totalSupply()).to.equal(ownerBalance);
    });

    it("Should have correct name and symbol", async function () {
      expect(await laikos.name()).to.equal("Laikos");
      expect(await laikos.symbol()).to.equal("LEY");
    });
  });

  describe("Transactions", function () {
    it("Should transfer tokens between accounts", async function () {
      await laikos.transfer(addr1.address, ethers.parseUnits("50", 18));
      const addr1Balance = await laikos.balanceOf(addr1.address);
      expect(addr1Balance).to.equal(ethers.parseUnits("50", 18));
    });

    it("Should fail if sender doesn't have enough tokens", async function () {
      const initialOwnerBalance = await laikos.balanceOf(owner.address);
      
      await expect(
        laikos.connect(addr1).transfer(owner.address, 1)
      ).to.be.revertedWithCustomError(laikos, "ERC20InsufficientBalance");
      
      expect(await laikos.balanceOf(owner.address)).to.equal(initialOwnerBalance);
    });
  });
});
