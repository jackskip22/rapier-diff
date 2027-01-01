#!/usr/bin/env node
// SPDX-License-Identifier: MIT
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {library} from './add.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const HTML_MODULES = ['index.mjs', 'diff.mjs', 'merge.mjs', 'walk.mjs', 'tokens.mjs', 'matching.mjs', 'moves.mjs', 'concerns.mjs', 'structure.mjs', 'html.mjs', 'review.mjs', 'restore.mjs', 'lines.mjs', 'patch.mjs', 'summary.mjs', 'markdown.mjs', 'js.mjs'];

function reactTemplate(ts) {
  if (ts) return `import {useMemo} from 'react';
import {diff, type DiffOptions} from 'rapier-diff';
import {toHTML} from 'rapier-diff/html';

export interface DiffViewProps {
  before: string;
  after: string;
  as?: DiffOptions['as'];
}

export function DiffView({before, after, as = 'auto'}: DiffViewProps) {
  const html = useMemo(() => toHTML(before, after, diff(before, after, {as})), [before, after, as]);
  return <div className="rapier-diff" style={{whiteSpace: 'pre-wrap'}} dangerouslySetInnerHTML={{__html: html}} />;
}
`;
  return `import {useMemo} from 'react';
import {diff} from 'rapier-diff';
import {toHTML} from 'rapier-diff/html';

export function DiffView({before, after, as = 'auto'}) {
  const html = useMemo(() => toHTML(before, after, diff(before, after, {as})), [before, after, as]);
  return <div className="rapier-diff" style={{whiteSpace: 'pre-wrap'}} dangerouslySetInnerHTML={{__html: html}} />;
}
`;
}

const vueTemplate = ts => `<script setup${ts ? ' lang="ts"' : ''}>
import {computed} from 'vue';
import {diff${ts ? ', type DiffOptions' : ''}} from 'rapier-diff';
import {toHTML} from 'rapier-diff/html';

const props = ${ts ? `withDefaults(defineProps<{before: string; after: string; as?: DiffOptions['as']}>(), {as: 'auto'})` : `defineProps({
  before: {type: String, required: true},
  after: {type: String, required: true},
  as: {type: String, default: 'auto'},
})`};

const html = computed(() => toHTML(props.before, props.after, diff(props.before, props.after, {as: props.as})));
</script>

<template>
  <div class="rapier-diff" style="white-space:pre-wrap" v-html="html"></div>
</template>
`;

function svelteTemplate(svelte5, ts) {
  if (svelte5) return `<script${ts ? ' lang="ts"' : ''}>
  import {diff${ts ? ', type DiffOptions' : ''}} from 'rapier-diff';
  import {toHTML} from 'rapier-diff/html';

  let {before = '', after = '', mode = 'auto'}${ts ? ": {before?: string; after?: string; mode?: DiffOptions['as']}" : ''} = $props();
  let html = $derived(toHTML(before, after, diff(before, after, {as: mode})));
</script>

<div class="rapier-diff" style="white-space:pre-wrap">{@html html}</div>
`;
  return `<script>
  import {diff} from 'rapier-diff';
  import {toHTML} from 'rapier-diff/html';

  export let before = '';
  export let after = '';
  export let mode = 'auto';

  $: html = toHTML(before, after, diff(before, after, {as: mode}));
</script>

<div class="rapier-diff" style="white-space:pre-wrap">{@html html}</div>
`;
}

const ASTRO_TEMPLATE = `---
import {diff} from 'rapier-diff';
import {toHTML} from 'rapier-diff/html';

const {before = '', after = '', as = 'auto'} = Astro.props;
const html = toHTML(before, after, diff(before, after, {as}));
---
<div class="rapier-diff" style="white-space:pre-wrap" set:html={html} />
`;

function npmTemplate(ts) {
  if (ts) return `import {diff, merge, type DiffOptions, type DiffResult} from 'rapier-diff';
import {toHTML} from 'rapier-diff/html';
import {restore} from 'rapier-diff/restore';
export {diff, merge, toHTML, restore};

export function compareText(before: string, after: string, options?: DiffOptions): DiffResult & {html: string} {
  const result = diff(before, after, options);
  return {...result, html: toHTML(before, after, result)};
}
`;
  return `import {diff, merge} from 'rapier-diff';
import {toHTML} from 'rapier-diff/html';
import {restore} from 'rapier-diff/restore';
export {diff, merge, toHTML, restore};

export function compareText(before, after, options) {
  const result = diff(before, after, options);
  return {...result, html: toHTML(before, after, result)};
}
`;
}

const HTML_TEMPLATE = `<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Compare</title>
<style>body{font-family:system-ui,sans-serif;margin:2rem}#diff{white-space:pre-wrap}del{background:#f9e1df}ins{background:#ddf4e0;text-decoration:none}</style>
<div id="diff"></div>
<script type="module">
import {diff} from './rapier-diff/index.mjs';
import {toHTML} from './rapier-diff/html.mjs';

const before = 'Check the draft before Friday.\\n';
const after = 'Check the final draft before Monday.\\n';
document.querySelector('#diff').innerHTML = toHTML(before, after, diff(before, after));
</script>
</html>
`;

const version = () => JSON.parse(readFileSync(root + 'package.json', 'utf8')).version;
await library({name: 'rapier-diff', version, root, component: 'DiffView', starter: 'rapier-diff',
  page: () => Object.fromEntries(HTML_MODULES.map(file => ['rapier-diff/' + file, readFileSync(root + file)])),
  starters: {html: HTML_TEMPLATE, npm: npmTemplate, react: reactTemplate, vue: vueTemplate, svelte: svelteTemplate, astro: ASTRO_TEMPLATE},
}).main(process.argv.slice(2));
