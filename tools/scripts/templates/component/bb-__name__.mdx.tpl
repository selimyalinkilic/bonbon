import { Meta, Canvas } from '@storybook/addon-docs/blocks';
import * as Stories from './bb-{{name}}.stories';

<Meta of={Stories} />

# {{Name}}

Replace this paragraph with the purpose of `{{tag}}`.

<Canvas of={Stories.Default} />
