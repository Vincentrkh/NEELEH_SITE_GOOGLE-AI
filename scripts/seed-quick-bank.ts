import { ensureQuickBankSeeded } from "../src/lib/quick-bank-sync";

async function main() {
  await ensureQuickBankSeeded();
  console.log("[seed-quick-bank] Quick Bank sources and items seeded successfully.");
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error("[seed-quick-bank] Failed:", err);
    process.exit(1);
  });
