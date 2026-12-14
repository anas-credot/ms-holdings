const VERT = "attribute vec2 a;varying vec2 vUv;void main(){vUv=a*.5+.5;gl_Position=vec4(a,0.,1.);}";

const NOISE = `
float sq(float v){return v*v;}
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);vec2 u=f*f*(3.-2.*f);
return mix(mix(hash(i),hash(i+vec2(1.,0.)),u.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),u.x),u.y);}`;

const WATER = `
float fbm(vec2 p){float v=0.,a=.5;mat2 m=mat2(1.6,1.2,-1.2,1.6);for(int i=0;i<4;i++){v+=a*noise(p);p=m*p;a*=.5;}return v;}
float front(float x,float t,float s){return .16*exp(-sq((x-.5)/.32))+(noise(vec2(x*3.+s,t*.25))-.5)*.14+sin(x*7.+t*.9+s)*.018;}
vec3 water(vec2 uv,float t,float lift,out float f){
  vec2 p=uv*vec2(uRes.x/uRes.y,1.)*1.35;
  vec2 q=vec2(fbm(p+vec2(0.,t*.045)),fbm(p+vec2(5.2,1.3)-t*.038));
  vec2 r=vec2(fbm(p+2.6*q+vec2(1.7,9.2)+t*.05),fbm(p+2.6*q+vec2(8.3,2.8)-t*.042));
  f=fbm(p+2.2*r);
  float g=(1.-uv.y)*.95+(f-.5)*.62+(r.y-.5)*.26-.1+lift*.22;
  vec3 col=mix(vec3(.03),vec3(.3),smoothstep(.05,.95,g));
  col=mix(col,vec3(0.),smoothstep(.55,.9,q.x)*.28*(1.-lift*.4));
  return col+vec3(.72)*sq(smoothstep(.5,.9,f))*.26;
}`;

const SEA = `precision highp float;
varying vec2 vUv;
uniform sampler2D uTex;
uniform vec2 uRes,uImg,uPos;
uniform float uTime,uP,uLift,uHy,uHs,uReady;
${NOISE}
${WATER}
vec2 cover(vec2 uv){float rs=uRes.x/uRes.y,ri=uImg.x/uImg.y;vec2 s=rs>ri?vec2(1.,ri/rs):vec2(rs/ri,1.);return (uv-uPos)*s+uPos;}
vec3 hero(vec2 uv){vec2 l=uv;l.y+=uHy;l=(l-.5)/uHs+.5;return vec3(dot(texture2D(uTex,cover(clamp(l,0.,1.))).rgb,vec3(.2126,.7152,.0722)));}
void main(){
  vec2 uv=vUv;
  float t=uTime,f;
  vec3 col=water(uv,t,uLift,f);
  float d=mix(-.35,1.55,uP)+front(uv.x,t,0.)-.08-uv.y;
  float inside=smoothstep(0.,.012,d);
  float near=(1.-smoothstep(0.,.16,d))*inside;
  vec2 rf=vec2((noise(uv*6.+t*.3)-.5)*.03,-.11-(f-.5)*.03)*near;
  vec3 liquid=mix(col,hero(uv+rf),near*near*.9*uReady);
  float rim=exp(-sq(d/.018));
  vec3 o=liquid*inside+vec3(.72)*rim*.45+vec3(.85)*exp(-sq(d/.006))*.3;
  float a=max(inside,rim*.6);
  o+=(hash(uv*uRes+fract(t)*91.)-.5)*.018;
  gl_FragColor=vec4(clamp(o,0.,1.)*a,a);
}`;

const TIDE = `precision highp float;
varying vec2 vUv;
uniform float uTime,uW;
${NOISE}
void main(){
  float t=uTime,x=vUv.x,h=mix(-.35,1.55,uW);
  float shape=.16*exp(-sq((x-.5)/.32))+(noise(vec2(x*3.+7.,t*.25))-.5)*.14+sin(x*6.+t*.8+1.)*.018;
  float d=h+shape-.08-vUv.y;
  float inside=smoothstep(0.,.012,d);
  float rim=exp(-sq(d/.018));
  vec3 body=mix(vec3(.07),vec3(0.),smoothstep(0.,.22,d));
  vec3 o=body*inside+vec3(.72)*rim*.45+vec3(.85)*exp(-sq(d/.006))*.3;
  float a=max(inside,rim*.6);
  gl_FragColor=vec4(clamp(o,0.,1.)*a,a);
}`;

