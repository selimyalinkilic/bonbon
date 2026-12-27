import { modelProp, type ElementModel } from '../model.ts';
import { HEADER, camel, jsdoc, q } from '../util.ts';
import type { Files } from './react.ts';

const fileName = (el: ElementModel): string => el.tag.replace(/^bb-/, '');
const outputName = (eventName: string): string => camel(eventName);

function elementFile(el: ElementModel): string {
  const P = el.pascal;
  const cls = `Bb${P}`;
  const mp = modelProp(el);
  const inputs = el.props
    .map((p) => `${jsdoc([p.description], '  ')}  readonly ${p.name} = input<${p.type}>();`)
    .join('\n');
  // `(change)` and `(input)` are events of the element itself: Angular listens to the element and to
  // an output of the same name, so with an output each of them would arrive twice.
  const events = el.events.filter((e) => e.name.includes('-'));
  const outputs = events
    .map(
      (e) =>
        `${jsdoc([e.description], '  ')}  readonly ${outputName(e.name)} = output<${e.detail ? `CustomEvent<${e.detail}>` : 'Event'}>();`,
    )
    .join('\n');
  const effects = el.props
    .map((p) => `    syncProperty(this.#host, ${q(p.name)}, this.${p.name});`)
    .join('\n');
  const listeners = events
    .map(
      (e) =>
        `    listen(this.#host, ${q(e.name)}, (event) => this.${outputName(e.name)}.emit(event as never));`,
    )
    .join('\n');
  const accessor = mp
    ? `
${jsdoc([`ControlValueAccessor for ${el.tag}: works with formControlName, formControl and ngModel (${mp.name} <-> ${el.model?.event}).`])}@Directive({
  selector: '${el.tag}[formControlName],${el.tag}[formControl],${el.tag}[ngModel]',
  providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => ${cls}ValueAccessor), multi: true }],
})
export class ${cls}ValueAccessor extends BonbonValueAccessor {
  constructor() {
    super(${q(mp.name)}, ${q(el.model?.event ?? '')});
  }
}
`
    : '';
  /** Nothing to pass on and nothing to listen to: the class only names the element. */
  const bare = el.props.length === 0 && events.length === 0;
  const coreImports = [
    'ChangeDetectionStrategy',
    'Component',
    ...(mp ? ['Directive'] : []),
    ...(bare ? [] : ['ElementRef']),
    ...(mp ? ['forwardRef'] : []),
    ...(bare ? [] : ['inject']),
    ...(el.props.length ? ['input'] : []),
    ...(events.length ? ['output'] : []),
  ];
  const glueImports = [
    ...(mp ? ['BonbonValueAccessor'] : []),
    ...(events.length ? ['listen'] : []),
    ...(el.props.length ? ['syncProperty'] : []),
  ];
  return `${HEADER}/* eslint-disable no-restricted-syntax -- Angular metadata needs decorators */
import { ${coreImports.join(', ')} } from '@angular/core';
${mp ? "import { NG_VALUE_ACCESSOR } from '@angular/forms';\n" : ''}
import '${el.module}';
${bare ? '' : `import { ${glueImports.join(', ')} } from '../glue.js';\n`}
${jsdoc([el.summary || el.description])}@Component({
  selector: ${q(el.tag)},
  template: '<ng-content />',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ${cls} {${
    bare
      ? ''
      : `
  readonly #host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

${[inputs, outputs].filter(Boolean).join('\n\n')}

  constructor() {
${effects ? effects + '\n' : ''}${listeners ? listeners + '\n' : ''}  }
`
  }}
${accessor}`;
}

export function emitAngular(elements: ElementModel[], all = 'BONBON_ALL'): Files {
  const files: Files = new Map();
  for (const el of elements) files.set(`${fileName(el)}.ts`, elementFile(el));
  const classes = elements.flatMap((el) => [
    `Bb${el.pascal}`,
    ...(el.model ? [`Bb${el.pascal}ValueAccessor`] : []),
  ]);
  files.set(
    'index.ts',
    `${HEADER}${elements
      .map((el) => {
        const names = [`Bb${el.pascal}`, ...(el.model ? [`Bb${el.pascal}ValueAccessor`] : [])];
        return `import { ${names.join(', ')} } from './${fileName(el)}.js';\nexport { ${names.join(', ')} };`;
      })
      .join('\n')}
export * from './states.js';

/** Every standalone component and value accessor: \`imports: [...${all}]\`. */
export const ${all} = [
${classes.map((c) => `  ${c},`).join('\n')}
] as const;
`,
  );
  return files;
}
