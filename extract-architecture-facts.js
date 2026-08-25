#!/usr/bin/env node
import { extractArchitectureFactsFile } from './architecture-facts.js';

const file = process.argv[2];
if (!file) {
  console.error('Usage: node extract-architecture-facts.js <diagram.mmd>');
  process.exitCode = 1;
} else {
  console.log(JSON.stringify(await extractArchitectureFactsFile(file), null, 2));
}
