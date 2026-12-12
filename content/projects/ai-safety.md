---
title: AI safety
subtitle: When imaging AI is wrong, and how to see it coming.
featured: false
research_line: 2
order: 4
status: active
people: [ingrisch, topalis]
partners:
  - Prof. Stefanie Remmele, HAW Landshut
  - deepc
funding: Central Innovation Programme for SMEs (ZIM), German Federal Ministry for Economic Affairs and Energy
links:
  partner: https://www.deepc.ai/
figure: null
---
AI models in radiology are sometimes wrong. In this joint project with HAW Landshut and deepc we study these wrong predictions: under which circumstances they occur, how to identify them, and in which subgroups of patients a model is more likely to be wrong.

## Why

Knowing where a model fails serves two purposes.

- **Inform the reader.** When a model is likely to be wrong for a given examination, the radiologist reading it can be told.
- **Improve the model.** When a subgroup with more errors is found, the model can be retrained or fine-tuned on that subgroup.

## Approach

We work with custom models that detect intracranial haemorrhage on CT. The ground truth comes from the radiology reports: language models extract it from the report text. Comparing predictions with this ground truth across many examinations shows where the errors concentrate.

## Where this leads

The aim is to monitor AI models in clinical operation. A model in routine use needs surveillance: its errors must be detected and corrected, its performance must be watched for drift as patients, scanners and protocols change, and the feedback of radiologists must flow back into it. Most hospitals cannot do this today, and it is one reason why technically mature models rarely reach routine care ([Lancet Digital Health 2026](https://doi.org/10.1016/j.landig.2026.100979)). Knowing where and why a model fails is the first step. In operation, the same comparison with ground truth from the reports could run on every new examination.

<!-- claims bank ID used above: F10 (vision, no monitoring results yet) -->

## Status

Active.
