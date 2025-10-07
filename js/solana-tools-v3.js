import {
  Connection,
  PublicKey,
  clusterApiUrl
} from "https://cdn.jsdelivr.net/npm/@solana/web3.js@1.77.2/lib/index.iife.min.js";

import {
  getAssociatedTokenAddress,
  getAccount,
} from "https://cdn.jsdelivr.net/npm/@solana/spl-token@0.3.8/+esm";

const DCK_TOKEN_MINT = new PublicKey("4ZFV8egRKUNDdKniESQYD8vSMPA5GFBdqq1S6sHb7RSo");
const DCK_TOKEN_DECIMALS = 6;

const connectBtn = document.getElementById("connectPhantom");
const addressEl = document.getElementById("solanaAddress");
const balanceEl = document.getElementById("dckSolBalance");
const usdEl = document.getElementById("solanaUsdValue");
const holderEl = document.getElementById("solanaHolderStatus");
const gatedSection = document.getElementById("gated-section");

const connection = new Connection(clusterApiUrl("mainnet-beta"), "confirmed");

async function fetchLivePrice() {
  try {
    const res = await fetch("https://quote-api.jup.ag/v6/price?ids=4ZFV8egRKUNDdKniESQYD8vSMPA5GFBdqq1S6sHb7RSo");
    const data = await res.json();
    return data.data["4ZFV8egRKUNDdKniESQYD8vSMPA5GFBdqq1S6sHb7RSo"].price;
  } catch (e) {
    console.error("Price fetch failed", e);
    return 0.005;
  }
}

connectBtn.addEventListener("click", async () => {
  if (!window.solana || !window.solana.isPhantom) {
    alert("Phantom wallet not found.");
    return;
  }

  try {
    const resp = await window.solana.connect();
    const wallet = resp.publicKey;
    addressEl.innerText = `Wallet: ${wallet.toString()}`;

    const ata = await getAssociatedTokenAddress(DCK_TOKEN_MINT, wallet);
    const tokenAccount = await getAccount(connection, ata);
    const rawBalance = tokenAccount.amount;
    const dckBalance = rawBalance / (10 ** DCK_TOKEN_DECIMALS);
    balanceEl.innerText = `DCK$ Balance: ${dckBalance.toFixed(2)}`;

    const livePrice = await fetchLivePrice();
    const usdValue = dckBalance * livePrice;
    usdEl.innerText = `USD Value: $${usdValue.toFixed(2)}`;

    if (usdValue >= 50) {
      holderEl.innerHTML = `✅ Welcome holder! You have $${usdValue.toFixed(2)} in DCK$`;
      holderEl.style.color = "#00ff99";
      gatedSection.classList.remove("hidden");
    } else {
      holderEl.innerHTML = `🔒 You need $50+ in DCK$. You have $${usdValue.toFixed(2)}`;
      holderEl.style.color = "#ff6666";
      gatedSection.classList.add("hidden");
    }

  } catch (err) {
    console.error(err);
    alert("Something went wrong.");
  }
});
