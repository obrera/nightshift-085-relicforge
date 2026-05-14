import { getCreateV1Instruction } from "@obrera/mpl-core-kit-lib/generated";
import {
  address,
  airdropFactory,
  appendTransactionMessageInstruction,
  createKeyPairSignerFromBytes,
  createSolanaRpc,
  createSolanaRpcSubscriptions,
  createTransactionMessage,
  devnet,
  generateKeyPairSigner,
  getBase58Decoder,
  type KeyPairSigner,
  lamports,
  pipe,
  setTransactionMessageFeePayerSigner,
  setTransactionMessageLifetimeUsingBlockhash,
  signAndSendTransactionMessageWithSigners,
} from "@solana/kit";
import { readFile } from "node:fs/promises";

const rpcUrl = "https://api.devnet.solana.com";
const wsUrl = "wss://api.devnet.solana.com";

function fail(error: unknown): never {
  const message = error instanceof Error ? error.message : String(error);
  console.error(JSON.stringify({ ok: false, error: message }, null, 2));
  process.exit(1);
}

function bytesFromList(values: unknown, source: string): Uint8Array {
  if (!Array.isArray(values)) {
    throw new Error(`${source} must be a JSON byte array`);
  }

  const bytes = values.map((value, index) => {
    if (!Number.isInteger(value) || value < 0 || value > 255) {
      throw new Error(`${source} byte ${index} must be an integer from 0 to 255`);
    }
    return value;
  });

  if (bytes.length !== 64) {
    throw new Error(`${source} must contain exactly 64 bytes; received ${bytes.length}`);
  }

  return new Uint8Array(bytes);
}

function bytesFromCsv(value: string, source: string): Uint8Array {
  return bytesFromList(
    value.split(",").map((part) => Number(part.trim())),
    source,
  );
}

function bytesFromBase64(value: string, source: string): Uint8Array {
  const bytes = Uint8Array.from(atob(value), (character) => character.charCodeAt(0));
  if (bytes.length !== 64) {
    throw new Error(`${source} must decode to exactly 64 bytes; received ${bytes.length}`);
  }
  return bytes;
}

async function parseKeypairSpec(
  value: string,
  source = "RELICFORGE_DEVNET_SIGNER_KEYPAIR",
  allowPath = true,
): Promise<Uint8Array> {
  const trimmed = value.trim();

  if (trimmed.startsWith("base64:")) {
    return bytesFromBase64(trimmed.slice("base64:".length), source);
  }

  if (trimmed.startsWith("[")) {
    return bytesFromList(JSON.parse(trimmed), source);
  }

  if (/^\s*\d+\s*(,\s*\d+\s*)+$/.test(trimmed)) {
    return bytesFromCsv(trimmed, source);
  }

  if (!allowPath) {
    throw new Error(`${source} must contain a JSON byte array, comma-separated bytes, or base64:<64-byte-keypair>`);
  }

  const fileContent = await readFile(trimmed, "utf8").catch((error: unknown) => {
    const message = error instanceof Error ? error.message : String(error);
    throw new Error(`${source} is not a supported inline keypair format and could not be read as a path. ${message}`);
  });
  return parseKeypairSpec(fileContent, `${source} file ${trimmed}`, false);
}

async function getPayerSigner(): Promise<{ payer: KeyPairSigner; usedEnvSigner: boolean }> {
  const keypairSpec = process.env.RELICFORGE_DEVNET_SIGNER_KEYPAIR;
  if (!keypairSpec) {
    return { payer: await generateKeyPairSigner(), usedEnvSigner: false };
  }

  return {
    payer: await createKeyPairSignerFromBytes(await parseKeypairSpec(keypairSpec)),
    usedEnvSigner: true,
  };
}

async function main() {
  const rpc = createSolanaRpc(devnet(rpcUrl));
  const rpcSubscriptions = createSolanaRpcSubscriptions(devnet(wsUrl));
  const { payer, usedEnvSigner } = await getPayerSigner();
  const asset = await generateKeyPairSigner();

  if (!usedEnvSigner) {
    const airdrop = airdropFactory({ rpc, rpcSubscriptions });

    try {
      await airdrop({
        commitment: "confirmed",
        recipientAddress: payer.address,
        lamports: lamports(1_000_000_000n),
      });
    } catch (error) {
      throw new Error(`Devnet airdrop failed; public faucet may be rate-limited or RPC blocked. ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  const { value: latestBlockhash } = await rpc.getLatestBlockhash({ commitment: "confirmed" }).send();
  const metadataUri =
    "data:application/json;base64,eyJuYW1lIjoiUmVsaWNGb3JnZSBQcm9vZiBSZWxpYyIsInN5bWJvbCI6IlJGRyIsImRlc2NyaXB0aW9uIjoiTmlnaHRzaGlmdCAwODUgUmVsaWNGb3JnZSBsaXZlIGRldm5ldCBtaW50IHByb29mIn0=";
  const instruction = getCreateV1Instruction({
    asset,
    authority: payer,
    name: "RelicForge Proof Relic",
    owner: address(payer.address),
    payer,
    updateAuthority: payer.address,
    uri: metadataUri,
  });
  const transactionMessage = pipe(
    createTransactionMessage({ version: "legacy" }),
    (message) => setTransactionMessageFeePayerSigner(payer, message),
    (message) => setTransactionMessageLifetimeUsingBlockhash(latestBlockhash, message),
    (message) => appendTransactionMessageInstruction(instruction, message),
  );
  const signatureBytes = await signAndSendTransactionMessageWithSigners(transactionMessage);

  console.log(
    JSON.stringify(
      {
        ok: true,
        assetAddress: asset.address,
        payerAddress: payer.address,
        signerSource: usedEnvSigner ? "RELICFORGE_DEVNET_SIGNER_KEYPAIR" : "generated-airdrop",
        txSignature: getBase58Decoder().decode(signatureBytes),
      },
      null,
      2,
    ),
  );
}

main().catch(fail);
