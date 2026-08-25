import fs from 'node:fs/promises';
import { parse } from 'mermaid-parser-bundle';

export function prepareMermaidSource(source) {
  return source
    .replace(/^---\s*\n[\s\S]*?\n---\s*\n/, '')
    .split('\n')
    .filter((line) => !line.trimStart().startsWith('%%'))
    .join('\n');
}

export async function extractArchitectureFacts(source) {
  const { type, db } = await parse(prepareMermaidSource(source));
  if (!type.startsWith('flowchart')) {
    throw new Error(`Unsupported Mermaid diagram type: ${type}`);
  }

  const vertices = [...db.getVertices().values()];
  const subgraphs = db.getSubGraphs();
  const subgraphIds = new Set(subgraphs.map(({ id }) => id));

  const entities = vertices.flatMap(({ id, text }, index) =>
    subgraphIds.has(id) ? [] : [{
      id,
      label: text,
      evidence: { collection: 'vertices', index },
    }],
  );

  for (const [index, { id, title }] of subgraphs.entries()) {
    entities.push({
      id,
      label: title,
      evidence: { collection: 'subgraphs', index },
    });
  }

  const relationships = db.getEdges().map(({ start, text, end }, index) => ({
    source: start,
    predicate: text,
    target: end,
    evidence: { collection: 'edges', index },
  }));

  const containment = subgraphs.flatMap(({ id, nodes }, subgraphIndex) =>
    nodes.map((node, nodeIndex) => ({
      source: id,
      predicate: 'contains',
      target: node,
      evidence: { collection: 'subgraphs', index: subgraphIndex, nodeIndex },
    })),
  );

  return { diagramType: type, entities, relationships, containment };
}

export async function extractArchitectureFactsFile(file) {
  return extractArchitectureFacts(await fs.readFile(file, 'utf8'));
}