const INK = `precision highp float;
varying vec2 vUv;
uniform sampler2D uInk;
uniform vec2 uRes;
uniform vec4 uBox;
uniform float uTime,uTop,uBot,uWrite,uGone;
${NOISE}
${WATER}
void main(){
  vec2 uv=vUv;
  float t=uTime,f;
  vec3 col=water(uv,t,0.,f);
  vec2 m=(uv-uBox.xy)/uBox.zw-vec2(0.,.14*uGone);
  vec2 w=vec2(fbm(m*vec2(6.,3.)+t*.3),fbm(m*vec2(6.,3.)+vec2(4.3,8.1)-t*.25))-.5;
  vec2 k=m+w*(.012+.12*uGone);
  vec4 c=texture2D(uInk,k,.5+uGone*3.);
  vec4 h=texture2D(uInk,k+w*.05,3.);
  vec4 r=texture2D(uInk,m+vec2(w.x*.1,-.07-w.y*.08),3.5);
  float uc=c.r/max(c.g,.004),uh=h.r/max(h.g,.004),ur=r.r/max(r.g,.004);
  float fresh=1.-smoothstep(0.,.3,uWrite-uh);
  float ink=c.g*smoothstep(0.,.025,uWrite-uc)*(.62+.5*f)*(1.-.45*fresh);
  float soft=h.g*smoothstep(0.,.06,uWrite-uh)*(.28+.6*fresh);
  float rise=r.g*smoothstep(0.,.06,uWrite-ur)*(1.-smoothstep(0.,.35,uWrite-ur))*.35;
  col=mix(col,vec3(1.),clamp((ink+soft+rise)*(1.-uGone),0.,1.));
  float d=mix(-.35,1.55,uTop)+front(uv.x,t,0.)-.08-uv.y;
  float e=uv.y-mix(-.35,1.55,uBot)-front(uv.x,t,3.7)+.08;
  float inside=smoothstep(0.,.012,d)*smoothstep(0.,.012,e);
  float rim=exp(-sq(d/.018))*step(0.,e)+exp(-sq(e/.018))*step(0.,d);
  float line=exp(-sq(d/.006))*step(0.,e)+exp(-sq(e/.006))*step(0.,d);
  vec3 o=col*inside+vec3(.72)*rim*.45+vec3(.85)*line*.3;
  float a=clamp(max(inside,rim*.6),0.,1.);
  o+=(hash(uv*uRes+fract(t)*91.)-.5)*.018;
  gl_FragColor=vec4(clamp(o,0.,1.)*a,a);
}`;

function setup(canvas: HTMLCanvasElement, frag: string) {
  const gl = canvas.getContext("webgl", { premultipliedAlpha: true, antialias: false, alpha: true });
  if (!gl) return null;
  const prog = gl.createProgram();
  for (const [type, src] of [
    [gl.VERTEX_SHADER, VERT],
    [gl.FRAGMENT_SHADER, frag],
  ] as const) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, src);
    gl.compileShader(shader);
    gl.attachShader(prog, shader);
  }
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, "a");
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  let state = -1;
  return {
    gl,
    uniform: (name: string) => gl.getUniformLocation(prog, name),
    resize(scale: number) {
      const w = Math.max(1, Math.round(canvas.clientWidth * scale));
      const h = Math.max(1, Math.round(canvas.clientHeight * scale));
      if (w === canvas.width && h === canvas.height) return;
      canvas.width = w;
      canvas.height = h;
      gl.viewport(0, 0, w, h);
      state = -1;
    },
    fill(v: 0 | 1) {
      if (state === v) return;
      gl.clearColor(0, 0, 0, v);
      gl.clear(gl.COLOR_BUFFER_BIT);
      state = v;
    },
    draw() {
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      state = -1;
    },
  };
}

export type SeaState = { p: number; lift: number; hy: number; hs: number; pos: [number, number] };

export function liquidSea(canvas: HTMLCanvasElement) {
  const c = setup(canvas, SEA);
  if (!c) return null;
  const { gl } = c;
  const u = Object.fromEntries(
    ["uTex", "uRes", "uImg", "uPos", "uTime", "uP", "uLift", "uHy", "uHs", "uReady"].map((n) => [n, c.uniform(n)]),
  );
  const img = [16, 9];
  let ready = 0;
  const tex = gl.createTexture();
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([40, 40, 40, 255]));
  for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR);
  for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
  return {
    resize: c.resize,
    texture(source: HTMLCanvasElement) {
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
      img[0] = source.width;
      img[1] = source.height;
      ready = 1;
    },
    draw(time: number, s: SeaState) {
      if (s.p <= 0.0005) return c.fill(0);
      gl.uniform1i(u.uTex, 0);
      gl.uniform2f(u.uRes, gl.drawingBufferWidth, gl.drawingBufferHeight);
      gl.uniform2f(u.uImg, img[0], img[1]);
      gl.uniform2f(u.uPos, s.pos[0], 1 - s.pos[1]);
      gl.uniform1f(u.uTime, time);
      gl.uniform1f(u.uP, s.p);
      gl.uniform1f(u.uLift, s.lift);
      gl.uniform1f(u.uHy, s.hy);
      gl.uniform1f(u.uHs, s.hs);
      gl.uniform1f(u.uReady, ready);
      c.draw();
    },
  };
}

export function liquidTide(canvas: HTMLCanvasElement) {
  const c = setup(canvas, TIDE);
  if (!c) return null;
  const uTime = c.uniform("uTime");
  const uW = c.uniform("uW");
  return {
    resize: c.resize,
    draw(time: number, w: number) {
      if (w <= 0.0005) return c.fill(0);
      if (w >= 0.9995) return c.fill(1);
      c.gl.uniform1f(uTime, time);
      c.gl.uniform1f(uW, w);
      c.draw();
    },
  };
}

export type InkState = { top: number; bot: number; write: number; gone: number; box: [number, number, number, number] };

export function liquidLoader(canvas: HTMLCanvasElement, ink: HTMLCanvasElement) {
  const c = setup(canvas, INK);
  if (!c) return null;
  const { gl } = c;
  const u = Object.fromEntries(
    ["uInk", "uRes", "uBox", "uTime", "uTop", "uBot", "uWrite", "uGone"].map((n) => [n, c.uniform(n)]),
  );
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, ink);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
  return {
    resize: c.resize,
    clear: () => c.fill(0),
    draw(time: number, s: InkState) {
      gl.uniform1i(u.uInk, 0);
      gl.uniform2f(u.uRes, gl.drawingBufferWidth, gl.drawingBufferHeight);
      gl.uniform4f(u.uBox, ...s.box);
      gl.uniform1f(u.uTime, time);
      gl.uniform1f(u.uTop, s.top);
      gl.uniform1f(u.uBot, s.bot);
      gl.uniform1f(u.uWrite, s.write);
      gl.uniform1f(u.uGone, s.gone);
      c.draw();
    },
  };
}
