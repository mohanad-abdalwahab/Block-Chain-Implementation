/*
 * simple blockchain demo from scratch
*/

const crypto = require("crypto");   // استدعاء لمكتبة التشفير لحساب ال SHA-256

function sha256(input) {            //SHA FUN.
  return crypto.createHash("sha256").update(input).digest("hex");
}

/* STEP 1: 
   Block Structure 
*/

class Block {                           //تم تعريف ال block
  constructor(index, timestamp, transactions, previousHash = "") {
    this.index = index;                 // رقم البلوك داخل ال blockchain لمعرفة ترتيب البلوكات
    this.timestamp = timestamp;         // وقت انشائه
    this.transactions = transactions;   // البيانات الموجودة داخله
    this.previousHash = previousHash;   // هاش البلوك السابق له ليتم الربط عن طريقه وتطبيق فكرة البلوكشين
    this.nonce = 0;
    this.hash = this.calculateHash();   // current hash
  }

/* STEP 2: 
   Cryptographic hashing (e.g., SHA-256)
    حساب الهاش داخل كل بلوك بناء على رقم البلوك ووقت الانشاء
    وهاش البلوك السابق
*/
  calculateHash() {                  
    const payload =
      this.index +
      "|" +
      this.timestamp +
      "|" +
      JSON.stringify(this.transactions) +
      "|" +
      this.previousHash +
      "|" +
      this.nonce;

    return sha256(payload);
  }

/* STEP 4:
        A basic Proof of Work mechanism
*/
  mineBlock(difficulty) {
    const targetPrefix = "0".repeat(difficulty);

    while (this.hash.substring(0, difficulty) !== targetPrefix) {
      this.nonce++;
      this.hash = this.calculateHash();
    }

    console.log(`Block ${this.index} mined! nonce=${this.nonce} hash=${this.hash}`);
    }
}


/* STEP 3: 
   Blockchain Structure
*/

class Blockchain {
  constructor(difficulty = 3) {
    this.difficulty = difficulty;                     // mining difficulty
    this.chain = [this.createGenesisBlock()];         // قاعده بيانات للبلوكشين
    this.pendingTransactions = [];                    // (5) transaction pool
  }

  createGenesisBlock() {                              // اول بلوك Genesis: first block, previousHash fixed
    return new Block(
      0,
      Date.now(),
      [{ from: "network", to: "genesis", amount: 0 }],
      "0"
    );

  }

  getLatestBlock() {                                // معرفة اخر بلوك في البلوكشين
    return this.chain[this.chain.length - 1];
  }

/* STEP 5: 
        Adding transactions
*/
  addTransaction(from, to, amount) {
    if (!from || !to) throw new Error("Transaction must have from and to");
    if (typeof amount !== "number" || amount <= 0)
      throw new Error("Transaction amount must be a positive number");

    this.pendingTransactions.push({ from, to, amount });
  }

//   (4) + (5) + (3)

  // Mine pending transactions into a new block 
  minePendingTransactions() {
    if (this.pendingTransactions.length === 0) {
      throw new Error("No pending transactions to mine");
    }

    const newBlock = new Block(
      this.getLatestBlock().index + 1,
      Date.now(),
      this.pendingTransactions,
      this.getLatestBlock().hash
    );


    newBlock.mineBlock(this.difficulty);                // Proof of Work happens here
 
    this.chain.push(newBlock);                          // اضافة بلوك جديد
    this.pendingTransactions = [];                      // clear pending transactions 
  }

 
  isChainValid() {                                      // Blockchain Validation
    for (let i = 1; i < this.chain.length; i++) {
      const current = this.chain[i];
      const previous = this.chain[i - 1];

      if (current.hash !== current.calculateHash()) {    // Check current hash integrity
        return false;
      }

      if (current.previousHash !== previous.hash) {      // Check correct linking to previous hash
        return false;
      }

      const targetPrefix = "0".repeat(this.difficulty);   // Check PoW condition is still satisfied
      if (current.hash.substring(0, this.difficulty) !== targetPrefix) {
        return false;
      }
    }
    return true;
  }

  printChain() {                                          // Optional helper for debugging
    console.log(JSON.stringify(this.chain, null, 2));
  }
}

// DEMO / OUTPUT (for screenshot)

(function demo() {
  console.log("simple blockchain demo from scratch");

  const savcoin = new Blockchain(3);
  console.log("Difficulty:", savcoin.difficulty);
  console.log("First block hash:", savcoin.getLatestBlock().hash);
  console.log("");

  console.log("Adding transactions...");
  savcoin.addTransaction("Ahmad", "Ali", 10);
  savcoin.addTransaction("Ali", "Hamad", 4.5);

  console.log("Mining block with pending transactions...");
  savcoin.minePendingTransactions();
  console.log("");

  console.log("Transactions inside First Block :");
  console.log(JSON.stringify(savcoin.chain[1].transactions, null, 2));
  console.log("");

  console.log("Chain valid?", savcoin.isChainValid());
  console.log("");

  console.log("Adding more transactions...");
  savcoin.addTransaction("Amna", "Dina", 1.25);

  console.log("Mining next block...");
  savcoin.minePendingTransactions();
  console.log("");

  console.log("Chain valid?", savcoin.isChainValid());
  console.log("");

  console.log("Tampering with First Block (changing amount 10 -> 999)...");
  savcoin.chain[1].transactions[0].amount = 999;

  console.log("Chain valid after tampering?", savcoin.isChainValid());
  console.log("");

  
})();
