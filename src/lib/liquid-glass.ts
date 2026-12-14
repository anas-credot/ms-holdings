export type Lens = { bezel?: number; map?: string; scale: number; blur: number; saturate: number };

type UserAgentData = { brands: { brand: string }[] };

const NS = "http://www.w3.org/2000/svg";
let defs: SVGDefsElement | null = null;
let count = 0;

function supported() {
  const brands = (navigator as Navigator & { userAgentData?: UserAgentData }).userAgentData?.brands ?? [];
  return (
    brands.some(({ brand }) => /Chromium|Google Chrome|Microsoft Edge|Opera/.test(brand)) &&
    !matchMedia("(prefers-reduced-transparency: reduce)").matches
  );
}

function displacementMap(width: number, height: number, radius: number, bezel: number) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";
  const image = ctx.createImageData(width, height);
  const cx = width / 2;
  const cy = height / 2;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const dx = x + 0.5 - cx;
      const dy = y + 0.5 - cy;
      const ex = Math.abs(dx) - (cx - radius);
      const ey = Math.abs(dy) - (cy - radius);
      let inset = radius - ey;
      let nx = 0;
      let ny = Math.sign(dy);
      if (ex > 0 && ey > 0) {
        const e = Math.hypot(ex, ey) || 1;
        inset = radius - e;
        nx = (ex / e) * Math.sign(dx);
        ny = (ey / e) * Math.sign(dy);
      } else if (ex > ey) {
        inset = radius - ex;
        nx = Math.sign(dx);
        ny = 0;
      }
      const m = Math.min(1, Math.max(0, 1 - Math.max(0, inset) / bezel));
      const g = m * m * (3 - 2 * m);
      const i = (y * width + x) * 4;
      image.data[i] = 128 - nx * g * 127;
      image.data[i + 1] = 128 - ny * g * 127;
      image.data[i + 2] = 128;
      image.data[i + 3] = 255;
    }
  }
  ctx.putImageData(image, 0, 0);
  return canvas.toDataURL();
}

export function liquidGlass(el: HTMLElement, lens: Lens) {
  if (!supported()) return () => {};
  if (!defs?.isConnected) {
    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("aria-hidden", "true");
    svg.style.cssText = "position:absolute;width:0;height:0;overflow:hidden";
    defs = document.createElementNS(NS, "defs");
    svg.append(defs);
    document.body.append(svg);
  }
  const id = `liquid-glass-${++count}`;
  const filter = document.createElementNS(NS, "filter");
  filter.id = id;
  filter.setAttribute("x", "0");
  filter.setAttribute("y", "0");
  filter.setAttribute("filterUnits", "userSpaceOnUse");
  filter.setAttribute("color-interpolation-filters", "sRGB");
  defs.append(filter);
  let size = "";

  const build = () => {
    const width = Math.round(el.offsetWidth);
    const height = Math.round(el.offsetHeight);
    if (width < 4 || height < 4 || size === `${width}x${height}`) return;
    size = `${width}x${height}`;
    const radius = Math.min(parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0, width / 2, height / 2);
    const map = lens.map ?? displacementMap(width, height, radius, Math.max(6, radius * (lens.bezel ?? 1)));
    const scale = lens.map ? lens.scale * width : lens.scale;
    const shape = lens.map ? `<feComposite in2="map" operator="in"/><feComposite in2="SourceGraphic" operator="over"/>` : "";
    filter.setAttribute("width", `${width}`);
    filter.setAttribute("height", `${height}`);
    filter.innerHTML = `<feImage href="${map}" x="0" y="0" width="${width}" height="${height}" preserveAspectRatio="none" result="map"/><feGaussianBlur in="SourceGraphic" stdDeviation="${lens.blur}" result="soft"/><feDisplacementMap in="soft" in2="map" scale="${scale}" xChannelSelector="R" yChannelSelector="G" result="bent"/><feColorMatrix in="bent" type="saturate" values="${lens.saturate}"/>${shape}`;
    el.style.backdropFilter = `url(#${id})`;
    el.dataset.liquid = "";
  };

  const observer = new ResizeObserver(build);
  observer.observe(el);
  build();

  return () => {
    observer.disconnect();
    filter.remove();
    el.style.removeProperty("backdrop-filter");
    delete el.dataset.liquid;
  };
}
