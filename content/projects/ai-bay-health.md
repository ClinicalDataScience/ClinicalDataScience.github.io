---
title: AI-BAY-HEALTH
subtitle: A Bavarian medical foundation model.
featured: false
research_line: 2
order: 1
status: active
since: 2026
people: [ingrisch]
partners:
  - AI-BAY-HEALTH consortium
  - Digital Medicine, LMU (Björn Eskofier)
funding: Bavarian AI Foundation Model Initiative, Bavarian State Ministry of Science and the Arts (StMWK)
links:
  project: https://ai-bay-health.github.io/ai-bay-health-site/
  thesis: /join#msc-ct-report-embeddings
key_papers: []
figure: embeddings
---
Eight Bavarian institutions build one model across imaging, pathology, omics, signals, text and records. Our subproject predicts survival in lung cancer from CT and radiology reports, built on smartCCC.

## Our part: clinical validation

The consortium trains encoders for images, text and other modalities that share one embedding space. A foundation model is only useful in a hospital if its representations carry clinical information on that hospital's own data. We test this at LMU Klinikum, on routine data, behind the hospital firewall.

## Question

Do frozen foundation-model embeddings of the baseline chest CT and its German radiology report improve survival prediction in lung cancer over age, sex and stage?

## Approach

- **Cohort.** Lung cancer patients from [smartCCC](smartccc), about 6,500 in total, with the baseline chest CT and its report retrieved from the PACS.
- **Models.** A clinical Cox model as baseline. Then text alone, image alone, and both added to the baseline. All probes are linear and trained on frozen features.
- **Encoders.** Public encoders first, the consortium's encoders as soon as they are released.
- **Evaluation.** Temporal split. C-index, time-dependent AUC, calibration, and confidence intervals for the gain over the clinical baseline.

<!-- verify before publishing: "about 6,500 lung cancer patients" -->

Reports often state the extent of disease, so text embeddings partly encode stage. The question is therefore the gain over the clinical baseline, not the stand-alone performance.

## Scope

Single centre, retrospective, internal validation. No patient data leave the hospital; only aggregate results do.

## Status

Started in 2026. A [Master's thesis](/join#msc-ct-report-embeddings) on this question is open.

<!-- Acknowledgement required in publications: "This work was supported through the Bavarian AI-Foundation Model Initiative (AI-Bay.eu), funded by the Bavarian State Ministry of Science and the Arts (StMWK)." -->
<!-- verify with Michael: naming Björn Eskofier as partner on the public page -->
