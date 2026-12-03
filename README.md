---
document_type: case-study
authority_class: descriptive
status: complete
---

# CAL-005 — Deterministic Mermaid Evidence Extraction

CAL-005 investigates how architecture represented as Mermaid can be prepared for AI evaluation without allowing a generative model to alter the evidence before evaluation occurs.

The project extends a limitation discovered during CAL-004: an AI evaluator can only evaluate the architectural evidence it actually receives. If a preprocessing step changes, omits, reconciles, or invents evidence, the evaluator may produce a reasonable answer about an artifact that no longer faithfully represents the source.

CAL-005 therefore moves architectural evidence preparation out of the generative layer.

The validated approach is:

```text
Mermaid architecture
        |
        v
Deterministic parsing / extraction
        |
        v
Controlled fact representation
        |
        v
Deterministic plain-English rendering
        |
        v
Bedrock Knowledge Base evaluator
```

The preprocessing layer extracts and renders evidence. It does not interpret architectural intent, correct apparent mistakes, reconcile contradictions, or decide whether the architecture is valid.

Those responsibilities remain with the evaluator.

### How the project got here

CAL-005 began with what appeared to be a relatively small architectural gap.

CAL-004 had shown that an AI evaluator could reason against governed architecture knowledge, but using a language model to translate Mermaid before evaluation introduced an unacceptable failure mode: the preprocessing model could alter, normalize, or fabricate architecture evidence before the evaluator ever saw it.

Going into CAL-005, I expected the missing component to be a deterministic preprocessing step deployed as an AWS Lambda function:

Mermaid architecture
        |
        v
Lambda preprocessing
        |
        v
Controlled artifact evidence
        |
        v
AI evaluator + governed knowledge

The initial goal was straightforward: parse the Mermaid artifact deterministically, render its architecture relationships into controlled natural-language evidence, and pass that evidence to the existing evaluator.

That preprocessing layer proved necessary.

The deterministic extractor and renderer preserved architecture evidence that the earlier LLM translation had altered, normalized, or fabricated. Controlled mutations could now survive preprocessing and reach the evaluator as represented in the source artifact.

But removing that source of uncertainty exposed a more important problem:

Faithful evidence did not guarantee faithful evaluation.

Once deterministic preprocessing was working, CAL-005 shifted from primarily testing how to prepare Mermaid for AI evaluation to testing what happened when different AI evaluators received the same controlled evidence.

Those experiments exposed several evaluator reasoning failures. Models could overlook explicit contradictory relationships, select valid but irrelevant evidence, reconcile contradictions by inventing unsupported explanations, or interpret the same controlled evidence differently.

The project therefore became as much an evaluation experiment as a preprocessing experiment.

Why Lambda was deferred

The original Lambda architecture was not abandoned because the extractor or renderer was unsuitable for serverless execution.

Both are small, deterministic, stateless transformations and remain good candidates for Lambda.

Lambda was deferred because deployment was no longer the most important unanswered question.

Once preprocessing could reliably preserve the architecture under test, operationalizing that code would not address the evaluator reasoning failures revealed during validation.

CAL-005 therefore established a boundary between two different reliability questions:

1. Did preprocessing faithfully represent the artifact?
2. Did the AI evaluator correctly reason over that evidence?

The first could be addressed deterministically.

The second remained an AI evaluation problem.

That distinction became the more important result of CAL-005.
### Known-good experiments

The CAL-001 Mermaid architecture was translated into prose that retained enough networking and security evidence for Bedrock to return the expected `PASS` result.

The more complex CAL-002 architecture was also translated well enough for the evaluator to return the expected `PASS` result.

These experiments demonstrated that the existing Bedrock evaluator could reason effectively over natural-language architecture evidence.

They did not establish that an LLM could reliably produce that evidence.

## The failure that changed the design

A controlled mutation was introduced into the CAL-002 Mermaid architecture.

The artifact intentionally contained contradictory routing evidence. The Shared Services private route still described the Patient Platform CIDR as reachable through VPC peering, while the actual Mermaid edge targeted the Shared Services NAT Gateway instead.

The contradiction was intentional.

It tested whether preprocessing would preserve the artifact exactly as written.

The LLM translation did not.

