import * as maplibregl from 'maplibre-gl';
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url';
import 'maplibre-gl/dist/maplibre-gl.css';
import { link } from '../lib/site';

// Without this the build leaves the worker out and no imagery loads.
maplibregl.setWorkerUrl(workerUrl);

// EOX Sentinel-2 cloudless 2016: free, no key, CC BY 4.0.
// The layers for later years are for non-commercial use only.
const TILES = 'https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless_3857/default/g/{z}/{y}/{x}.jpg';
// The whole-Earth view is stored in public/earth/, so it does not depend on EOX.
const EARTH = `${location.origin}${link('earth/{z}/{y}/{x}.jpg')}`;

const root = document.querySelector<HTMLElement>('.places')!;
const container = document.getElementById('map')!;
const cards = [...root.querySelectorAll<HTMLElement>('.card')];
const reduced = matchMedia('(prefers-reduced-motion: reduce)');

/** The zoom at which the Earth just covers the map area. */
const cover = () => Math.log2(Math.max(container.clientWidth, container.clientHeight) / 512);

function start() {
  root.classList.add('ready');
  const map = new maplibregl.Map({
    container,
    style: {
      version: 8,
      sources: {
        earth: { type: 'raster', tiles: [EARTH], tileSize: 256, maxzoom: 3 },
        detail: { type: 'raster', tiles: [TILES], tileSize: 256, minzoom: 4, maxzoom: 14 },
      },
      layers: [
        { id: 'earth', type: 'raster', source: 'earth' },
        { id: 'detail', type: 'raster', source: 'detail' },
      ],
    },
    center: [12, 25],
    zoom: cover(),
    minZoom: cover(),
    maxZoom: 14,
    dragRotate: false,
    pitchWithRotate: false,
    // The credit is always visible in the page, just below the map.
    attributionControl: false,
  });
  map.touchZoomRotate.disableRotation();
  map.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'top-right');
  map.on('resize', () => map.setMinZoom(cover()));

  let close = (_returnFocus?: boolean) => {};

  cards.forEach((card, index) => {
    const frames = [...card.querySelectorAll<HTMLElement>('.frame')];
    const controls = card.querySelector<HTMLElement>('.controls')!;
    const count = card.querySelector<HTMLElement>('.count')!;
    const at: [number, number] = [Number(card.dataset.longitude), Number(card.dataset.latitude)];
    let current = 0;

    const show = (next: number) => {
      current = (next + frames.length) % frames.length;
      frames.forEach((frame, i) => (frame.hidden = i !== current));
      count.textContent = `${current + 1} / ${frames.length}`;
    };

    card.id = `place-${index}`;
    card.hidden = true;
    controls.hidden = frames.length < 2;
    show(0);

    const dot = document.createElement('button');
    dot.type = 'button';
    dot.className = 'dot';
    dot.setAttribute('aria-label', card.getAttribute('aria-label')!);
    dot.setAttribute('aria-expanded', 'false');
    dot.setAttribute('aria-controls', card.id);
    new maplibregl.Marker({ element: dot }).setLngLat(at).addTo(map);

    dot.addEventListener('click', (event) => {
      event.stopPropagation();
      if (!card.hidden) return close(true);
      close();
      show(0);
      card.hidden = false;
      dot.setAttribute('aria-expanded', 'true');
      card.focus({ preventScroll: true });
      close = (returnFocus = false) => {
        card.hidden = true;
        dot.setAttribute('aria-expanded', 'false');
        close = () => {};
        if (returnFocus) dot.focus({ preventScroll: true });
      };
      // Move the dot into the part of the map that the card leaves free.
      const phone = innerWidth < 700;
      const offset: [number, number] = phone ? [0, -card.offsetHeight / 2] : [card.offsetWidth / 2, 0];
      map.easeTo({ center: at, offset, zoom: Math.max(map.getZoom(), 4), duration: reduced.matches ? 0 : 900 });
    });

    card.querySelector('.close')!.addEventListener('click', () => close(true));
    card.querySelectorAll<HTMLElement>('[data-step]').forEach((button) =>
      button.addEventListener('click', () => show(current + Number(button.dataset.step))),
    );
    card.addEventListener('keydown', (event) => {
      if (frames.length < 2) return;
      if (event.key === 'ArrowLeft') show(current - 1);
      if (event.key === 'ArrowRight') show(current + 1);
    });
  });

  map.on('click', () => close());
  addEventListener('keydown', (event) => {
    if (event.key === 'Escape') close(true);
  });
}

try {
  start();
} catch (error) {
  // No WebGL, for example: show the places as a plain list.
  console.warn('The map could not start.', error);
  root.classList.remove('ready');
  cards.forEach((card) => {
    card.hidden = false;
    card.querySelectorAll<HTMLElement>('.frame').forEach((frame) => (frame.hidden = false));
  });
}
