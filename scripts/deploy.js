import hre from "hardhat";
const { ethers } = hre;

async function main() {
  const [deployer] = await ethers.getSigners();
  console.log("Deploying with:", deployer.address);

  // Deploy tokens
  const UltraToken = await ethers.getContractFactory("UltraToken");
  const tokenA = await UltraToken.deploy("TokenA", "TKA", ethers.utils.parseUnits("1000000", 18));
  await tokenA.deployed();

  const tokenB = await UltraToken.deploy("TokenB", "TKB", ethers.utils.parseUnits("1000000", 18));
  await tokenB.deployed();

  console.log("TokenA:", tokenA.address);
  console.log("TokenB:", tokenB.address);

  // Deploy DEX
  const UltraDEXCTF = await ethers.getContractFactory("UltraDEXCTF");
  const dex = await UltraDEXCTF.deploy(tokenA.address, tokenB.address);
  await dex.deployed();

  console.log("UltraDEXCTF deployed:", dex.address);

  // Seed contract with reserves
  const seedAmount = ethers.utils.parseUnits("10000", 18);
  await tokenA.transfer(dex.address, seedAmount);
  await tokenB.transfer(dex.address, seedAmount);

  console.log("Seeded reserves with 10k of each token");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
