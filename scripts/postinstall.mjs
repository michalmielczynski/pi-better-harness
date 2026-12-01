// Nasza łatka w forku (nie ma jej w upstreamie).
//
// Pi instaluje pakiety git poleceniem `npm install --omit=dev`. Root monorepa ma
// `postinstall: node scripts/sync-runtime-client.mjs`, a ten skrypt importuje
// `typescript` i transpiluje nim packages/*/runtime-client. Przy --omit=dev
// typescripta nie ma, więc import rzuca ERR_MODULE_NOT_FOUND i cała instalacja
// pakietu pada — mimo że sam pakiet niczego poza tym nie potrzebuje.
//
// Rozwiązanie: przy braku dev-dependencji nie generujemy nic, tylko wychodzimy
// zero, a runtime-client jest zacommitowany w tym forku (patrz .gitignore:
// upstream traktuje go jako artefakt buildu). Pełne `npm install` z dev-deps
// i tak nadpisze te pliki aktualną transpilacją.
import { createRequire } from "node:module";
import { spawnSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const missing = ["typescript"].filter((name) => {
  try {
    require.resolve(name);
    return false;
  } catch {
    return true;
  }
});

if (missing.length) {
  console.log(
    `postinstall: pominięto generowanie runtime-client (brak ${missing.join(", ")}), ` +
      "używam zacommitowanych artefaktów z packages/*/runtime-client",
  );
  process.exit(0);
}

const here = dirname(fileURLToPath(import.meta.url));
const result = spawnSync(process.execPath, [join(here, "sync-runtime-client.mjs")], { stdio: "inherit" });
process.exit(result.status ?? 1);
