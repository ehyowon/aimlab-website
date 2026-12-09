/**
 * Serves the generated illustrations as static, cacheable SVG files
 * (/figures/kspace.svg, /figures/fibers.svg, …).
 */
import type { APIRoute, GetStaticPaths } from 'astro';
import { visual, type VisualKind } from '../../lib/visuals';

const KINDS: VisualKind[] = ['kspace', 'relaxation', 'fibers', 'network', 'voxels'];

export const getStaticPaths: GetStaticPaths = () => KINDS.map((kind) => ({ params: { kind } }));

export const GET: APIRoute = ({ params }) =>
  new Response(visual(params.kind as VisualKind), { headers: { 'Content-Type': 'image/svg+xml' } });
