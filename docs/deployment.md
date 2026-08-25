---
document_type: deployment
authority_class: descriptive
status: draft
---

# Deployment

No deployment is part of the initial CAL-005 milestone.

The sequence is:

1. inspect parser AST locally;
2. prove local extraction and rendering fidelity;
3. re-run the existing Bedrock KB evaluation using preserved evidence; and
4. package the same code for Lambda only if the earlier steps succeed.

Any Lambda design must retain byte-equivalent rendering, pinned dependencies, read-only input access, limited output access, and no infrastructure mutation permissions.