Rather than faithfully representing the contradictory route target, the model normalized the architecture into a more sensible interpretation and described the route as targeting the VPC peering connection.

The actual defect disappeared before the evaluator received the evidence.

The same experiment also showed the opposite failure mode: the translation introduced an unsupported two-account architectural claim that did not exist in the Mermaid source.

Bedrock correctly challenged that fabricated claim.

But it could not detect the real routing defect because that evidence had already been lost upstream.

This exposed a critical architectural issue:

> **LLM preprocessing creates a trust boundary before evaluation.**

A downstream evaluator cannot reliably validate source architecture if the preprocessing layer is allowed to reinterpret that source.

## Design response

CAL-005 replaces generative Mermaid translation with deterministic evidence extraction.

Instead of asking a language model what a diagram means, the preprocessing layer identifies graph facts directly from the Mermaid representation.

The extracted evidence includes information such as:

- nodes and identifiers
- node labels
- subgraph membership
- edges
- edge direction
- edge labels
- source and destination relationships

Those facts are rendered into controlled plain English without using a language model.

The objective is not to understand the architecture.

The objective is to preserve what the artifact says.

## Completed validation

The deterministic path was validated against a known-good control and the full mutation set:

- contradictory Shared Services peering-route target
- missing Shared Services peering route
- private-subnet default route targeting an Internet Gateway directly
- public SSH exposure

The known-good fixture remained the control. Its expected result was `PASS`.

For the explicit mutations, the renderer preserved the material artifact facts, including relationships such as:

```text
SharedPrivateRT — Peer route target → SharedNATGateway
```

and:

```text
PatientPrivateRT — Default route target → PatientIGW
```

It also preserved the controls that explicitly allowed public SSH. The preprocessing layer neither corrected these facts nor reconciled them with conflicting entity text.

The missing-route fixture was preserved differently: the required Shared Services peering relationship was absent from the rendered evidence because it was absent from the source artifact. No substitute relationship was invented.

This demonstrates deterministic extraction for the tested path. Detailed fixtures, outputs, and experiment evidence remain in [`docs/validation.md`](docs/validation.md).

## Evaluator comparison

The same controlled evidence was evaluated with:

- SuperGemma4 E4B Abliterated (4-bit)
- Gemini
- Claude Haiku 4.5

This comparison was not a general model benchmark. It tested whether different evaluators would reach the expected conformance decision when given the same authoritative knowledge, artifact evidence, and neutral evaluation instructions.

Gemini and Claude Haiku 4.5 returned `PASS` for the known-good control. SuperGemma4 E4B exceeded its context window in the 10-retrieval run and returned no verdict. Gemini and Claude Haiku 4.5 also detected each explicit contradiction: the incorrect peering-route target, the private route targeting the Internet Gateway, and the public SSH exposure.

SuperGemma4 E4B returned `PASS` for those mutations, relying on broad semantic conformance rather than consistently comparing the relevant facts.

The missing Shared Services peering route exposed a different boundary. All three evaluators returned `PASS`, even though the prompt explicitly required missing evidence to produce `NOT EVALUABLE` rather than `PASS`.

The fixture is therefore not retroactively classified as a simple `FAIL`. The architectural requirement was not demonstrated, but the tested prompt defined absence of supporting evidence as `NOT EVALUABLE`. The observed evaluator error was treating that absence as proof of conformance.

A separate known-good experiment used SuperGemma4 12B Abliterated (4-bit) and produced an internally inconsistent response: its reasoning found no contradiction and supported conformance, while its emitted verdict was `FAIL`. That result is useful evidence about verdict reliability, but it is separate from the three-model matrix, which used SuperGemma4 E4B.

## What the results establish

The completed experiments separate two system properties that can otherwise be mistaken for one another.

### Evidence preservation

For the tested Mermaid path, deterministic preprocessing preserved observable entities, containment, text, and relationships without normalizing explicit defects or fabricating missing relationships.

This resolves the preprocessing failure CAL-005 was designed to address.

### Evaluation completeness

Faithful evidence does not guarantee that an evaluator checks every applicable requirement.

Explicit contradictions give the evaluator both sides of a comparison:

```text
Required fact + conflicting observed fact
                |
                v
              FAIL
```

