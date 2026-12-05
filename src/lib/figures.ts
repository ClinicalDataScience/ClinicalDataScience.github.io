// Loads figure modules from design/figures/ for the pages that mount them.
// Each page loads stage.js, then _sketch.js if a figure needs it, then only the figures it shows.
// The alt text describes what each figure draws; it belongs to the figure, not to the page copy.
import { FIGURE_NAMES } from './figure-names.mjs';
import siteJs from '../../design/site.js?url';
import stage from '../../design/figures/stage.js?url';
import sketch from '../../design/figures/_sketch.js?url';
import timelines from '../../design/figures/timelines.js?url';
import evidence from '../../design/figures/evidence.js?url';
import embeddings from '../../design/figures/embeddings.js?url';
import cases from '../../design/figures/cases.js?url';
import modelToData from '../../design/figures/model-to-data.js?url';
import sources from '../../design/figures/sources.js?url';

type Fig = { src: string; sketch: boolean; alt: string };

export const FIGURES: Record<string, Fig> = {
  timelines: {
    src: timelines, sketch: false,
    alt: 'Patient timelines with clinical events from several hospital systems, flowing into the smartCCC clinical data repository.',
  },
  evidence: {
    src: evidence, sketch: true,
    alt: 'Images, reports and patient records from routine care flow into one point. From it a survival plot draws in, labelled evidence. The plot is schematic.',
  },
  embeddings: {
    src: embeddings, sketch: true,
    alt: 'A CT slice and a radiology report each pass a frozen encoder. Together with age, sex and stage they flow into one survival model, compared against the clinical baseline.',
  },
  cases: {
    src: cases, sketch: true,
    alt: 'PET/CT cases flow into several algorithms. A schematic plot shows one column per patient and one mark per algorithm: columns differ a lot, marks within a column sit close together.',
  },
  modelToData: {
    src: modelToData, sketch: true,
    alt: 'A model enters a data platform that holds screening CTs of the chest. The images stay on the platform; only results leave.',
  },
  sources: {
    src: sources, sketch: true,
    alt: 'A patient timeline with reports, CT, pathology and therapy. Below it a tumour board draft: each statement is linked to the event it comes from, and one statement without a source is marked.',
  },
};

for (const name of FIGURE_NAMES) {
  if (!FIGURES[name]) throw new Error(`Figure ${name} is listed in figure-names.mjs but has no file in figures.ts`);
}

export const SITE_JS = siteJs;

/** Script URLs a page needs, in load order, for the figures it mounts. */
export function figureScripts(names: (string | null | undefined)[]): string[] {
  const used = [...new Set(names.filter((n): n is string => !!n))].map((n) => FIGURES[n]);
  if (!used.length) return [];
  return [stage, ...(used.some((f) => f.sketch) ? [sketch] : []), ...used.map((f) => f.src)];
}
