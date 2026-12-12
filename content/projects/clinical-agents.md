---
title: Clinical agents
subtitle: An LLM assistant for tumour board preparation, running inside the hospital.
featured: false
research_line: 2
order: 3
status: active
since: 2026
people: [ingrisch, seeling]
partners:
  - CCC München
  - M1 Clinical AI Consultants, Helmholtz Munich
links:
  partner: https://www.helmholtz-munich.de/en/newsroom/news-all/artikel/helmholtz-munich-launches-m1-clinical-ai-consultants-to-bring-ai-research-to-patient-care
key_papers: []
figure: sources
---
Language models that read the patient record and prepare a case for the tumour board: a summary of the disease course, the response to treatment, the open questions. Everything runs inside the hospital.

## Why

Before a tumour board, a physician reads through years of reports to reconstruct what happened to one patient. A language model can draft this overview, but it can also state things that are not in the record. Whether such a system helps depends on how often that happens and whether a clinician can check it.

## What we build

A tumour board assistant on top of the patient timeline in [smartCCC](smartccc). It summarises the course of the disease, classifies the response to treatment from serial radiology reports, and lists open questions for the board. Each generated statement is checked against the source data and shown with its source in the record. The assistant summarises and classifies; it does not make decisions.

We develop the assistant within smartCCC, together with the [M1 Clinical AI Consultants](https://www.helmholtz-munich.de/en/newsroom/news-all/artikel/helmholtz-munich-launches-m1-clinical-ai-consultants-to-bring-ai-research-to-patient-care) of Helmholtz Munich.

## Local by design

Everything we build here runs locally: AI models on premises, storage on premises, in line with data protection rules. No patient data ever leave the hospital.

## How we evaluate

A draft is compared with the source data. Unsupported statements are counted as a safety endpoint of their own. The question that matters in the end is prospective: does the assistant change how a tumour board is prepared? Technical metrics and reader studies are necessary, but they do not show whether AI changes decisions, workflows or outcomes for patients ([Lancet Digital Health 2026](https://doi.org/10.1016/j.landig.2026.100979)). That study has not been done yet.

<!-- claims bank ID used above: F8 (Verified, 12 Dec 2026) -->

## Status

Prototype stage. Students who want to work on this are welcome to get in touch.
