#!/usr/bin/env node
import fs from 'node:fs/promises';
import { pathToFileURL } from 'node:url';

function readableText(text) {
  return text
    .replace(/<br\s*\/?>/gi, '\n')
    .split('\n')
    .map((line) => line.trim())
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

export function renderArchitectureFacts(facts) {
  const sections = [
    ['Entities', facts.entities.map(({ id, label }) =>
      `${id}: ${readableText(label).split('\n')[0]}`)],
    ['Relationships', facts.relationships.map(({ source, predicate, target }) =>
      `${source} — ${predicate} → ${target}`)],
    ['Containment', facts.containment.map(({ source, target }) =>
      `${source} — contains → ${target}`)],
    ['Entity Text', facts.entities.map(({ id, label }) =>
      `${id}:\n${readableText(label)}`)],
  ];

  return `${sections.map(([heading, lines]) =>
    `${heading}\n${lines.join('\n')}`).join('\n\n')}\n`;
}

export async function renderArchitectureFactsFile(file) {
  return renderArchitectureFacts(JSON.parse(await fs.readFile(file, 'utf8')));
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const file = process.argv[2];
  if (!file) {
    console.error('Usage: node render-architecture-facts.js <architecture-facts.json>');
    process.exitCode = 1;
  } else {
    process.stdout.write(await renderArchitectureFactsFile(file));
  }
}
