---
document_type: architecture
authority_class: descriptive
status: draft
---

# Architecture

## Purpose

CAL-005 introduces a deterministic interpretation boundary between a Mermaid Architecture as Code artifact and an AI architecture evaluator.

The project addresses a failure mode identified during CAL-004: when an LLM receives raw Mermaid and is asked to evaluate it, the model must first infer what the artifact represents before it can reason about whether that architecture conforms to requirements.

Those are separate responsibilities.

CAL-005 changes the evaluation architecture so that observable artifact facts are extracted deterministically before AI reasoning begins.

## Architectural Objective

The system should distinguish between three questions:

1. **What does the architecture artifact contain?**
2. **What does authoritative CAL knowledge require?**
3. **Does the observed architecture conform to that authoritative knowledge?**

These questions are assigned to different system components.

```text
Artifact             Deterministic processing
   │                         │
   ▼                         ▼
Mermaid ─────────────► Parse / Extract
                              │
                              ▼
                       Observed Evidence
                              │
                              │
Authoritative CAL ────────────┼────► AI Evaluation
Knowledge                     │
                              ▼
                       Evaluation Result
                              │
                              ▼
                         Human Review
```

## Context

CAL-004 demonstrated that raw Architecture as Code could be supplied directly to an AI evaluator.

The architecture was approximately:

```text
Mermaid Artifact
       │
       ▼
   AI Evaluator ◄──── CAL Knowledge Base
       │
       ▼
Evaluation Result
```

This architecture combined artifact interpretation and architectural evaluation inside the probabilistic model.

Testing with controlled mutations demonstrated why that boundary was problematic.

When the diagram contained subtle contradictory evidence, an LLM could interpret the artifact according to expected architectural meaning rather than preserve the literal mutation.

That behavior makes it difficult to determine whether an incorrect evaluation was caused by:

- failure to understand the artifact;
- failure to retrieve the correct architectural knowledge;
- failure to reason correctly about the evidence;
- or a combination of those failures.

CAL-005 separates artifact interpretation from semantic evaluation.

## Proposed Architecture

```text
┌─────────────────────────────────────────────────┐
│              Architecture as Code               │
│                                                 │
│               Mermaid (.mmd)                    │
└───────────────────────┬─────────────────────────┘
                        │
                        ▼
┌─────────────────────────────────────────────────┐
│             Deterministic Boundary              │
│                                                 │
│  Mermaid Parser                                 │
│        │                                        │
│        ▼                                        │
│  Architecture Extractor                         │
│        │                                        │
│        ▼                                        │
│  Structured / Normalized Evidence               │
└───────────────────────┬─────────────────────────┘
                        │
                        ▼
┌─────────────────────────────────────────────────┐
│                AI Evaluation                    │
│                                                 │
│  Observed Artifact Evidence                     │
│                +                                │
│  Authoritative CAL Knowledge                    │
│                │                                │
│                ▼                                │
│  Architectural Reasoning                        │
└───────────────────────┬─────────────────────────┘
                        │
                        ▼
┌─────────────────────────────────────────────────┐
│              Evaluation Output                  │
│                                                 │
│        PASS / FAIL / NOT EVALUABLE              │
│        Evidence                                 │
│        Requirement                              │
│        Explanation                              │
│        Citation                                 │
└───────────────────────┬─────────────────────────┘
                        │
                        ▼
┌─────────────────────────────────────────────────┐
│                 Human Review                    │
└─────────────────────────────────────────────────┘
```

## Component Responsibilities

### Mermaid Artifact

The Mermaid source is the Architecture as Code input.

It is treated as untrusted evidence.

The artifact may be:

- correct;
- incomplete;
- internally contradictory;
- deliberately mutated;
- or otherwise inconsistent with CAL requirements.

No downstream component should assume that the artifact represents the intended architecture.

### Mermaid Parser

The parser converts Mermaid syntax into a representation that software can inspect.

Its responsibility is syntactic and structural interpretation.

The parser is not an architectural authority.

It does not determine whether a route, subnet, relationship, component, or security boundary is correct.

### Architecture Extractor

The extractor translates parser output into architecture-relevant evidence suitable for downstream evaluation.

Its responsibility is to preserve observable facts such as:

- entities;
- labels;
- graph relationships;
- relationship direction;
- encoded connectivity;
- route relationships;
- supported architectural attributes represented by the diagram.

The extractor must not modify evidence to make it conform to expected architecture.

For example, if a controlled fixture changes a route target from a peering connection to a NAT Gateway, the extracted evidence must preserve the NAT Gateway target even if surrounding text or authoritative documentation indicates that the route should target the peering connection.

That behavior is a core requirement.

### Evidence Representation

The output of deterministic preprocessing provides the evidence boundary between artifact interpretation and AI reasoning.

The exact representation may evolve during CAL-005.

Its architectural purpose is more important than its serialization format.

The representation must be:

- derived deterministically from the artifact;
- inspectable without an LLM;
- stable enough for controlled comparison;
- capable of preserving known-bad mutations;
- suitable for use as input to downstream AI evaluation.

### AI Evaluator

The AI evaluator receives observed architecture evidence rather than relying exclusively on raw Mermaid interpretation.

It combines that evidence with authoritative CAL knowledge.

Its responsibilities include:

- identifying applicable requirements;
- retrieving authoritative knowledge;
- reasoning about architectural conformance;
- identifying conflicts;
- explaining why evidence passes or fails;
- assigning severity where appropriate;
- citing supporting authority.

The evaluator may perform semantic reasoning.

It must not silently replace observed evidence with the architecture described by the knowledge base.

### CAL Knowledge

CAL documentation and standards provide the authoritative architectural expectation.

This creates an explicit separation:

