---
type: Master's thesis
project: AI-BAY-HEALTH
title: CT and report embeddings for survival prediction in lung cancer
status: open
tags: [6 months, Python · PyTorch, Survival analysis, Co-supervision LMU or TUM]
pdf: /files/msc-thesis-ct-report-embeddings.pdf
apply: 'mailto (group leader), subject "MSc thesis: CT and report embeddings"'
---

## Question
Do frozen foundation-model embeddings of the baseline chest CT and its German radiology report improve survival prediction in lung cancer over age, sex and stage? Does aligning image and text in a shared embedding space add more than concatenating them?

## Context
The Bavarian AI Foundation Model Initiative (AI-BAY-HEALTH) trains encoders for imaging, text and other modalities in one shared embedding space. LMU validates them on routine data behind the hospital firewall. Data come from smartCCC, the FHIR platform of the Munich Comprehensive Cancer Centre, with about 6,500 lung cancer patients. Whether CT and report embeddings carry prognostic information on German routine data is largely untested.

## Approach
- Pipeline: cohort query on smartCCC, image retrieval from PACS, and embedding extraction with frozen public encoders on the in-house GPU cluster. Consortium encoders follow once released.
- Model ladder: clinical Cox baseline; text alone; image alone; clinical plus text, plus image, plus both.
- Alignment experiment: contrastive projection heads trained on local CT-report pairs, compared with concatenation and a pretrained joint space.
- Evaluation: temporal split; C-index, time-dependent AUC, calibration, bootstrap intervals for the gain over the clinical baseline, decision curves.

## You
A computer science or data science MSc student with solid Python and PyTorch, interest in multimodal representation learning and willingness to learn survival analysis. Reading German helps.

## Supervision
Michael Ingrisch (Clinical Data Science, LMU Klinikum). The thesis also needs a co-supervisor and examiner in informatics, at LMU or TUM. If you are interested, get in touch, and we will find a suitable supervisor together.
