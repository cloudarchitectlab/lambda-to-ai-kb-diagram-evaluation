import { parse } from 'mermaid-parser-bundle';
import fs from 'node:fs/promises';
import { prepareMermaidSource } from './architecture-facts.js';

const file = process.argv[2] ??
  'evaluation/fixtures/cal-002-contradictory-route-target.mmd';

// Read the CAL Mermaid architecture artifact.
const source = prepareMermaidSource(await fs.readFile(file, 'utf8'));

// Parse the Mermaid flowchart.
const { type, db } = await parse(source);

console.log('Diagram type:', type);

console.log('\n=== VERTICES ===');
console.dir(db.getVertices(), { depth: 4 });

console.log('\n=== EDGES ===');
console.dir(db.getEdges(), { depth: 4 });

console.log('\n=== SUBGRAPHS ===');
console.dir(db.getSubGraphs(), { depth: 4 });
