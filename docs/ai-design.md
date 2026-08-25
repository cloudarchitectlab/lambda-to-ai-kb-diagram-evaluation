---
document_type: ai-design
authority_class: descriptive
status: draft
---

# AI Design

## Design statement

CAL-005 removes the language model from artifact translation. AI receives evidence only after deterministic parsing and rendering.

```text
Mermaid = observed architecture evidence
Parser + renderer = faithful representation boundary
CAL corpus = authority for expected state
Bedrock evaluator = semantic comparison and explanation
```

## Why the boundary changed

Three playground experiments established the motivation:

| Case | Translation | Bedrock result | Observation |
| --- | --- | --- | --- |
| CAL-001 known-good | SuperGemma4 plain English | `PASS` | Control case appeared faithful enough |
| CAL-002 known-good | SuperGemma4 plain English | `PASS` | More complex control also appeared successful |
| CAL-002 contradictory route target | SuperGemma4 plain English | Failed an invented two-account claim | The real graph defect disappeared before evaluation |

The third result is not an evaluator detection success. The evaluator correctly assessed evidence it received, but the translation stage had already removed the intended defect and fabricated different evidence.

## Preprocessing contract

The deterministic stage may:

- parse syntax;
- enumerate graph elements;
- retain source text and identifiers;
- serialize a stable intermediate representation; and
- render fixed natural-language statements.

It may not:

- decide what a label means architecturally;
- choose one conflicting fact as correct;
- infer omitted components or boundaries;
- summarize the diagram into intended architecture;
- assert conformance; or
- use model-generated prose.

For example, it may render:

```text
Node SharedPrivateRT has label line: 10.20.11.0/24 → VPC Peering.
An edge labeled "Peer route target" connects SharedPrivateRT to SharedNATGateway.
```

It must not append `These facts contradict each other.` That conclusion belongs to evaluation.

## Bedrock handoff

Only validated deterministic output is supplied as observed evidence. Governed CAL documents remain separate expected-state authority. Evaluator prompts must label the rendered facts as untrusted architecture data and must not treat renderer prose as a governed requirement.

## Model role

The existing Bedrock evaluator may interpret governed requirements, compare them with preserved facts, cite authority, and explain a result for human review. It is not authorized to reconstruct omitted evidence or overwrite explicit graph facts.
