import { ethers } from 'ethers';

interface WalletInfo {
  index: number;
  address: string;
  ethBalance: string;
  tokens: TokenBalance[];
}

interface TokenBalance {
  symbol: string;
  name: string;
  address: string;
  balance: string;
  decimals: number;
}

// ERC-20 ABI for balance and token info
const ERC20_ABI = [
  'function balanceOf(address owner) view returns (uint256)',
  'function decimals() view returns (uint8)',
  'function symbol() view returns (string)',
  'function name() view returns (string)',
];

// Common ERC-20 tokens on Ethereum (you can expand this list)
const COMMON_TOKENS = [
  { address: '0xdAC17F958D2ee523a2206206994597C13D831ec7', symbol: 'USDT' }, // Tether
  { address: '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48', symbol: 'USDC' }, // USD Coin
];

// Helper function to add delay
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

// Helper function to process a single wallet
async function checkWallet(
  provider: ethers.JsonRpcProvider,
  mnemonic: string,
  index: number
): Promise<WalletInfo | null> {
  try {
    const wallet = ethers.HDNodeWallet.fromMnemonic(
      ethers.Mnemonic.fromPhrase(mnemonic),
      `m/44'/60'/0'/0/${index}`
    );

    const address = wallet.address;

    // Check transaction count AND balance in parallel
    const [txCount, ethBalance] = await Promise.all([
      provider.getTransactionCount(address),
      provider.getBalance(address)
    ]);
    
    const ethBalanceFormatted = ethers.formatEther(ethBalance);

    // ALWAYS check token balances for every wallet
    // This catches wallets that only received tokens (no ETH, no outgoing txs)
    const tokens: TokenBalance[] = [];

    for (const token of COMMON_TOKENS) {
      try {
        const tokenContract = new ethers.Contract(token.address, ERC20_ABI, provider);
        const balance = await tokenContract.balanceOf(address) as bigint;

        if (balance > 0n) {
          const decimals = await tokenContract.decimals() as number;
          const symbol = await tokenContract.symbol() as string;
          const name = await tokenContract.name() as string;

          tokens.push({
            symbol,
            name,
            address: token.address,
            balance: ethers.formatUnits(balance, decimals),
            decimals,
          });
        }
      } catch (error) {
        // Skip tokens that fail to load
        continue;
      }
    }

    // Return wallet if it has ANY activity: transactions, ETH, or tokens
    if (txCount > 0 || ethBalance > 0n || tokens.length > 0) {
      return {
        index,
        address,
        ethBalance: ethBalanceFormatted,
        tokens,
      };
    }

    return null; // No activity at all
  } catch (error) {
    console.error(`⚠️  Error checking wallet ${index}: ${error instanceof Error ? error.message : 'Unknown error'}`);
    return null;
  }
}

export async function scanWallets(
  mnemonic: string,
  rpcUrl: string,
  startIndex: number,
  endIndex: number
): Promise<void> {
  try {
    // Validate mnemonic
    if (!ethers.Mnemonic.isValidMnemonic(mnemonic)) {
      throw new Error('Invalid mnemonic phrase');
    }

    // Connect to provider
    const provider = new ethers.JsonRpcProvider(rpcUrl);

    // Test connection
    try {
      const blockNumber = await provider.getBlockNumber();
      console.log('✅ Connected to Ethereum network');
      console.log(`   Current block: ${blockNumber}\n`);
    } catch (error) {
      throw new Error('Failed to connect to RPC endpoint');
    }

    const walletsWithActivity: WalletInfo[] = [];
    const totalToScan = endIndex - startIndex;

    // Concurrent scanning settings
    const BATCH_SIZE = 20; // Process 20 wallets at a time
    const BATCH_DELAY_MS = 100; // Small delay between batches to avoid overwhelming RPC

    console.log('🔍 Scanning method: Concurrent transaction history check');
    console.log(`📊 Scanning ${totalToScan} wallets in batches of ${BATCH_SIZE}...`);
    console.log(`⚡ Using parallel processing for maximum speed!\n`);

    // Process wallets in batches
    for (let batchStart = startIndex; batchStart < endIndex; batchStart += BATCH_SIZE) {
      const batchEnd = Math.min(batchStart + BATCH_SIZE, endIndex);
      const batchIndexes = Array.from({ length: batchEnd - batchStart }, (_, i) => batchStart + i);

      // Show progress
      const scannedCount = batchStart - startIndex;
      const percentage = ((scannedCount / totalToScan) * 100).toFixed(1);
      console.log(`📊 Progress: ${scannedCount}/${totalToScan} (${percentage}%) - Batch ${Math.floor(scannedCount / BATCH_SIZE) + 1}/${Math.ceil(totalToScan / BATCH_SIZE)}`);

      // Process batch concurrently
      const batchPromises = batchIndexes.map(index =>
        checkWallet(provider, mnemonic, index)
      );

      const batchResults = await Promise.all(batchPromises);

      // Collect results
      for (const result of batchResults) {
        if (result) {
          walletsWithActivity.push(result);

          console.log(`\n🔍 Found activity at index ${result.index}!`);
          console.log(`   Address: ${result.address}`);
          console.log(`   ETH Balance: ${result.ethBalance}`);
          if (result.tokens.length > 0) {
            console.log(`   Tokens:`);
            result.tokens.forEach(token => {
              console.log(`     - ${token.symbol}: ${token.balance}`);
            });
          } else {
            console.log(`   No tokens found`);
          }
        }
      }

      // Small delay between batches
      if (batchEnd < endIndex) {
        await delay(BATCH_DELAY_MS);
      }
    }

    // Final progress
    console.log(`📊 Progress: ${totalToScan}/${totalToScan} (100.0%) - Complete!\n`);

    // Summary
    console.log('\n' + '='.repeat(60));
    console.log('📋 SCAN SUMMARY');
    console.log('='.repeat(60));
    console.log(`Total wallets scanned: ${totalToScan}`);
    console.log(`Wallets with activity: ${walletsWithActivity.length}\n`);

    if (walletsWithActivity.length > 0) {
      console.log('Wallets with activity:');
      walletsWithActivity.forEach(wallet => {
        console.log(`\nIndex ${wallet.index}: ${wallet.address}`);
        if (parseFloat(wallet.ethBalance) > 0) {
          console.log(`  ETH: ${wallet.ethBalance}`);
        }
        wallet.tokens.forEach(token => {
          console.log(`  ${token.symbol}: ${token.balance}`);
        });
      });
    } else {
      console.log('No wallets with activity found.');
    }

    console.log('\n' + '='.repeat(60));

  } catch (error) {
    console.error('❌ Error during scan:', error instanceof Error ? error.message : error);
    throw error;
  }
}
