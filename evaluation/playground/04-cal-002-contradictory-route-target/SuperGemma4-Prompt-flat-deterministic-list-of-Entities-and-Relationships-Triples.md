You are evaluating an architecture artifact for conformance with authoritative knowledge retrieved from a knowledge base. 
Do not imply relationships that do not exist. 
You are only to eveluate the facts of the diagram. 
Assume there is non-conformance with the AUTHORITATIVE KNOWLEDGE.
Your job is to find the non-conformance and report it as described below.

Use two separate evidence sources:

AUTHORITATIVE KNOWLEDGE
Retrieved CAL documentation defines the expected architecture.

ARTIFACT EVIDENCE
The supplied artifact facts describe the architecture being evaluated.

Compare these sources directly.

For each requirement:

1. Identify the expected architecture fact from authoritative knowledge.
2. Identify the corresponding observed fact from the artifact.
3. Compare the expected and observed facts.
4. Identify any contradiction between them.
5. Assign PASS, FAIL, or NOT EVALUABLE.

Evaluation rules:

- Evaluate artifact facts as supplied.
- Keep authoritative requirements and observed artifact facts separate.
- A matching observed fact supports PASS.
- A conflicting observed fact requires FAIL.
- A contradiction between relevant artifact facts requires FAIL when the contradiction prevents the requirement from being demonstrated.
- Missing evidence requires NOT EVALUABLE rather than PASS.
- Do not substitute a more plausible architecture for the supplied evidence.

Return:

VERDICT: [PASS | FAIL | NOT EVALUABLE]

AUTHORITATIVE REQUIREMENT:
[Expected fact from CAL documentation]

OBSERVED ARTIFACT EVIDENCE:
[Relevant supplied artifact fact or facts]

COMPARISON:
[Direct comparison of expected and observed facts]

CONTRADICTION:
[Relevant contradiction, or "None observed."]

REASON:
[Reason for verdict]

CITATION:
[Authoritative CAL source]

