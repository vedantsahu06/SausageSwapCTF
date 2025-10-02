import { ethers } from "ethers";
import fs from "fs";

// Usage: node --input-type=module scripts/check_solved.js <rpcUrl> <contractAddress>
// Example: node --input-type=module scripts/check_solved.js http://127.0.0.1:8545 0x...

async function main() {
  const args = process.argv.slice(2);
  if (args.length < 2) {
    console.error("Usage: node --input-type=module scripts/check_solved.js <rpcUrl> <contractAddress>");
    process.exit(1);
  }

  const [rpcUrl, contractAddress] = args;

  // Load ABI from compiled artifacts
  const artifactsPath = "artifacts/contracts/UltraDEXCTF.sol/UltraDEXCTF.json";
  if (!fs.existsSync(artifactsPath)) {
    console.error(`Cannot find ABI at ${artifactsPath}. Run 'npx hardhat compile' first.`);
    process.exit(1);
  }

  const json = JSON.parse(fs.readFileSync(artifactsPath, "utf8"));
  const abi = json.abi;

  const provider = new ethers.providers.JsonRpcProvider(rpcUrl);
  const contract = new ethers.Contract(contractAddress, abi, provider);

  try {
    const solved = await contract.solved();
    const balA = await contract.tokenA() ? await (new ethers.Contract(await contract.tokenA(), ["function balanceOf(address) view returns (uint256)"], provider)).balanceOf(contractAddress) : null;
    const balB = await contract.tokenB() ? await (new ethers.Contract(await contract.tokenB(), ["function balanceOf(address) view returns (uint256)"], provider)).balanceOf(contractAddress) : null;

    console.log(JSON.stringify({ solved: Boolean(solved), reserveA: balA ? balA.toString() : null, reserveB: balB ? balB.toString() : null }));

    process.exit(solved ? 0 : 2);
  } catch (err) {
    console.error("Error while checking contract:", err.message || err);
    process.exit(3);
  }
}

main();
