// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/security/ReentrancyGuard.sol";

contract UltraToken is ERC20 {
    constructor(string memory name, string memory symbol, uint256 supply) ERC20(name, symbol) {
        _mint(msg.sender, supply);
    }
}

contract UltraDEXCTF is Ownable, ReentrancyGuard {
    IERC20 public tokenA;
    IERC20 public tokenB;

    uint256 public totalLiquidity;
    mapping(address => uint256) public liquidity;

    bool private fragileLocked;
    bool public solved;

    event FlagRevealed(address indexed by);

    constructor(address _tokenA, address _tokenB) {
        tokenA = IERC20(_tokenA);
        tokenB = IERC20(_tokenB);
        totalLiquidity = 0;
        solved = false;
    }

    modifier fragileLock() {
        require(!fragileLocked, "Already locked");
        fragileLocked = true;
        _;
        fragileLocked = false;
    }

    // ---- vulnerable functions ----
    function addLiquidity(uint256 amountA, uint256 amountB) external {
        tokenA.transferFrom(msg.sender, address(this), amountA);
        tokenB.transferFrom(msg.sender, address(this), amountB);
        uint256 liquidityMinted = amountA + amountB; 
        liquidity[msg.sender] += liquidityMinted;
        totalLiquidity += liquidityMinted;
    }

    function removeLiquidity(uint256 shares) external {
        require(totalLiquidity > 0, "empty");
        uint256 reserveA = tokenA.balanceOf(address(this));
        uint256 reserveB = tokenB.balanceOf(address(this));
        uint256 amountA = (shares * reserveA) / totalLiquidity;
        uint256 amountB = (shares * reserveB) / totalLiquidity;
        liquidity[msg.sender] -= shares;
        totalLiquidity -= shares;
        tokenA.transfer(msg.sender, amountA);
        tokenB.transfer(msg.sender, amountB);
    }

    function getPrice(address from, address to, uint256 amountIn) public view returns (uint256) {
        uint256 reserveIn = IERC20(from).balanceOf(address(this));
        uint256 reserveOut = IERC20(to).balanceOf(address(this));
        if (reserveIn == 0) return 0;
        return (amountIn * reserveOut) / reserveIn; // vuln: linear pricing
    }

    function swap(address from, address to, uint256 amountIn) external fragileLock nonReentrant {
        uint256 amountOut = getPrice(from, to, amountIn);
        IERC20(from).transferFrom(msg.sender, address(this), amountIn);
        IERC20(to).approve(address(this), amountOut);
        IERC20(to).transferFrom(address(this), msg.sender, amountOut); // vuln
    }

    // ---- CTF check ----
    function tryRevealFlag() external {
        if (tokenA.balanceOf(address(this)) < 100 && tokenB.balanceOf(address(this)) < 100) {
            solved = true;
            emit FlagRevealed(msg.sender);
        }
    }
}
