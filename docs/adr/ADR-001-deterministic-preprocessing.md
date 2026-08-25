---
document_type: adr
authority_class: decision
status: accepted
---

# ADR-001 — Use Deterministic Preprocessing Before AI Architecture Evaluation

## Status

Accepted

## Context

CAL-004 evaluated architecture represented as Mermaid by supplying the Architecture as Code artifact directly to an AI evaluator backed by governed CAL knowledge.

This approach required the model to perform two different operations:

1. interpret what the Mermaid artifact represented;
2. evaluate that interpreted architecture against authoritative requirements and standards.

Controlled defect testing demonstrated that these responsibilities should not necessarily share the same probabilistic boundary.

For obvious mutations, the evaluator could identify architectural discrepancies.

For more subtle or contradictory mutations, testing demonstrated that a model could interpret or normalize artifact content according to the architecture it expected rather than faithfully preserve what the artifact actually represented.

This creates ambiguity when an evaluation fails.

An incorrect result could originate from:

- artifact interpretation;
- knowledge retrieval;
- authority selection;
- architectural reasoning;
- or interactions between those stages.

Many facts represented directly in an Architecture as Code artifact do not require probabilistic interpretation.

Entities, graph relationships, relationship direction, labels, and supported route relationships can be derived through deterministic software.

Semantic architectural evaluation, however, still benefits from AI reasoning against governed knowledge.

A clearer system boundary is therefore required.

## Decision

CAL-005 will introduce deterministic parsing and architecture evidence extraction before AI evaluation.

The evaluation pipeline will be:

```text
Mermaid Architecture
        │
        ▼
Deterministic Parse
        │
        ▼
Deterministic Extraction
        │
        ▼
Observed Architecture Evidence
        │
        ├──────────────────┐
        │                  │
        ▼                  ▼
   AI Evaluation ◄── Authoritative CAL Knowledge
        │
        ▼
Evaluation Result
        │
        ▼
Human Review
```

The deterministic layer is responsible for determining what the supported portions of the artifact contain.

The AI layer is responsible for reasoning about whether that evidence conforms to authoritative architectural knowledge.

The knowledge base defines what should be true.

The artifact-derived evidence describes what is represented as true.

The evaluator reasons about the difference.

## Rationale

The decision follows a simple architectural principle:

> Deterministic facts should be established deterministically where practical; probabilistic reasoning should be reserved for questions requiring semantic judgment.

The purpose is not to remove AI from architecture evaluation.

The purpose is to provide the AI with a more reliable evidence boundary.

Under this design:

```text
Parser / Extractor
"What does the artifact contain?"

CAL Knowledge
"What should the architecture contain?"

AI Evaluator
"Does the observed evidence satisfy the authoritative requirement?"

Human Reviewer
"Is the resulting conclusion acceptable?"
```

This separation makes the evaluation pipeline easier to test, explain, and troubleshoot.

## Evidence Preservation Requirement

The deterministic layer must preserve incorrect architecture as faithfully as correct architecture.

This is a critical requirement.

A parser/extractor must not use expected architectural intent to repair, normalize, or reinterpret a controlled mutation.

For example:

```text
Expected architecture:

10.20.11.0/24 → VPC Peering


Mutated artifact:

10.20.11.0/24 → NAT Gateway
```

The extracted evidence must preserve:

```text
10.20.11.0/24 → NAT Gateway
```

even when authoritative CAL documentation establishes that the correct target should be the VPC peering connection.

Determining that the NAT Gateway target is wrong belongs to the evaluator, not the extractor.

## AI-Assisted Implementation

The parse/extract utility used to implement this decision was developed with AI coding assistance.

This ADR does not claim that a custom parser or extraction engine was independently designed and implemented manually.

AI assistance was used to investigate available Mermaid parsing mechanisms and implement the supporting utility needed to test the architecture.

The engineering responsibility being demonstrated is the design and validation of the system boundary rather than expertise in parser implementation.

The implementation is therefore treated as an independently testable component.

Its output must be validated against controlled fixtures regardless of whether individual portions of its code were produced manually or with AI assistance.

