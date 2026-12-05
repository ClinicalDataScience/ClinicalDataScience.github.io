---
title: AI in thoracic imaging
subtitle: AI for chest imaging, with the German Center for Lung Research (DZL).
featured: false
research_line: 3
order: 1
status: active
people: [jeblick, topalis]
partners:
  - Thoracic radiology, LMU University Hospital
  - Comprehensive Pneumology Center Munich (CPC-M), German Center for Lung Research (DZL)
  - Université Laval, Québec (IUCPQ research centre)
links:
  preprint: https://arxiv.org/abs/2611.12817
key_papers: []        # candidate: LUCQUE preprint (arXiv 2611.12817)
figure: modelToData
---
A subgroup led by Katharina Jeblick. It develops and tests AI for chest imaging together with thoracic radiology at LMU and the German Center for Lung Research (DZL).

## Background

The chest radiograph is the most frequent examination in radiology, and chest CT is central to the diagnosis of lung disease. Earlier work of the group asked whether AI for chest radiographs holds up outside the data it was trained on: external validation across several clinical cohorts ([Scientific Reports 2022](https://doi.org/10.1038/s41598-022-16514-7)), its effect on reporting accuracy ([Investigative Radiology 2022](https://doi.org/10.1097/RLI.0000000000000813)), and the detection of images a model was not built for ([Medical Physics 2024](https://doi.org/10.1002/mp.16790)).

## Current work

The current focus is lung cancer screening with low-dose CT. AI tools for screening are mostly evaluated on private datasets or on public ones with inconsistent annotations, so results are hard to reproduce and to compare.

Together with Université Laval in Québec we built LUCQUE, a dataset for independent evaluation of such tools ([preprint, arXiv 2026](https://arxiv.org/abs/2611.12817)). It holds 1,678 baseline screening CTs from 1,678 participants, with expert segmentations of 1,776 lung nodules and 60 cysts and lesion characteristics based on Lung-RADS. Access follows a model-to-data approach: the code of the user runs on the platform that hosts the data, and the images stay where they are.

<!-- verify with Katharina: wording of the group's role in LUCQUE (shared first author Johanna Topalis, last author Katharina Jeblick), and whether further current projects should be named. Source: arXiv abstract only; preprint, not peer reviewed. -->

## Status

Active.
