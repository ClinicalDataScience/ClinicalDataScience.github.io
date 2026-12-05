---
title: smartCCC
subtitle: Real-world oncology data for the CCC München.
featured: true
research_line: 1
order: 1
status: active
since: 2026
people: [ingrisch, seeling]
partners:
  - Comprehensive Cancer Center München (CCC München LMU/TUM), Research Programme 6
  - CCC IT team
links:
  code: https://github.com/ClinicalDataScience
key_papers: []        # BibTeX keys; the paper describing the resource is in preparation
figure: timelines
---
The interoperable, semantic data platform of the Munich Comprehensive Cancer Centre. It brings routine oncology records of more than 60,000 cancer patients into one queryable resource, most of them linked to imaging and radiology reports. All data stay inside the hospital.

## Why

A cancer diagnosis is followed by months or years of imaging, pathology, laboratory tests and therapy. Each step is documented in a different system and a different format. The information needed for a decision, or for a research question, is rarely available in one piece.

We use routine care data by design: it covers the patients that trials exclude, at a scale and speed no prospective cohort can match. Our goal is real-world evidence: reliable answers to clinical questions that randomised trials cannot or will not address. Results of clinical trials do not always hold up in clinical care. With routine care data, the effect of a treatment can be evaluated in the patients who actually receive it.

## What it is

smartCCC is the integrated data foundation of the Comprehensive Cancer Center Munich: one FHIR record per cancer patient that brings together tumour documentation, imaging and reports, ready for AI on-site.

- **Built on the tumour documentation.** smartCCC builds on the CCC's tumour documentation and extends it with imaging and the clinical record. Imaging studies are linked directly from the PACS.
- **One record per patient.** Each patient record combines staging (TNM), grading, morphology (ICD-O-3), performance status, procedures and survival.
- **Open standards.** smartCCC is built on international standards (HL7 FHIR R4, oBDS) rather than a proprietary warehouse, so tools and methods transfer to other sites.
- **Queryable and current.** Cohorts are defined in code, and a definition can be rerun and audited. A live dashboard shows the current data holdings at any time. Primary data sources are added continuously.
- **Two hospitals.** smartCCC is designed for both Munich university hospitals: it runs at LMU, and the TUM rollout is planned.

<!-- claims bank IDs used above: one-liner, G4, D2 (without number), D3, U2, D5 (verified), U4. All except D5 are "To verify" in the bank. -->

## What we do with it

smartCCC serves two purposes.

**Support of clinical care.** A data foundation close to care, for example for tumour documentation and for tumour board preparation.

**Real-world evidence.** Data collected in routine care as a basis for evidence, up to the emulation of target trials.

Within these:

- **Clinical questions with clinical partners.** Clinical departments join one cancer type at a time: the department sets the question, smartCCC delivers the data and analysis.
- **Imaging biomarkers at scale.** Body composition is computed automatically from routine CT and stored next to the clinical record. A first study tests its prognostic value in colorectal cancer.
- **Evaluation of foundation models.** Medical foundation models are evaluated on smartCCC's real-world data. It supplies the lung cancer cohort for our [AI-BAY-HEALTH](ai-bay-health) subproject.
- **AI on-site.** smartCCC runs an AI agent on-site: a local language model answers questions about the cohort in natural language, using purpose-built query tools, and no data leaves the hospital network. The same record is the basis for our work on [clinical agents](clinical-agents).

<!-- claims bank IDs used above: G2, A4, R4, A1 (all "To verify"). Not from the bank: the body composition study. -->
<!-- verify with Michael: whether the body composition study may be named before publication -->

## Governance

smartCCC is governed by the CCC: the clinicians who generate the data decide how it is used. It is led scientifically by Michael Ingrisch (LMU) and run with the CCC IT team. Analysis code  runs only inside the secure environment, so no patient data ever leaves it.

<!-- claims bank IDs used above: U3 (wording to be confirmed with the CCC board), G1, G3 -->

## Data quality

smartCCC holds data from routine care. We measure the completeness of the data for each cancer type and close gaps with targeted extraction from the clinical record. We report the limits of the data with every analysis.

<!-- claims bank ID used above: F4 -->

## Status

In operation at LMU Klinikum since 2026. A paper describing the resource is in preparation.
