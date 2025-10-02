import express from "express";
import bodyParser from "body-parser";
import { ethers } from "ethers";
import fs from "fs";

const app = express();
app.use(bodyParser.json());

const PORT = process.env.PORT || 3000;
const artifactsPath = "artifacts/contracts/UltraDEXCTF.sol/UltraDEXCTF.json";

function loadAbi() {
  if (!fs.existsSync(artifactsPath)) {
    throw new Error(`Cannot find ABI at ${artifactsPath}. Run 'npx hardhat compile' first.`);
  }
  const json = JSON.parse(fs.readFileSync(artifactsPath, "utf8"));
  return json.abi;
}

app.post("/verify", async (req, res) => {
  const { rpcUrl, contractAddress } = req.body || {};
  if (!rpcUrl || !contractAddress) {
    return res.status(400).json({ error: "Missing rpcUrl or contractAddress in body" });
  }

  let abi;
  try {
    abi = loadAbi();
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }

  const provider = new ethers.providers.JsonRpcProvider(rpcUrl);
  const contract = new ethers.Contract(contractAddress, abi, provider);

  try {
    const solved = await contract.solved();
    const tokenAAddr = await contract.tokenA();
    const tokenBAddr = await contract.tokenB();
    let reserveA = null;
    let reserveB = null;
    if (tokenAAddr) {
      const tokenA = new ethers.Contract(tokenAAddr, ["function balanceOf(address) view returns (uint256)"], provider);
      reserveA = (await tokenA.balanceOf(contractAddress)).toString();
    }
    if (tokenBAddr) {
      const tokenB = new ethers.Contract(tokenBAddr, ["function balanceOf(address) view returns (uint256)"], provider);
      reserveB = (await tokenB.balanceOf(contractAddress)).toString();
    }

    return res.json({ success: Boolean(solved), solved: Boolean(solved), reserveA, reserveB });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`CTFd validator listening on http://0.0.0.0:${PORT}`);
});
