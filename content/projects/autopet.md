---
title: autoPET
subtitle: Lesion segmentation in whole-body PET/CT, tested across tracers and centres.
featured: false
research_line: 2
order: 2
status: active
since: 2022
people: [dexl, jeblick, ingrisch]
partners:
  - University Hospital Tübingen (Thomas Küstner)
  - PD Dr. Maurice Heimer, Department of Radiology, LMU University Hospital
  - Prof. Dr. Clemens Cyran, Department of Radiology, LMU University Hospital
links:
  challenge: https://autopet.grand-challenge.org   # site of the first edition
key_papers: [jeblickWholeBodyPsma2026]        # BibTeX keys: autoPET I (Nat Mach Intell 2024), autoPET II (J Nucl Med 2026), autoPET III (Med Image Anal, doi 10.1016/j.media.2026.104400), Heimer et al. (EJNMMI 2026)
figure: cases
---
An international challenge series on automated tumour lesion segmentation in whole-body PET/CT, held at MICCAI every year since 2022. We organise it together with University Hospital Tübingen. The datasets are public.

## Why

PET/CT shows tumour lesions across the whole body. Measuring total tumour burden means segmenting every lesion, which is too laborious for routine reporting. Automated segmentation could make tumour burden a routine measurement, if the models work on data from other scanners, centres and tracers.

## The series

- **autoPET I** asked how well fully automated segmentation works on FDG PET/CT ([Nature Machine Intelligence 2024](https://doi.org/10.1038/s42256-024-00912-9)).
- **autoPET II** trained on FDG data from one centre and tested on other centres, other patient groups and a second tracer, PSMA. Performance dropped substantially outside the training domain ([Journal of Nuclear Medicine 2026](https://doi.org/10.2967/jnumed.125.270260)).
- **autoPET III** added 597 PSMA PET/CT studies from LMU to the training data and tested on four combinations of tracer and centre, two of them unseen ([Medical Image Analysis](https://doi.org/10.1016/j.media.2026.104400)).
- **autoPET IV and V** moved to interactive segmentation, where a model refines its result from a few corrections by the reader.

## What we learnt

Among the best teams, performance varies more with the patient and the difficulty of the case than with the choice of algorithm. A leaderboard rank therefore says little about how a model behaves on the next patient.

We also took the winning autoPET III model to an independent lung cancer cohort from our own hospital and asked what its segmentations mean for staging ([EJNMMI 2026](https://doi.org/10.1007/s00259-025-07677-2)). The model found 95.8% of the lesions. Staging from its masks alone still matched the reference stage in only 207 of 306 patients, mostly because false-positive lesions led to a stage that was too high. A good segmentation score does not yet make a staging tool.

## Status

Active. A sixth edition is in preparation.