This approach is consistent with the purpose of Cloud Architect Lab: using appropriate tools to implement an architecture while retaining human responsibility for requirements, boundaries, validation, and architectural decisions.

## Alternatives Considered

### Continue Supplying Raw Mermaid Directly to the LLM

This was the CAL-004 approach.

It has the advantage of simplicity and makes use of the model's ability to interpret semi-structured text.

It was rejected as the primary CAL-005 architecture because controlled mutation testing demonstrated that artifact interpretation itself could become a source of evaluation error.

### Improve the Evaluation Prompt

Additional instructions could emphasize that the model must preserve literal artifact evidence.

Prompt improvements may still be useful, but they do not provide the same deterministic guarantee or failure isolation.

Prompting alone was therefore not selected as the architectural solution.

### Convert Mermaid to an Intermediate Representation Using an LLM

An LLM could translate Mermaid into JSON or another structured representation before evaluation.

This would improve formatting but would not remove the probabilistic interpretation problem.

A confidently incorrect translation could still alter the evidence before evaluation.

This option was therefore not selected as the primary evidence-extraction mechanism.

### Build a Custom Mermaid Parser

A custom parser could provide complete control over artifact interpretation.

This was rejected as unnecessary and outside the intended scope of CAL-005.

The project is intended to demonstrate AI and cloud architecture principles, not compiler or parser engineering.

Existing parsing capabilities combined with a bounded extraction layer are sufficient to test the architectural hypothesis.

## Consequences

### Positive

The architecture creates a testable boundary between artifact interpretation and AI reasoning.

Known-bad mutations can be validated before they reach the model.

AI evaluation can operate on explicit observed evidence rather than reconstructing all artifact relationships from raw Mermaid.

Failures can be classified more precisely as parsing, extraction, retrieval, authority, or reasoning failures.

The architecture reduces dependence on prompt engineering for literal artifact interpretation.

The same pattern may later be applicable to other engineering artifacts that can be deterministically inspected before AI reasoning.

### Negative

The system gains an additional processing component.

The extraction utility must itself be tested and maintained.

Only supported Mermaid constructs can be considered deterministically understood.

Extraction bugs can introduce incorrect evidence just as model interpretation can.

The system must avoid creating false confidence merely because a component is deterministic.

### Neutral

The LLM remains part of the architecture.

The knowledge base remains part of the architecture.

Human review remains required.

This decision changes the responsibility boundary rather than eliminating any of those components.

## Validation

This decision will be validated using controlled fixtures derived from CAL architecture artifacts.

Validation will establish that:

1. a known-good artifact produces the expected evidence;
2. controlled mutations remain visible after parsing and extraction;
3. contradictory relationships are preserved rather than repaired;
4. deterministic output can be inspected independently of an LLM;
5. downstream AI evaluation receives the observed evidence;
6. the evaluator can compare that evidence against authoritative CAL knowledge.

The deterministic preprocessing layer will be considered unsuccessful if it changes a known-bad artifact into evidence representing the known-good architecture.

## Scope

This decision applies to CAL-005 architecture evaluation.

It does not establish that every future architecture artifact must use the same parser, extractor, representation, or implementation language.

The architectural requirement is the boundary:

```text
deterministically observable evidence
                before
probabilistic architectural judgment
```

The implementation may evolve without changing this decision.

## Future Considerations

If validation succeeds, the deterministic preprocessing capability may later be moved into a cloud execution environment such as AWS Lambda.

That deployment is not required to validate this ADR.

Local validation should establish faithful parsing and extraction before additional infrastructure is introduced.

Future CAL projects may also investigate whether the same pattern can be applied to Terraform plans, infrastructure state, security configuration, or other machine-readable engineering artifacts.

## Decision Summary

CAL-005 will not ask an LLM to be both the primary interpreter of Architecture as Code and the judge of that architecture when deterministic interpretation is practical.

The artifact will first be parsed and converted into observable architectural evidence.

AI will then do what it is better suited to do: reason about that evidence against governed architectural knowledge.

The implementation of the parser/extractor may be AI-assisted.

Its correctness is established by validation, not by who wrote the code.
