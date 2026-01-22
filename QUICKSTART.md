# Quick Start Guide

## 🚀 Getting Started

### 1. Install Dependencies
```bash
bun install
```

### 2. Scan Wallets

To scan wallets from index 0 to 1000:

```bash
bun run scan
```

Or use the full command:
```bash
bun run index.ts scan
```

**You'll be prompted for:**
- Mnemonic phrase (12 or 24 words)
- RPC URL (press Enter for default: https://eth.llamarpc.com)
- Start index (default: 0)
- End index (default: 1000)

### 3. Send Tokens

To send ETH or ERC-20 tokens:

```bash
bun run send
```

Or use the full command:
```bash
bun run index.ts send
```

**You'll be prompted for:**
- Mnemonic phrase
- RPC URL (press Enter for default)
- Wallet index to send FROM
- Recipient address
- Token contract address (press Enter for ETH)
- Amount to send

## 📝 Examples

### Example 1: Scan Wallets
```bash
$ bun run scan

Enter your mnemonic phrase (12 or 24 words):
> word1 word2 word3 ... word12

Enter RPC URL (or press Enter for default Ethereum mainnet):
> [press Enter]

Enter start index (default: 0):
> 0

Enter end index (default: 1000):
> 100

🔍 Scanning wallets from index 0 to 100...
✅ Connected to Ethereum network

📊 Progress: 1/100 wallets scanned...
📊 Progress: 50/100 wallets scanned...

💰 Found balance at index 5!
   Address: 0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb
   ETH: 0.5
   Tokens:
     - USDT: 100.0
```

### Example 2: Send ETH
```bash
$ bun run send

Enter your mnemonic phrase (12 or 24 words):
> word1 word2 word3 ... word12

Enter RPC URL (or press Enter for default Ethereum mainnet):
> [press Enter]

Enter wallet index to send FROM:
> 5

Enter recipient address:
> 0x1234567890123456789012345678901234567890

Enter token contract address (or press Enter for ETH):
> [press Enter]

Enter amount to send:
> 0.1

💸 Sending transaction...
📤 Sending from wallet at index 5
   Address: 0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb

💎 Sending ETH...
   Your balance: 0.5 ETH
   Amount to send: 0.1 ETH
   Recipient: 0x1234567890123456789012345678901234567890

⛽ Estimating gas...
   Gas limit: 21000
   Gas price: 20 gwei
   Estimated cost: 0.00042 ETH

📡 Broadcasting transaction...
✅ Transaction sent!
   Hash: 0x123...

⏳ Waiting for confirmation...
✅ Transaction confirmed!
```

### Example 3: Send ERC-20 Token (USDT)
```bash
$ bun run send

Enter wallet index to send FROM:
> 5

Enter recipient address:
> 0x1234567890123456789012345678901234567890

Enter token contract address (or press Enter for ETH):
> 0xdAC17F958D2ee523a2206206994597C13D831ec7

Enter amount to send:
> 50

💸 Sending transaction...
🪙 Sending ERC-20 token...
   Token: 0xdAC17F958D2ee523a2206206994597C13D831ec7
   Symbol: USDT
   Your balance: 100.0 USDT
   Amount to send: 50 USDT
   Recipient: 0x1234567890123456789012345678901234567890

⛽ Estimating gas...
   Estimated gas: 65000
   Gas price: 20 gwei
   Estimated cost: 0.0013 ETH

📡 Broadcasting transaction...
✅ Transaction sent!
```

## ⚙️ Configuration

### Using a Custom RPC Provider

For better performance and reliability, use a dedicated RPC provider:

**Infura:**
```
https://mainnet.infura.io/v3/YOUR_PROJECT_ID
```

**Alchemy:**
```
https://eth-mainnet.g.alchemy.com/v2/YOUR_API_KEY
```

**QuickNode:**
```
Your QuickNode endpoint URL
```

### Testing on Testnets

**Sepolia Testnet:**
```
https://rpc.sepolia.org
```

**Goerli Testnet:**
```
https://goerli.infura.io/v3/YOUR_PROJECT_ID
```

Get testnet ETH from faucets:
- Sepolia: https://sepoliafaucet.com/
- Goerli: https://goerlifaucet.com/

## 🔒 Security Best Practices

1. **Never share your mnemonic phrase**
2. **Test on testnets first** before using mainnet
3. **Verify recipient addresses** carefully
4. **Keep your private keys secure**
5. **Use environment variables** for RPC URLs in production

## 🛠️ Troubleshooting

**"Failed to connect to RPC endpoint"**
- Check your internet connection
- Try a different RPC URL
- Verify the RPC endpoint is working

**"Insufficient ETH for gas"**
- Ensure the wallet has enough ETH for transaction fees
- Check current gas prices on Etherscan

**"Invalid mnemonic phrase"**
- Verify you're entering the complete phrase
- Check for typos
- Ensure it's a valid BIP-39 mnemonic

## 📚 Additional Resources

- [Ethers.js Documentation](https://docs.ethers.org/)
- [BIP-44 Standard](https://github.com/bitcoin/bips/blob/master/bip-0044.mediawiki)
- [Ethereum Gas Tracker](https://etherscan.io/gastracker)

## 🆘 Need Help?

If you encounter any issues, please check the main README.md or open an issue on GitHub.
