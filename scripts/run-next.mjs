import path from "node:path";
import { createRequire } from "node:module";

process.env.NEXT_TEST_WASM_DIR = path.resolve("node_modules/@next/swc-wasm-nodejs");

const require = createRequire(import.meta.url);
require("next/dist/bin/next");
