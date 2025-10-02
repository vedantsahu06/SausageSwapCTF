import "@nomiclabs/hardhat-ethers";
import dotenv from "dotenv";

dotenv.config();

const RPC_URL = process.env.RPC_URL || "http://127.0.0.1:8545";
const CHAIN_ID = process.env.CHAIN_ID ? Number(process.env.CHAIN_ID) : 31337;
const PRIVATE_KEY = process.env.PRIVATE_KEY || undefined;

export default {
  solidity: "0.8.18",
  networks: {
    localhost: {
      url: RPC_URL,
      chainId: CHAIN_ID,
      // optionally provide a single private key (hex string with 0x...)
      accounts: PRIVATE_KEY ? [PRIVATE_KEY] : undefined
    }
  }
};
