/** Which addresses become a player; the viewer itself is in tests/e2e. */
import assert from 'node:assert/strict';
import { it } from 'node:test';

import { embedOf } from '../src/lightbox/slides.js';

const youtube = 'https://www.youtube-nocookie.com/embed/aqz-KE-bpKQ?rel=0';

it('knows the addresses of YouTube', () => {
  for (const address of [
    'https://www.youtube.com/watch?v=aqz-KE-bpKQ',
    'https://m.youtube.com/watch?list=x&v=aqz-KE-bpKQ',
    'https://youtu.be/aqz-KE-bpKQ',
    'https://www.youtube.com/shorts/aqz-KE-bpKQ',
    'https://www.youtube-nocookie.com/embed/aqz-KE-bpKQ',
  ])
    assert.equal(embedOf(address), youtube, address);
  assert.equal(embedOf('https://youtu.be/aqz-KE-bpKQ?t=42s'), `${youtube}&start=42`);
});

it('knows the addresses of Vimeo', () => {
  assert.equal(
    embedOf('https://vimeo.com/1084537'),
    'https://player.vimeo.com/video/1084537?dnt=1',
  );
  assert.equal(
    embedOf('https://vimeo.com/1084537/ab12cd'),
    'https://player.vimeo.com/video/1084537?dnt=1&h=ab12cd',
  );
});

it('leaves everything else alone', () => {
  for (const address of [
    'https://example.com/watch?v=aqz-KE-bpKQ',
    'https://youtube.com.example.com/watch?v=aqz-KE-bpKQ',
    'https://www.youtube.com/watch?v="><script>',
    'https://www.youtube.com/',
    'https://vimeo.com/about',
    'javascript:alert(1)',
  ])
    assert.equal(embedOf(address), undefined, address);
});
