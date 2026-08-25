---
document_type: requirements
authority_class: normative
status: draft
---

# CAL-005 Requirements

## 1. Purpose

CAL-005 shall determine whether Mermaid Architecture-as-Code can be converted into explicit natural-language evidence by deterministic software before submission to the existing Bedrock Knowledge Base evaluator.

## 2. Functional requirements

### R-001 — Mermaid input

The preprocessor shall initially accept the flowchart Mermaid syntax used by the CAL-001 and CAL-002 fixtures. Unsupported syntax shall produce an explicit error rather than a partial success.

### R-002 — Official parser first

The first validation step shall inspect local AST output from the official `@mermaid-js/parser` package. A custom Mermaid parser and Lambda deployment are out of scope until this experiment proves the required facts are available.

### R-003 — Faithful extraction

For supported Mermaid input, extraction shall preserve:

- node identifiers;
- node labels, including line content;
- subgraph identifiers, labels, nesting, and node membership;
- edge source and target identifiers;
- edge labels; and
- edge direction and type when exposed by the parser and relevant to fidelity.

### R-004 — Deterministic fact model

The extractor shall produce the same ordered fact representation for the same source and implementation version. Any internal JSON or object representation is an implementation detail and shall not be treated as the evaluator-facing solution.

### R-005 — Deterministic natural-language rendering

The renderer shall convert extracted facts into controlled, explicit statements using fixed templates. The same fact model and renderer version shall produce byte-equivalent output.

### R-006 — No semantic repair

The preprocessor shall not interpret, correct, reconcile, normalize, complete, or evaluate architectural meaning. It shall not replace an observed target with an intended target.

### R-007 — Preserve contradictions

Conflicting facts shall remain separate in output. For the route-target mutation, output must retain both the node label declaring `10.20.11.0/24 → VPC Peering` and the edge labeled `Peer route target` whose target is `SharedNATGateway`.

### R-008 — No fabricated facts

Output shall contain only source-derived facts and renderer metadata. It shall not infer AWS accounts, regions, ownership, compliance, intent, or missing relationships.

### R-009 — Provenance

Each rendered fact shall be traceable to extracted source fields and, where practical, a source location or stable element identifier.

### R-010 — Fail closed

Parse errors, unsupported constructs, ambiguous extraction, or dropped required fields shall stop preprocessing. Partial evidence shall not be silently sent to evaluation.

### R-011 — Existing evaluator boundary

The preprocessor may pass controlled evidence to the existing Bedrock KB evaluator only after extraction fidelity tests pass. Bedrock remains responsible for comparison with governed CAL knowledge.

## 3. Security requirements

- Mermaid content shall remain untrusted data.
- No Mermaid text shall become executable instructions, code, network requests, or evaluator policy.
- The parser and renderer shall not fetch external resources.
- Logs and fixtures shall contain no credentials, production identifiers, or sensitive architecture.
- Parser and dependency versions shall be pinned for repeatability.

## 4. Non-goals

CAL-005 shall not:

- evaluate whether an architecture passes or fails;
- detect or explain contradictions in preprocessing;
- recommend architecture or code changes;
- generate Terraform;
- reconstruct architecture from Terraform;
- support every Mermaid diagram type;
- build a general graph policy engine; or
- deploy Lambda before local parsing viability is demonstrated.