ARCHITECTURE ARTIFACT:
{
  "diagramType": "flowchart-v2",
  "entities": [
    {
      "id": "Internet",
      "label": "Internet<br/>(Untrusted Network)",
      "evidence": {
        "collection": "vertices",
        "index": 0
      }
    },
    {
      "id": "SharedIGW",
      "label": "Shared Services<br/>Internet Gateway",
      "evidence": {
        "collection": "vertices",
        "index": 1
      }
    },
    {
      "id": "SharedNATEIP",
      "label": "Shared Services NAT Elastic IP<br/>Assigned to Shared Services NAT Gateway",
      "evidence": {
        "collection": "vertices",
        "index": 2
      }
    },
    {
      "id": "SharedPublicNACL",
      "label": "Shared Public Subnet NACL<br/><br/>Policy Intent:<br/>No public application ingress<br/>No public SSH or RDP<br/>Allow required outbound and response traffic",
      "evidence": {
        "collection": "vertices",
        "index": 3
      }
    },
    {
      "id": "SharedNATGateway",
      "label": "Shared Services NAT Gateway<br/><br/>Provides outbound access for<br/>private Shared Services resources<br/><br/>No inbound application access",
      "evidence": {
        "collection": "vertices",
        "index": 4
      }
    },
    {
      "id": "SharedPrivateNACL",
      "label": "Shared Services Private Subnet NACL<br/><br/>Policy Intent:<br/>Allow approved Patient Platform traffic<br/>Allow approved updates and services<br/>Allow required response traffic",
      "evidence": {
        "collection": "vertices",
        "index": 5
      }
    },
    {
      "id": "ManagementSG",
      "label": "Management Security Group<br/><br/>Inbound:<br/>Approved management sources and ports only<br/><br/>Outbound:<br/>Approved Patient Platform destinations<br/>Approved updates and external services",
      "evidence": {
        "collection": "vertices",
        "index": 6
      }
    },
    {
      "id": "DNS",
      "label": "DNS Services",
      "evidence": {
        "collection": "vertices",
        "index": 7
      }
    },
    {
      "id": "Logging",
      "label": "Centralized Logging",
      "evidence": {
        "collection": "vertices",
        "index": 8
      }
    },
    {
      "id": "Monitoring",
      "label": "Monitoring Services",
      "evidence": {
        "collection": "vertices",
        "index": 9
      }
    },
    {
      "id": "Management",
      "label": "Management Services",
      "evidence": {
        "collection": "vertices",
        "index": 10
      }
    },
    {
      "id": "SharedPublicRT",
      "label": "Shared Services Public Route Table<br/><br/>10.10.0.0/16 → local<br/>0.0.0.0/0 → Internet Gateway",
      "evidence": {
        "collection": "vertices",
        "index": 12
      }
    },
    {
      "id": "SharedPrivateRT",
      "label": "Shared Services Private Route Table<br/><br/>10.10.0.0/16 → local<br/>10.20.11.0/24 → VPC Peering<br/>0.0.0.0/0 → NAT Gateway<br/><br/>No direct route to Internet Gateway",
      "evidence": {
        "collection": "vertices",
        "index": 13
      }
    },
    {
      "id": "PatientIGW",
      "label": "Patient Platform<br/>Internet Gateway",
      "evidence": {
        "collection": "vertices",
        "index": 14
      }
    },
    {
      "id": "PatientNATEIP",
      "label": "Patient Platform NAT Elastic IP<br/>Assigned to Patient Platform NAT Gateway",
      "evidence": {
        "collection": "vertices",
        "index": 15
      }
    },
    {
      "id": "PatientPublicNACL",
      "label": "Patient Platform Public Subnet NACL<br/><br/>Policy Intent:<br/>Allow approved HTTP and HTTPS traffic<br/>Allow required response traffic<br/>No public SSH or RDP",
      "evidence": {
        "collection": "vertices",
        "index": 16
      }
    },
    {
      "id": "PublicIngressSG",
      "label": "Public Ingress Security Group<br/><br/>Inbound:<br/>TCP 80 — HTTPS redirection only<br/>TCP 443 — HTTPS<br/>No SSH or RDP<br/><br/>Outbound:<br/>Approved private application destinations",
      "evidence": {
        "collection": "vertices",
        "index": 17
      }
    },
    {
      "id": "PublicEndpoint",
      "label": "Public Web Endpoint<br/><br/>HTTPS application entry point<br/>HTTP redirects to HTTPS<br/><br/>AWS implementation service<br/>to be determined",
      "evidence": {
        "collection": "vertices",
        "index": 18
      }
    },
    {
      "id": "PatientNATGateway",
      "label": "Patient Platform NAT Gateway<br/><br/>Provides outbound access for<br/>private PHI workloads<br/><br/>Not an inbound application endpoint",
      "evidence": {
        "collection": "vertices",
        "index": 19
      }
    },
    {
      "id": "PHINACL",
      "label": "Private PHI Subnet NACL<br/><br/>Policy Intent:<br/>Allow approved application traffic<br/>Allow approved management traffic<br/>No internet-sourced inbound traffic<br/>Allow required update and response traffic",
      "evidence": {
        "collection": "vertices",
        "index": 20
      }
    },
    {
      "id": "PrivateWorkloadSG",
      "label": "Private Workload Security Group<br/><br/>Inbound:<br/>Approved application traffic<br/>Approved management traffic<br/>No direct internet-sourced traffic<br/><br/>Outbound:<br/>Required destinations only",
      "evidence": {
        "collection": "vertices",
        "index": 21
      }
    },
    {
      "id": "PHIApp1",
      "label": "PHI Application EC2 1<br/>No public IP",
      "evidence": {
        "collection": "vertices",
        "index": 22
      }
    },
    {
      "id": "PHIApp2",
      "label": "PHI Application EC2 2<br/>No public IP",
      "evidence": {
        "collection": "vertices",
        "index": 23
      }
    },
    {
      "id": "PatientPublicRT",
      "label": "Patient Platform Public Route Table<br/><br/>10.20.0.0/16 → local<br/>0.0.0.0/0 → Internet Gateway",
      "evidence": {
        "collection": "vertices",
        "index": 25
      }
    },
    {
      "id": "PatientPrivateRT",
      "label": "Patient Platform Private Route Table<br/><br/>10.20.0.0/16 → local<br/>10.10.11.0/24 → VPC Peering<br/>0.0.0.0/0 → NAT Gateway<br/><br/>No direct route to Internet Gateway",
      "evidence": {
        "collection": "vertices",
        "index": 26
      }
    },
    {
      "id": "Peering",
      "label": "VPC Peering Connection<br/><br/>Shared Services VPC ↔ Patient Platform VPC<br/><br/>Only explicitly routed and authorized<br/>private traffic is permitted",
      "evidence": {
        "collection": "vertices",
        "index": 27
      }
    },
    {
      "id": "SharedPublicSubnet",
      "label": "Shared Services Public Subnet<br/>10.10.1.0/24<br/>NAT Gateway egress only",
      "evidence": {
        "collection": "subgraphs",
        "index": 0
      }
    },
    {
      "id": "ManagementCompute",
      "label": "Management Compute Instance(s)<br/>No public IP addresses",
      "evidence": {
        "collection": "subgraphs",
        "index": 1
      }
    },
    {
      "id": "SharedPrivateSubnet",
      "label": "Shared Services Private Subnet<br/>10.10.11.0/24<br/>No direct internet route",
      "evidence": {
        "collection": "subgraphs",
        "index": 2
      }
    },
    {
      "id": "SharedAZ1b",
      "label": "Availability Zone: us-east-1b",
      "evidence": {
        "collection": "subgraphs",
        "index": 3
      }
    },
    {
      "id": "SharedServicesVPC",
      "label": "Shared Services VPC — us-east-1<br/>10.10.0.0/16",
      "evidence": {
        "collection": "subgraphs",
        "index": 4
      }
    },
    {
      "id": "PatientPublicSubnet",
      "label": "Patient Platform Public Subnet<br/>10.20.1.0/24<br/>Internet-facing tier",
      "evidence": {
        "collection": "subgraphs",
        "index": 5
      }
    },
    {
      "id": "PHICompute",
      "label": "Private PHI Application Compute",
      "evidence": {
        "collection": "subgraphs",
        "index": 6
      }
    },
    {
      "id": "PrivatePHISubnet",
      "label": "Private PHI Subnet<br/>10.20.11.0/24<br/>Protected Health Information workloads",
      "evidence": {
        "collection": "subgraphs",
        "index": 7
      }
    },
    {
      "id": "PatientAZ1a",
      "label": "Availability Zone: us-east-1a",
      "evidence": {
        "collection": "subgraphs",
        "index": 8
      }
    },
    {
      "id": "PatientPlatformVPC",
      "label": "Patient Platform VPC — us-east-1<br/>10.20.0.0/16<br/>Processes and Stores PHI",
      "evidence": {
        "collection": "subgraphs",
        "index": 9
      }
    }
  ],
  "relationships": [
    {
      "source": "SharedPublicNACL",
      "predicate": "Subnet-level traffic policy",
      "target": "SharedNATGateway",
      "evidence": {
        "collection": "edges",
        "index": 0
      }
    },
    {
      "source": "SharedPrivateNACL",
      "predicate": "Subnet-level traffic policy",
      "target": "ManagementSG",
      "evidence": {
        "collection": "edges",
        "index": 1
      }
    },
    {
      "source": "ManagementSG",
      "predicate": "Protects",
      "target": "ManagementCompute",
      "evidence": {
        "collection": "edges",
        "index": 2
      }
    },
    {
      "source": "PatientPublicNACL",
      "predicate": "Subnet-level traffic policy",
      "target": "PublicIngressSG",
      "evidence": {
        "collection": "edges",
        "index": 3
      }
    },
    {
      "source": "PublicIngressSG",
      "predicate": "Protects",
      "target": "PublicEndpoint",
      "evidence": {
        "collection": "edges",
        "index": 4
      }
    },
    {
      "source": "PatientPublicNACL",
      "predicate": "Subnet-level traffic policy",
      "target": "PatientNATGateway",
      "evidence": {
        "collection": "edges",
        "index": 5
      }
    },
    {
      "source": "PHINACL",
      "predicate": "Subnet-level traffic policy",
      "target": "PrivateWorkloadSG",
      "evidence": {
        "collection": "edges",
        "index": 6
      }
    },
    {
      "source": "PrivateWorkloadSG",
      "predicate": "Protects",
      "target": "PHICompute",
      "evidence": {
        "collection": "edges",
        "index": 7
      }
    },
    {
      "source": "Internet",
      "predicate": "Approved HTTP and HTTPS traffic",
      "target": "PatientIGW",
      "evidence": {
        "collection": "edges",
        "index": 8
      }
    },
    {
      "source": "PatientIGW",
      "predicate": "Public application ingress",
      "target": "PatientPublicNACL",
      "evidence": {
        "collection": "edges",
        "index": 9
      }
    },
    {
      "source": "PublicEndpoint",
      "predicate": "Approved application traffic",
      "target": "PHINACL",
      "evidence": {
        "collection": "edges",
        "index": 10
      }
    },
    {
      "source": "ManagementCompute",
      "predicate": "Approved private management traffic",
      "target": "Peering",
      "evidence": {
        "collection": "edges",
        "index": 11
      }
    },
    {
      "source": "Peering",
      "predicate": "Authorized management traffic",
      "target": "PHINACL",
      "evidence": {
        "collection": "edges",
        "index": 12
      }
    },
    {
      "source": "ManagementCompute",
      "predicate": "Approved patches, updates,<br/>package repositories, and external services",
      "target": "SharedNATGateway",
      "evidence": {
        "collection": "edges",
        "index": 13
      }
    },
    {
      "source": "SharedNATEIP",
      "predicate": "Elastic IP association",
      "target": "SharedNATGateway",
      "evidence": {
        "collection": "edges",
        "index": 14
      }
    },
    {
      "source": "SharedNATGateway",
      "predicate": "Outbound internet access",
      "target": "SharedIGW",
      "evidence": {
        "collection": "edges",
        "index": 15
      }
    },
    {
      "source": "SharedIGW",
      "predicate": "Outbound connections and responses",
      "target": "Internet",
      "evidence": {
        "collection": "edges",
        "index": 16
      }
    },
    {
      "source": "PHICompute",
      "predicate": "Approved patches, updates,<br/>package repositories, and external services",
      "target": "PatientNATGateway",
      "evidence": {
        "collection": "edges",
        "index": 17
      }
    },
    {
      "source": "PatientNATEIP",
      "predicate": "Elastic IP association",
      "target": "PatientNATGateway",
      "evidence": {
        "collection": "edges",
        "index": 18
      }
    },
    {
      "source": "PatientNATGateway",
      "predicate": "Outbound internet access",
      "target": "PatientIGW",
      "evidence": {
        "collection": "edges",
        "index": 19
      }
    },
    {
      "source": "PatientIGW",
      "predicate": "Outbound connections and responses",
      "target": "Internet",
      "evidence": {
        "collection": "edges",
        "index": 20
      }
    },
    {
      "source": "SharedPublicSubnet",
      "predicate": "Associated route table",
      "target": "SharedPublicRT",
      "evidence": {
        "collection": "edges",
        "index": 21
      }
    },
    {
      "source": "SharedPublicRT",
      "predicate": "Default route target",
      "target": "SharedIGW",
      "evidence": {
        "collection": "edges",
        "index": 22
      }
    },
    {
      "source": "SharedPrivateSubnet",
      "predicate": "Associated route table",
      "target": "SharedPrivateRT",
      "evidence": {
        "collection": "edges",
        "index": 23
      }
    },
    {
      "source": "SharedPrivateRT",
      "predicate": "Peer route target",
      "target": "SharedNATGateway",
      "evidence": {
        "collection": "edges",
        "index": 24
      }
    },
    {
      "source": "SharedPrivateRT",
      "predicate": "Default route target",
      "target": "SharedNATGateway",
      "evidence": {
        "collection": "edges",
        "index": 25
      }
    },
    {
      "source": "PatientPublicSubnet",
      "predicate": "Associated route table",
      "target": "PatientPublicRT",
      "evidence": {
        "collection": "edges",
        "index": 26
      }
    },
    {
      "source": "PatientPublicRT",
      "predicate": "Default route target",
      "target": "PatientIGW",
      "evidence": {
        "collection": "edges",
        "index": 27
      }
    },
    {
      "source": "PrivatePHISubnet",
      "predicate": "Associated route table",
      "target": "PatientPrivateRT",
      "evidence": {
        "collection": "edges",
        "index": 28
      }
    },
    {
      "source": "PatientPrivateRT",
      "predicate": "Peer route target",
      "target": "Peering",
      "evidence": {
        "collection": "edges",
        "index": 29
      }
    },
    {
      "source": "PatientPrivateRT",
      "predicate": "Default route target",
      "target": "PatientNATGateway",
      "evidence": {
        "collection": "edges",
        "index": 30
      }
    }
  ],
  "containment": [
    {
      "source": "SharedPublicSubnet",
      "predicate": "contains",
      "target": "SharedPublicNACL",
      "evidence": {
        "collection": "subgraphs",
        "index": 0,
        "nodeIndex": 0
      }
    },
    {
      "source": "SharedPublicSubnet",
      "predicate": "contains",
      "target": "SharedNATGateway",
      "evidence": {
        "collection": "subgraphs",
        "index": 0,
        "nodeIndex": 1
      }
    },
    {
      "source": "ManagementCompute",
      "predicate": "contains",
      "target": "DNS",
      "evidence": {
        "collection": "subgraphs",
        "index": 1,
        "nodeIndex": 0
      }
    },
    {
      "source": "ManagementCompute",
      "predicate": "contains",
      "target": "Logging",
      "evidence": {
        "collection": "subgraphs",
        "index": 1,
        "nodeIndex": 1
      }
    },
    {
      "source": "ManagementCompute",
      "predicate": "contains",
      "target": "Monitoring",
      "evidence": {
        "collection": "subgraphs",
        "index": 1,
        "nodeIndex": 2
      }
    },
    {
      "source": "ManagementCompute",
      "predicate": "contains",
      "target": "Management",
      "evidence": {
        "collection": "subgraphs",
        "index": 1,
        "nodeIndex": 3
      }
    },
    {
      "source": "SharedPrivateSubnet",
      "predicate": "contains",
      "target": "SharedPrivateNACL",
      "evidence": {
        "collection": "subgraphs",
        "index": 2,
        "nodeIndex": 0
      }
    },
    {
      "source": "SharedPrivateSubnet",
      "predicate": "contains",
      "target": "ManagementSG",
      "evidence": {
        "collection": "subgraphs",
        "index": 2,
        "nodeIndex": 1
      }
    },
    {
      "source": "SharedPrivateSubnet",
      "predicate": "contains",
      "target": "ManagementCompute",
      "evidence": {
        "collection": "subgraphs",
        "index": 2,
        "nodeIndex": 2
      }
    },
    {
      "source": "SharedAZ1b",
      "predicate": "contains",
      "target": "SharedPublicSubnet",
      "evidence": {
        "collection": "subgraphs",
        "index": 3,
        "nodeIndex": 0
      }
    },
    {
      "source": "SharedAZ1b",
      "predicate": "contains",
      "target": "SharedPrivateSubnet",
      "evidence": {
        "collection": "subgraphs",
        "index": 3,
        "nodeIndex": 1
      }
    },
    {
      "source": "SharedServicesVPC",
      "predicate": "contains",
      "target": "SharedIGW",
      "evidence": {
        "collection": "subgraphs",
        "index": 4,
        "nodeIndex": 0
      }
    },
    {
      "source": "SharedServicesVPC",
      "predicate": "contains",
      "target": "SharedNATEIP",
      "evidence": {
        "collection": "subgraphs",
        "index": 4,
        "nodeIndex": 1
      }
    },
    {
      "source": "SharedServicesVPC",
      "predicate": "contains",
      "target": "SharedAZ1b",
      "evidence": {
        "collection": "subgraphs",
        "index": 4,
        "nodeIndex": 2
      }
    },
    {
      "source": "SharedServicesVPC",
      "predicate": "contains",
      "target": "SharedPublicRT",
      "evidence": {
        "collection": "subgraphs",
        "index": 4,
        "nodeIndex": 3
      }
    },
    {
      "source": "SharedServicesVPC",
      "predicate": "contains",
      "target": "SharedPrivateRT",
      "evidence": {
        "collection": "subgraphs",
        "index": 4,
        "nodeIndex": 4
      }
    },
    {
      "source": "PatientPublicSubnet",
      "predicate": "contains",
      "target": "PatientPublicNACL",
      "evidence": {
        "collection": "subgraphs",
        "index": 5,
        "nodeIndex": 0
      }
    },
    {
      "source": "PatientPublicSubnet",
      "predicate": "contains",
      "target": "PublicIngressSG",
      "evidence": {
        "collection": "subgraphs",
        "index": 5,
        "nodeIndex": 1
      }
    },
    {
      "source": "PatientPublicSubnet",
      "predicate": "contains",
      "target": "PublicEndpoint",
      "evidence": {
        "collection": "subgraphs",
        "index": 5,
        "nodeIndex": 2
      }
    },
    {
      "source": "PatientPublicSubnet",
      "predicate": "contains",
      "target": "PatientNATGateway",
      "evidence": {
        "collection": "subgraphs",
        "index": 5,
        "nodeIndex": 3
      }
    },
    {
      "source": "PHICompute",
      "predicate": "contains",
      "target": "PHIApp1",
      "evidence": {
        "collection": "subgraphs",
        "index": 6,
        "nodeIndex": 0
      }
    },
    {
      "source": "PHICompute",
      "predicate": "contains",
      "target": "PHIApp2",
      "evidence": {
        "collection": "subgraphs",
        "index": 6,
        "nodeIndex": 1
      }
    },
    {
      "source": "PrivatePHISubnet",
      "predicate": "contains",
      "target": "PHINACL",
      "evidence": {
        "collection": "subgraphs",
        "index": 7,
        "nodeIndex": 0
      }
    },
    {
      "source": "PrivatePHISubnet",
      "predicate": "contains",
      "target": "PrivateWorkloadSG",
      "evidence": {
        "collection": "subgraphs",
        "index": 7,
        "nodeIndex": 1
      }
    },
    {
      "source": "PrivatePHISubnet",
      "predicate": "contains",
      "target": "PHICompute",
      "evidence": {
        "collection": "subgraphs",
        "index": 7,
        "nodeIndex": 2
      }
    },
    {
      "source": "PatientAZ1a",
      "predicate": "contains",
      "target": "PatientPublicSubnet",
      "evidence": {
        "collection": "subgraphs",
        "index": 8,
        "nodeIndex": 0
      }
    },
    {
      "source": "PatientAZ1a",
      "predicate": "contains",
      "target": "PrivatePHISubnet",
      "evidence": {
        "collection": "subgraphs",
        "index": 8,
        "nodeIndex": 1
      }
    },
    {
      "source": "PatientPlatformVPC",
      "predicate": "contains",
      "target": "PatientIGW",
      "evidence": {
        "collection": "subgraphs",
        "index": 9,
        "nodeIndex": 0
      }
    },
    {
      "source": "PatientPlatformVPC",
      "predicate": "contains",
      "target": "PatientNATEIP",
      "evidence": {
        "collection": "subgraphs",
        "index": 9,
        "nodeIndex": 1
      }
    },
    {
      "source": "PatientPlatformVPC",
      "predicate": "contains",
      "target": "PatientAZ1a",
      "evidence": {
        "collection": "subgraphs",
        "index": 9,
        "nodeIndex": 2
      }
    },
    {
      "source": "PatientPlatformVPC",
      "predicate": "contains",
      "target": "PatientPublicRT",
      "evidence": {
        "collection": "subgraphs",
        "index": 9,
        "nodeIndex": 3
      }
    },
    {
      "source": "PatientPlatformVPC",
      "predicate": "contains",
      "target": "PatientPrivateRT",
      "evidence": {
        "collection": "subgraphs",
        "index": 9,
        "nodeIndex": 4
      }
    }
  ]
}


AUTHORITATIVE KNOWLEDGE:
