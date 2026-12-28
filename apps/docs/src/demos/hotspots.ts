/** The demos of the hotspots page: one thing each. */
const room = (points: string, attributes = '') =>
  `<bb-hotspots${attributes}>\n  <img src="/demo/room.svg" alt="A reading corner by the window" width="960" height="640">\n${points}\n</bb-hotspots>`;

export const hotspotsDemos = {
  room: room(`  <bb-hotspot x="24" y="32" label="Table lamp, $48">
    <strong>Table lamp</strong>
    <p>$48</p>
    <a href="#lamp">See the lamp</a>
  </bb-hotspot>
  <bb-hotspot x="54" y="44" label="Armchair, $320">
    <strong>Armchair</strong>
    <p>$320</p>
    <a href="#chair">See the chair</a>
  </bb-hotspot>
  <bb-hotspot x="83.5" y="77" label="Plant pot, $36" placement="top">
    <strong>Plant pot</strong>
    <p>$36</p>
    <a href="#pot">See the pot</a>
  </bb-hotspot>`),
  marker: room(`  <bb-hotspot x="71" y="27" label="The window">
    <span slot="marker">1</span>
    Double glass keeps the noise out.
  </bb-hotspot>
  <bb-hotspot x="50" y="90" label="The rug">
    <span slot="marker">2</span>
    Wool, woven by hand.
  </bb-hotspot>`),
};
