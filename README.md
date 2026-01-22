# 🔍 Ethereum Wallet Scanner

A powerful CLI tool built with Bun and ethers.js to scan multiple HD wallet addresses derived from a mnemonic phrase and check for ETH and ERC-20 token balances.

## ✨ Features

- 🔐 **HD Wallet Support**: Derive wallets from a mnemonic phrase (BIP-44 standard)
- 💰 **Balance Scanning**: Check ETH and popular ERC-20 token balances across multiple wallet indexes (0-1000)
- 🚀 **Fast Scanning**: Efficiently scans wallets with progress tracking
- 💸 **Token Transfer**: Send ETH or ERC-20 tokens from any wallet index
- ⛽ **Gas Estimation**: Automatic gas estimation before sending transactions
- 🎯 **Common Tokens**: Pre-configured to check popular tokens (USDT, USDC, DAI, WBTC, LINK, etc.)

## 📋 Prerequisites

- [Bun](https://bun.sh/) installed on your system
- A valid Ethereum mnemonic phrase (12 or 24 words)
- RPC endpoint (uses free public RPC by default)

## 🚀 Installation

1. Clone or navigate to the project directory:
```bash
cd wallet-scanner
```

2. Install dependencies:
```bash
bun install
```

## 💻 Usage

### Scan Wallets for Balances

Scan wallet indexes from 0 to 1000 for any ETH or token balances:

```bash
bun run index.ts scan
```

You'll be prompted to enter:
- Your mnemonic phrase (12 or 24 words)
- RPC URL (press Enter for default)
- Start index (default: 0)
- End index (default: 1000)

**Example output:**
```
🔍 Scanning wallets from index 0 to 1000...

💰 Found balance at index 5!
   Address: 0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb
   ETH: 0.5
   Tokens:
     - USDT: 100.0
     - USDC: 50.0

📋 SCAN SUMMARY
============================================================
Total wallets scanned: 1000
Wallets with balance: 1
```

### Send Tokens

Send ETH or ERC-20 tokens from a specific wallet index:

```bash
bun run index.ts send
```

You'll be prompted to enter:
- Your mnemonic phrase
- RPC URL (press Enter for default)
- Wallet index to send FROM
- Recipient address
- Token contract address (press Enter for ETH)
- Amount to send

**Example - Sending ETH:**
```
💎 Sending ETH...
   Your balance: 1.5 ETH
   Amount to send: 0.1 ETH
   Recipient: 0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb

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

## 🪙 Supported Tokens

The scanner automatically checks for these popular ERC-20 tokens:

- **USDT** (Tether)
- **USDC** (USD Coin)
- **DAI** (Dai Stablecoin)
- **WBTC** (Wrapped Bitcoin)
- **LINK** (Chainlink)
- **MATIC** (Polygon)
- **UNI** (Uniswap)
- **SHIB** (Shiba Inu)

You can easily add more tokens by editing the `COMMON_TOKENS` array in `scanner.ts`.

## 🔧 Configuration

### Custom RPC Endpoint

By default, the app uses a free public RPC endpoint. For better performance and reliability, you can use:

- **Infura**: `https://mainnet.infura.io/v3/YOUR_PROJECT_ID`
- **Alchemy**: `https://eth-mainnet.g.alchemy.com/v2/YOUR_API_KEY`
- **QuickNode**: Your QuickNode endpoint URL

### Adding Custom Tokens

Edit `scanner.ts` and add tokens to the `COMMON_TOKENS` array:

```typescript
const COMMON_TOKENS = [
  { address: '0x...', symbol: 'TOKEN' },
  // Add your tokens here
];
```

## 🔒 Security Notes

⚠️ **IMPORTANT SECURITY WARNINGS:**

1. **Never share your mnemonic phrase** with anyone
2. **Never commit your mnemonic** to version control
3. **Use testnets first** before scanning mainnet wallets
4. **Verify recipient addresses** carefully before sending tokens
5. **Keep your private keys secure** - this tool derives private keys in memory
6. **Use a dedicated RPC endpoint** for production use to avoid rate limiting

## 🧪 Testing

To test on a testnet (e.g., Sepolia):

1. Get testnet ETH from a faucet
2. Use testnet RPC URL when prompted:
   - Sepolia: `https://rpc.sepolia.org`
   - Goerli: `https://goerli.infura.io/v3/YOUR_PROJECT_ID`

## 📁 Project Structure

```
wallet-scanner/
├── index.ts          # Main CLI entry point
├── scanner.ts        # Wallet scanning logic
├── sender.ts         # Token sending logic
├── package.json      # Dependencies
├── tsconfig.json     # TypeScript config
└── README.md         # This file
```

## 🛠️ Technical Details

- **HD Derivation Path**: `m/44'/60'/0'/0/{index}` (BIP-44 standard for Ethereum)
- **Network**: Ethereum Mainnet (configurable)
- **Library**: ethers.js v6
- **Runtime**: Bun

## 📝 License

MIT

## 🤝 Contributing

Feel free to submit issues or pull requests!

## ⚡ Performance Tips

1. **Use a paid RPC provider** for faster scanning (Infura, Alchemy, QuickNode)
2. **Reduce the scan range** if you know approximately which indexes to check
3. **Run on a stable internet connection** to avoid timeouts
4. **Consider rate limits** - some free RPC providers have strict limits

## 🆘 Troubleshooting

**"Failed to connect to RPC endpoint"**
- Check your internet connection
- Try a different RPC URL
- Verify the RPC endpoint is working

**"Insufficient ETH for gas"**
- Make sure the wallet has enough ETH to cover transaction fees
- Check current gas prices on Etherscan

**"Invalid mnemonic phrase"**
- Ensure you're entering the complete phrase
- Check for typos
- Verify it's a valid BIP-39 mnemonic

## 📞 Support

For issues or questions, please open an issue on GitHub.

---

**Built with ❤️ using Bun and ethers.js**
