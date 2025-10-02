# UltraDEX CTF — README

This repository contains the UltraDEX CTF challenge: a minimal DEX (`UltraDEXCTF`) and an ERC20 token (`UltraToken`). The project includes tests, a CLI verifier, and an example exploit script (`solution.js`) demonstrating the tiny-token drain technique used by attackers in this challenge.

## Goals
- Provide a challenge that demonstrates a malicious-token drain against a naive linear-pricing DEX.
- Provide reproducible tests and an exploit script for writeups.

## Prerequisites
- Node.js (v16+ recommended)
- npm
- Hardhat (installed as a dev dependency in `package.json`)

## Install
Open PowerShell in the repository root and run:

```powershell
npm install --legacy-peer-deps --no-audit --no-fund
```

## Compile & Test
Compile and run the test suite (includes the exploit test):

```powershell
npx hardhat test
```

All tests should pass. The test suite contains:
- `test/ultradex-test.js` — baseline tests used to validate correct contract behavior.
- `test/attacker-exploit.test.js` — demonstrates the attacker draining the DEX with malicious tokens and revealing the flag.

## Running a local node and deploying
Start a local Hardhat node:

```powershell
npx hardhat node
```

Then in another shell deploy to the local node (example deploy script provided under `scripts/`):

```powershell
npx hardhat run --network localhost scripts/deploy.js
```

Note the addresses printed by the deploy script — you'll need the DEX address for the exploit script.

## Exploit script (solution.js)
`solution.js` is an ESM script that demonstrates an attacker-only exploit. It performs these actions:

1. Connects to the local test environment signer (attacker).
2. Deploys two attacker-controlled ERC20 tokens with a large supply.
3. Transfers exactly `1` (wei) of each malicious token into the DEX's reserve to create `reserveIn = 1`.
4. Swaps `1` wei of malicious token for the target token reserve, draining the reserve via the linear pricing formula.
5. Calls `tryRevealFlag()` to mark the challenge solved.

Usage (PowerShell):

```powershell
# After deploying the DEX locally and capturing the DEX address
node --input-type=module solution.js <DEX_ADDRESS>

# Example
node --input-type=module solution.js 0xYourDexAddressHere
```

Notes:
- `solution.js` is written for local Hardhat environments; teams given only an RPC URL and DEX address can use an account with funds to run the same technique.
- The attack works because the DEX uses linear pricing amountOut = amountIn * reserveOut / reserveIn. By setting `reserveIn = 1`, an attacker gets almost the entire `reserveOut` for `amountIn = 1`.

## CLI verifier
There is a simple checker script `scripts/check_solved.js` that connects to an RPC URL and checks the DEX's `solved` flag. Example usage:

```powershell
# node --input-type=module scripts/check_solved.js <RPC_URL> <DEX_ADDRESS>
node --input-type=module scripts/check_solved.js http://127.0.0.1:8545 0xYourDexAddressHere
```

The script prints JSON with fields `solved`, `reserveA`, and `reserveB` and returns exit codes:
- `0` -> solved
- `2` -> not solved
- `3` -> error

## Environment (.env)
You can configure the RPC URL and deployer/private key via `.env`. A template is provided as `.env.example`:

- `RPC_URL` — JSON-RPC endpoint (default `http://127.0.0.1:8545`)
- `CHAIN_ID` — chain ID for the network
- `PRIVATE_KEY` — optional deployer private key for deterministic deployments

Copy `.env.example` to `.env` and edit values as needed for custom runs.

## For challenge authors
- If you want teams to be able to solve the challenge without the deployer key, this contract already supports attacker-controlled token swaps. Teams only need a funded attacker account and the DEX address.
- If you want to harden the contract, consider:
  - Disallowing arbitrary token addresses in `swap` (only accept the known token pair), or
  - Switching to AMM invariant-based pricing (x*y=k) with proper fee math.

## Security
- Do not deploy the vulnerable contract to public mainnets. This intentionally has weaknesses for CTF learning.

## Contact
If you want a writeup-ready explanation or a short diagram for your CTF description, I can add it to this README.
# UltraDEX CTF (Minimal)

## Install
```bash
npm install
Run local blockchain
bash
Copy code
npx hardhat node
Deploy contracts
bash
Copy code
npm run deploy
This deploys TokenA, TokenB, and UltraDEXCTF with reserves.

Verify solve
bash
Copy code
node verify.js <contractAddress>