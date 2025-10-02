import { expect } from "chai";
import hre from "hardhat";
const { ethers } = hre;

describe("UltraDEXCTF Challenge Test", function () {
  let deployer, attacker;
  let tokenA, tokenB, dex;

  before(async function () {
    [deployer, attacker] = await ethers.getSigners();

    // Deploy tokens
    const UltraToken = await ethers.getContractFactory("UltraToken");
    tokenA = await UltraToken.deploy("TokenA", "TKA", ethers.utils.parseUnits("1000000", 18));
    await tokenA.deployed();

    tokenB = await UltraToken.deploy("TokenB", "TKB", ethers.utils.parseUnits("1000000", 18));
    await tokenB.deployed();

    // Deploy DEX
    const UltraDEXCTF = await ethers.getContractFactory("UltraDEXCTF");
    dex = await UltraDEXCTF.deploy(tokenA.address, tokenB.address);
    await dex.deployed();

  // Seed DEX with initial liquidity using addLiquidity
  const seedAmount = ethers.utils.parseUnits("10000", 18);
  await tokenA.approve(dex.address, seedAmount);
  await tokenB.approve(dex.address, seedAmount);
  await dex.addLiquidity(seedAmount, seedAmount);
  });

  it("Should deploy contracts correctly", async function () {
  expect(ethers.utils.isAddress(tokenA.address)).to.equal(true);
  expect(ethers.utils.isAddress(tokenB.address)).to.equal(true);
  expect(ethers.utils.isAddress(dex.address)).to.equal(true);
  });

  it("Should have initial liquidity in DEX", async function () {
    const balA = await tokenA.balanceOf(dex.address);
    const balB = await tokenB.balanceOf(dex.address);

  expect(balA.toString()).to.equal(ethers.utils.parseUnits("10000", 18).toString());
  expect(balB.toString()).to.equal(ethers.utils.parseUnits("10000", 18).toString());
  });

  it("Attacker can swap tokens", async function () {
    // Give attacker some tokens
    const attackerAmount = ethers.utils.parseUnits("1000", 18);
    await tokenA.transfer(attacker.address, attackerAmount);

    // Approve DEX
    await tokenA.connect(attacker).approve(dex.address, attackerAmount);

    // Perform a small swap (just simulate)
    const amountOut = await dex.getPrice(tokenA.address, tokenB.address, attackerAmount);
    await dex.connect(attacker).swap(tokenA.address, tokenB.address, attackerAmount);

  // Check DEX balance changed
  const dexBalA = await tokenA.balanceOf(dex.address);
  const dexBalB = await tokenB.balanceOf(dex.address);
  expect(dexBalA.toString()).to.equal(ethers.utils.parseUnits("11000", 18).toString()); // 10000 + 1000
  // For dexBalB we allow it to be less than initial
  expect(dexBalB.lt(ethers.utils.parseUnits("10000", 18))).to.equal(true);
  });

  it("Can call tryRevealFlag and verify solved", async function () {
  // Remove all liquidity (deployer added it in before)
  const total = await dex.totalLiquidity();
  await dex.removeLiquidity(total);

  // Call tryRevealFlag
  await dex.tryRevealFlag();

  const solved = await dex.solved();
  expect(solved).to.equal(true);
  });
});