```text
Extracted Evidence = what exists in the artifact

CAL Knowledge       = what should exist

AI Evaluation       = reasoning across the difference
```

The knowledge base is not used to change parser/extractor output.

### Human Review

Human review remains the final control boundary.

Human responsibilities include:

- defining requirements;
- approving standards;
- determining architectural intent;
- creating or approving test mutations;
- verifying extracted evidence;
- assessing evaluator behavior;
- approving conclusions.

## Deterministic and Probabilistic Boundaries

The central architectural principle of CAL-005 is:

> Use deterministic processing for facts that can be deterministically observed, and probabilistic reasoning for questions that require semantic judgment.

This does not mean every architectural fact can or should be reduced to deterministic code.

Instead, the system attempts to avoid using an LLM for work where deterministic software can establish the answer more reliably.

### Deterministic Questions

Examples include:

- What nodes exist?
- What labels are attached to them?
- What graph relationships exist?
- What is the direction of a relationship?
- What route target is explicitly represented?
- Does the artifact contain a particular encoded relationship?

### Semantic Questions

Examples include:

- Does this architecture satisfy the stated requirement?
- Which CAL standard governs this design?
- Is the observed discrepancy architecturally significant?
- What severity should be assigned?
- Why does the architecture violate the requirement?
- What evidence and authority support the conclusion?

These questions remain appropriate for AI-assisted reasoning.

## AI-Assisted Implementation

The parse/extract utility was developed using AI coding assistance.

It should not be represented as a manually designed custom parser implementation.

The architectural work in CAL-005 is instead centered on:

- identifying the artifact-interpretation failure mode;
- establishing the deterministic preprocessing requirement;
- defining the responsibility boundary between deterministic software and AI;
- selecting controlled architecture fixtures;
- defining expected extraction behavior;
- testing the resulting implementation against those fixtures;
- evaluating whether the new boundary improves downstream AI reliability.

AI assistance was used to investigate Mermaid parsing behavior and implement the supporting utility.

The implementation is therefore treated in the same way as any other system component: its correctness is established through observable behavior and validation rather than assumed from authorship.

## Validation Architecture

Validation occurs in stages.

### Stage 1 — Source-to-Evidence Validation

```text
Known Mermaid Input
        │
        ▼
   Parse / Extract
        │
        ▼
 Extracted Evidence
        │
        ▼
Expected Evidence
```

This determines whether preprocessing faithfully represents the source artifact.

No AI evaluation is required for this stage.

### Stage 2 — Mutation Preservation

```text
Known-Good Fixture ──────► Expected Good Evidence

Controlled Mutation
        │
        ▼
Parse / Extract
        │
        ▼
Expected Mutated Evidence
```

A successful extractor must preserve the mutation.

Correcting a known-bad fixture would be a preprocessing failure.

### Stage 3 — AI Evaluation

After deterministic evidence has been validated:

```text
Extracted Evidence ─────┐
                        │
                        ▼
                   AI Evaluator
                        ▲
                        │
CAL Knowledge ──────────┘
                        │
                        ▼
                 Expected Verdict
```

This allows AI failures to be evaluated separately from extraction failures.

## Failure Isolation

The architecture makes failures more diagnosable.

### Parser Failure

The source cannot be structurally interpreted or is interpreted incorrectly.

### Extraction Failure

The parser representation is available, but architecture evidence is lost, altered, or incorrectly translated.

### Retrieval Failure

Correct evidence reaches the evaluator, but the appropriate authoritative CAL knowledge is not retrieved.

### Reasoning Failure

Correct evidence and authoritative knowledge are available, but the model reaches the wrong architectural conclusion.

### Authority Failure

The system retrieves relevant information that is not sufficiently authoritative for the decision.

Separating these failure domains is an improvement over the CAL-004 architecture, where multiple responsibilities occurred within a single model interaction.

## Security and Trust Boundary

The Mermaid artifact is treated as untrusted input.

Deterministic preprocessing does not grant authority to text contained within the artifact.

The architecture maintains a distinction between:

```text
UNTRUSTED
Architecture Artifact
        │
        ▼
Observed Evidence


AUTHORITATIVE
CAL Standards / Requirements
        │
        ▼
Governed Knowledge
```

The AI evaluator reasons across those two sources but should not confuse artifact content with architectural authority.

This boundary also supports future testing of adversarial or prompt-like content embedded within Architecture as Code.

## Implementation Scope

The parse/extract utility is intentionally bounded.

CAL-005 does not require:

- a custom Mermaid grammar;
- a general-purpose compiler;
- support for every Mermaid diagram type;
- a complete architecture ontology;
- a general-purpose graph database;
- autonomous remediation.

The implementation only needs to be sufficiently reliable and expressive to test the architectural hypothesis.

## Future Integration

If the local deterministic pipeline proves reliable, the preprocessing capability can later be placed behind an AWS execution boundary such as Lambda.

That deployment decision is intentionally downstream from local validation.

The current sequence is:

```text
1. Prove parsing works.
2. Prove extraction is faithful.
3. Prove controlled mutations survive extraction.
4. Evaluate extracted evidence with AI.
5. Only then consider cloud execution/integration.
```

This avoids adding cloud architecture before the fundamental evidence pipeline has been validated.

## Architectural Significance

CAL-005 is not primarily a parser project.

The parser/extractor is an enabling component.

The architectural change is the introduction of a deterministic evidence boundary between Architecture as Code and probabilistic AI reasoning.

That boundary changes the AI evaluator from:

```text
"Read this architecture and decide whether it is correct."
```

to:

```text
"Given this deterministically observed architecture evidence
and this authoritative body of architectural knowledge,
evaluate whether the evidence conforms to the requirements."
```

That is the architectural hypothesis CAL-005 is intended to test.