Missing evidence requires another operation:

```text
Applicable requirement + no corresponding observed fact
                |
                v
          NOT EVALUABLE
```

The evaluator must first establish that the requirement applies, then search for corresponding artifact evidence, and finally treat its absence as significant. The tested evaluators did not reliably perform that completeness check.

More retrieved knowledge did not solve this problem. Retrieval completeness and evaluation completeness are separate concerns.

The central result is:

> **Deterministic preprocessing solves evidence preservation for the tested path, but it does not solve evaluation completeness.**

## Separation of responsibilities

CAL-005 intentionally separates evidence extraction from architectural reasoning.

### Preprocessing layer

Responsible for:

- parsing the architecture artifact
- extracting observable graph facts
- preserving conflicting evidence
- preserving meaningful absence without inventing replacements
- producing a stable representation
- rendering that representation deterministically

Not responsible for:

- determining architectural correctness
- resolving contradictions
- inferring missing architecture
- correcting apparent mistakes
- applying CAL requirements
- recommending changes

### AI evaluation layer

Responsible for:

- retrieving governed CAL knowledge
- establishing which requirements apply
- comparing observed evidence with each applicable requirement
- treating missing required evidence as `NOT EVALUABLE` under the tested prompt
- identifying violations
- explaining findings
- citing authoritative documentation

This separation keeps the source artifact observable while allowing AI reasoning to occur downstream.

## Why plain English remains useful

The deterministic path does not require replacing the existing Bedrock Knowledge Base evaluator.

Instead, structured graph facts can be rendered into predictable natural-language evidence that the evaluator already knows how to consume.

This preserves the useful part of the earlier architecture:

```text
Governed CAL knowledge
        +
Observed architecture evidence
        |
        v
AI evaluation
```

What changes is how the observed evidence reaches that evaluator.

The language model is no longer trusted to translate the artifact before evaluation.

## Scope

CAL-005 is deliberately limited to **faithful architectural evidence preparation**.

It does not attempt to:

- guarantee complete requirement coverage
- recommend architecture changes
- generate Terraform
- modify infrastructure
- reconstruct architecture from Terraform
- automatically remediate findings

Those capabilities remain separate stages in the CAL roadmap.

Current progression:

```text
CAL-003
AI retrieves and reasons over governed CAL knowledge

        ↓

CAL-004
AI evaluates architecture against CAL knowledge

        ↓

CAL-005
Deterministic architecture evidence extraction
[complete for the tested path]

        ↓

Future architecture work
Deterministic requirement coverage and
evaluation-completeness controls

        ↓

CAL-006
Architecture / code recommendations

        ↓

CAL-007
Architecture → Terraform generation with human review

        ↓

CAL-008
Terraform → independent architecture reconstruction
and conformance validation
```

## What CAL-005 tested

The central question is:

> **Can architecture represented as Mermaid be transformed into evaluator-ready evidence without changing what the artifact actually says?**

For the tested path, the answer is yes.

The deterministic preprocessing preserved observable evidence across the known-good control and full mutation set, including explicit mistakes, inconsistencies, contradictions, and the absence of a removed relationship.

That answer is deliberately narrower than claiming end-to-end evaluation correctness. CAL-005 demonstrated faithful evidence preparation; it also showed that requirement coverage must be designed and validated independently.

## Status

CAL-005 is complete.

The local extraction and evidence model earned confidence through the completed fixture set. AWS Lambda integration remains a deployment decision rather than an unresolved validation dependency.

The next architectural problem is evaluation completeness: establishing every applicable authoritative requirement and deterministically verifying that corresponding artifact evidence exists before a conformance verdict is allowed.

## Key finding

CAL-005 began as an attempt to make Mermaid easier for an AI evaluator to understand.

The experiments exposed a more fundamental requirement:

> **Before AI can evaluate architecture reliably, the evidence presented to it must itself be trustworthy.**

For CAL-005, that means keeping generative interpretation out of the evidence-preparation path and making the transformation from source artifact to evaluator input observable, deterministic, and testable.

The completed validation adds an equally important boundary:

> **Trustworthy evidence is necessary, but it is not sufficient. A reliable evaluator must also prove that every applicable requirement was evaluated.**
