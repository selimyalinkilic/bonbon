import { build } from '../../scripts/build.ts';

// The browser specs load dist/*.css, so build the outputs from design/tokens.json first.
export default function setup(): void {
  build();
}
