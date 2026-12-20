#!/usr/bin/env bash
set +x
set -euo pipefail
cd "$(dirname "$0")/../contracts/leaderboard"
export PATH="$HOME/.cargo/bin:$HOME/.local/bin:$PATH"
stellar contract build --locked --out-dir target
# Keep the seed out of the command line, repository and CLI identity store.
while IFS='=' read -r name value; do
  if [[ "$name" == DEPLOYER ]]; then
    [[ "$value" =~ ^S[A-Z2-7]{55}$ ]] || exit 1
    STELLAR_ACCOUNT="$value" stellar contract deploy --network testnet \
      --wasm target/leaderboard.wasm
    exit 0
  fi
done < "$HOME/.config/stellarorbit/.env"
echo 'Missing deployer. Run npm run setup:testnet first.' >&2
exit 1
