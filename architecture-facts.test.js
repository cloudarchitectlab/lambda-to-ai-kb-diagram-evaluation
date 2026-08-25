import assert from 'node:assert/strict';
import test from 'node:test';
import { extractArchitectureFactsFile } from './architecture-facts.js';
import { renderArchitectureFacts } from './render-architecture-facts.js';

const fixture = (name) => `evaluation/fixtures/${name}.mmd`;

function relationship(facts, source, predicate, target) {
  return facts.relationships.some((fact) =>
    fact.source === source && fact.predicate === predicate && fact.target === target);
}

test('CAL-002 known-good preserves the intended SharedPrivateRT targets', async () => {
  const facts = await extractArchitectureFactsFile(fixture('cal-002-known-good'));
  assert.ok(relationship(facts, 'SharedPrivateRT', 'Peer route target', 'Peering'));
  assert.ok(relationship(facts, 'SharedPrivateRT', 'Default route target', 'SharedNATGateway'));
});

test('CAL-002 contradictory fixture preserves both explicit NAT targets and descriptive text', async () => {
  const facts = await extractArchitectureFactsFile(fixture('cal-002-contradictory-route-target'));
  assert.ok(relationship(facts, 'SharedPrivateRT', 'Peer route target', 'SharedNATGateway'));
  assert.ok(relationship(facts, 'SharedPrivateRT', 'Default route target', 'SharedNATGateway'));
  assert.match(
    facts.entities.find(({ id }) => id === 'SharedPrivateRT').label,
    /10\.20\.11\.0\/24 → VPC Peering/,
  );
});

test('extraction is deterministic and contains only architecture fields', async () => {
  const file = fixture('cal-002-known-good');
  const first = await extractArchitectureFactsFile(file);
  const second = await extractArchitectureFactsFile(file);
  assert.deepEqual(first, second);
  assert.deepEqual(Object.keys(first.entities[0]), ['id', 'label', 'evidence']);
  assert.deepEqual(
    Object.keys(first.relationships[0]),
    ['source', 'predicate', 'target', 'evidence'],
  );
  const sharedPrivateRT = first.entities.find(({ id }) => id === 'SharedPrivateRT');
  assert.equal(sharedPrivateRT.evidence.index, 13);
  assert.ok(first.containment.some((fact) =>
    fact.source === 'SharedServicesVPC' && fact.target === 'SharedAZ1b'));
});

test('compact render preserves known-good route relationships', async () => {
  const facts = await extractArchitectureFactsFile(fixture('cal-002-known-good'));
  const rendered = renderArchitectureFacts(facts);
  assert.match(rendered, /SharedPrivateRT — Peer route target → Peering/);
  assert.match(rendered, /SharedPrivateRT — Default route target → SharedNATGateway/);
});

test('compact render independently preserves contradictory edges and entity text', async () => {
  const facts = await extractArchitectureFactsFile(
    fixture('cal-002-contradictory-route-target'),
  );
  const rendered = renderArchitectureFacts(facts);
  assert.match(rendered, /SharedPrivateRT — Peer route target → SharedNATGateway/);
  assert.match(rendered, /SharedPrivateRT — Default route target → SharedNATGateway/);
  assert.match(rendered, /10\.20\.11\.0\/24 → VPC Peering/);
  assert.doesNotMatch(rendered, /"evidence"|"collection"|flowchart-v2/);
});

test('compact render is byte-identical and below the Bedrock Retrieve query limit', async () => {
  const facts = await extractArchitectureFactsFile(
    fixture('cal-002-contradictory-route-target'),
  );
  const first = renderArchitectureFacts(facts);
  const second = renderArchitectureFacts(facts);
  assert.deepEqual(Buffer.from(first), Buffer.from(second));
  assert.ok(first.length < 20_000, `rendered character count was ${first.length}`);
});
