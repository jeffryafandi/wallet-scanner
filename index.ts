import { ethers } from 'ethers';
import { scanWallets } from './scanner.ts';
import { sendToken } from './sender.ts';

const COMMANDS = {
  SCAN: 'scan',
  SEND: 'send',
  HELP: 'help',
};

async function main() {
  const args = process.argv.slice(2);
  const command = args[0]?.toLowerCase();

  console.log('🔍 Ethereum Wallet Scanner\n');

  if (!command || command === COMMANDS.HELP) {
    showHelp();
    return;
  }

  if (command === COMMANDS.SCAN) {
    await handleScan();
  } else if (command === COMMANDS.SEND) {
    await handleSend();
  } else {
    console.error('❌ Unknown command:', command);
    showHelp();
  }
}

async function handleScan() {
  console.log('Enter your mnemonic phrase (12 or 24 words):');
  const mnemonic = await readInput();

  if (!mnemonic || mnemonic.trim().split(/\s+/).length < 12) {
    console.error('❌ Invalid mnemonic phrase. Please provide at least 12 words.');
    return;
  }

  console.log('\nEnter RPC URL (or press Enter for default Ethereum mainnet):');
  const rpcUrl = (await readInput()).trim() || 'https://eth.llamarpc.com';

  console.log('\nEnter start index (default: 0):');
  const startInput = await readInput();
  const startIndex = startInput ? parseInt(startInput) : 0;

  console.log('\nEnter end index (default: 1000):');
  const endInput = await readInput();
  const endIndex = endInput ? parseInt(endInput) : 1000;

  if (isNaN(startIndex) || isNaN(endIndex) || startIndex < 0 || endIndex <= startIndex) {
    console.error('❌ Invalid index range');
    return;
  }

  console.log(`\n🔍 Scanning wallets from index ${startIndex} to ${endIndex}...\n`);

  await scanWallets(mnemonic.trim(), rpcUrl, startIndex, endIndex);
}

async function handleSend() {
  console.log('Enter your mnemonic phrase (12 or 24 words):');
  const mnemonic = await readInput();

  if (!mnemonic || mnemonic.trim().split(/\s+/).length < 12) {
    console.error('❌ Invalid mnemonic phrase. Please provide at least 12 words.');
    return;
  }

  console.log('\nEnter RPC URL (or press Enter for default Ethereum mainnet):');
  const rpcUrl = (await readInput()).trim() || 'https://eth.llamarpc.com';

  console.log('\nEnter wallet index to send FROM:');
  const fromIndexInput = await readInput();
  const fromIndex = parseInt(fromIndexInput);

  if (isNaN(fromIndex) || fromIndex < 0) {
    console.error('❌ Invalid wallet index');
    return;
  }

  console.log('\nEnter recipient address:');
  const toAddress = (await readInput()).trim();

  if (!ethers.isAddress(toAddress)) {
    console.error('❌ Invalid recipient address');
    return;
  }

  console.log('\nEnter token contract address (or press Enter for ETH):');
  const tokenAddress = (await readInput()).trim();

  console.log('\nEnter amount to send:');
  const amountInput = await readInput();

  if (!amountInput || isNaN(parseFloat(amountInput))) {
    console.error('❌ Invalid amount');
    return;
  }

  console.log('\n💸 Sending transaction...\n');

  await sendToken(
    mnemonic.trim(),
    rpcUrl,
    fromIndex,
    toAddress,
    amountInput,
    tokenAddress || null
  );
}

function showHelp() {
  console.log(`
Usage:
  bun run index.ts <command>

Commands:
  scan    Scan wallets from index 0-1000 for balances
  send    Send tokens from a specific wallet index
  help    Show this help message

Examples:
  bun run index.ts scan
  bun run index.ts send
`);
}

async function readInput(): Promise<string> {
  return new Promise((resolve) => {
    process.stdin.once('data', (data) => {
      resolve(data.toString().trim());
    });
  });
}

main().catch(console.error);