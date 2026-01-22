import { ethers } from 'ethers';

// ERC-20 ABI for transfers
const ERC20_ABI = [
  'function transfer(address to, uint256 amount) returns (bool)',
  'function balanceOf(address owner) view returns (uint256)',
  'function decimals() view returns (uint8)',
  'function symbol() view returns (string)',
];

export async function sendToken(
  mnemonic: string,
  rpcUrl: string,
  fromIndex: number,
  toAddress: string,
  amount: string,
  tokenAddress: string | null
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
      await provider.getBlockNumber();
      console.log('✅ Connected to Ethereum network\n');
    } catch (error) {
      throw new Error('Failed to connect to RPC endpoint');
    }

    // Derive wallet from mnemonic
    const hdNode = ethers.HDNodeWallet.fromMnemonic(
      ethers.Mnemonic.fromPhrase(mnemonic),
      `m/44'/60'/0'/0/${fromIndex}`
    );
    
    const wallet = hdNode.connect(provider);
    console.log(`📤 Sending from wallet at index ${fromIndex}`);
    console.log(`   Address: ${wallet.address}\n`);

    let tx;

    if (tokenAddress) {
      // Send ERC-20 token
      console.log(`🪙 Sending ERC-20 token...`);
      console.log(`   Token: ${tokenAddress}`);
      
      const tokenContract = new ethers.Contract(tokenAddress, ERC20_ABI, wallet);
      
      // Get token info
      const symbol = await tokenContract.symbol();
      const decimals = await tokenContract.decimals();
      const balance = await tokenContract.balanceOf(wallet.address);
      
      console.log(`   Symbol: ${symbol}`);
      console.log(`   Your balance: ${ethers.formatUnits(balance, decimals)} ${symbol}`);
      
      // Parse amount
      const amountInWei = ethers.parseUnits(amount, decimals);
      
      if (amountInWei > balance) {
        throw new Error('Insufficient token balance');
      }
      
      console.log(`   Amount to send: ${amount} ${symbol}`);
      console.log(`   Recipient: ${toAddress}\n`);
      
      // Estimate gas
      console.log('⛽ Estimating gas...');
      const gasEstimate = await tokenContract.transfer!.estimateGas(toAddress, amountInWei);
      const feeData = await provider.getFeeData();
      const gasPrice = feeData.gasPrice || ethers.parseUnits('20', 'gwei');
      const estimatedCost = gasEstimate * gasPrice;
      
      console.log(`   Estimated gas: ${gasEstimate.toString()}`);
      console.log(`   Gas price: ${ethers.formatUnits(gasPrice, 'gwei')} gwei`);
      console.log(`   Estimated cost: ${ethers.formatEther(estimatedCost)} ETH\n`);
      
      // Check ETH balance for gas
      const ethBalance = await provider.getBalance(wallet.address);
      if (ethBalance < estimatedCost) {
        throw new Error(`Insufficient ETH for gas. Need ${ethers.formatEther(estimatedCost)} ETH`);
      }
      
      // Send transaction
      console.log('📡 Broadcasting transaction...');
      tx = await tokenContract.transfer!(toAddress, amountInWei);
      
    } else {
      // Send ETH
      console.log(`💎 Sending ETH...`);
      
      const ethBalance = await provider.getBalance(wallet.address);
      console.log(`   Your balance: ${ethers.formatEther(ethBalance)} ETH`);
      
      const amountInWei = ethers.parseEther(amount);
      
      if (amountInWei > ethBalance) {
        throw new Error('Insufficient ETH balance');
      }
      
      console.log(`   Amount to send: ${amount} ETH`);
      console.log(`   Recipient: ${toAddress}\n`);
      
      // Estimate gas
      console.log('⛽ Estimating gas...');
      const feeData = await provider.getFeeData();
      const gasPrice = feeData.gasPrice || ethers.parseUnits('20', 'gwei');
      const gasLimit = 21000n; // Standard ETH transfer
      const estimatedCost = gasLimit * gasPrice;
      
      console.log(`   Gas limit: ${gasLimit.toString()}`);
      console.log(`   Gas price: ${ethers.formatUnits(gasPrice, 'gwei')} gwei`);
      console.log(`   Estimated cost: ${ethers.formatEther(estimatedCost)} ETH\n`);
      
      // Check if we have enough for amount + gas
      if (amountInWei + estimatedCost > ethBalance) {
        throw new Error(
          `Insufficient ETH for amount + gas. Need ${ethers.formatEther(amountInWei + estimatedCost)} ETH`
        );
      }
      
      // Send transaction
      console.log('📡 Broadcasting transaction...');
      tx = await wallet.sendTransaction({
        to: toAddress,
        value: amountInWei,
      });
    }

    console.log(`✅ Transaction sent!`);
    console.log(`   Hash: ${tx.hash}\n`);
    
    console.log('⏳ Waiting for confirmation...');
    const receipt = await tx.wait();
    
    if (receipt && receipt.status === 1) {
      console.log('\n✅ Transaction confirmed!');
      console.log(`   Block: ${receipt.blockNumber}`);
      console.log(`   Gas used: ${receipt.gasUsed.toString()}`);
      console.log(`   Transaction hash: ${receipt.hash}`);
    } else {
      console.log('\n❌ Transaction failed');
    }

  } catch (error) {
    console.error('\n❌ Error sending transaction:', error instanceof Error ? error.message : error);
    throw error;
  }
}
