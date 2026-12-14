import {
  BufferAttribute,
  BufferGeometry,
  Group,
  Mesh,
  OrthographicCamera,
  Points,
  Scene,
  ShaderMaterial,
  WebGLRenderer,
} from "three";

// Both passes use the same surface and diagonal sweep, so every dot registers
// with its final position on the print as the engraved lines come through.
const vertexShader = `
  uniform float progress;
  uniform float dotSize;
  varying vec3 point;
  varying vec3 facing;
  varying float sweep;
  void main() {
    point = position;
    facing = normalMatrix * normal;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
    gl_PointSize = dotSize;
    sweep = progress * 2.6 - 1.3 - gl_Position.x + .28 * gl_Position.y;
  }
`;

const dots = `
  varying float sweep;
  varying vec3 facing;
  void main() {
    if (sweep > .08) discard;
    float weight = .12 + .74 * max(0., normalize(facing).z);
    float disk = 1. - smoothstep(.28, .5, length(gl_PointCoord - .5));
    gl_FragColor = vec4(.85, .96, 1., disk * weight * (1. - smoothstep(-.16, .08, sweep)));
  }
`;

const engraving = `
    varying float sweep;
    varying vec3 point;
    varying vec3 facing;
    void main() {
      if (sweep < -.12) discard;
      vec3 n = normalize(facing);
      float light = dot(n, normalize(vec3(-.4, .75, .52)));
      float shade = smoothstep(-.76, .99, light);
      float field = (point.y + .68 * point.z + .12 * point.x) * .67;
      float width = mix(.43, .06, shade);
      float aa = max(.015, .55 * fwidth(field));
      float hatch = 1. - smoothstep(width - aa, width + aa, abs(fract(field) - .5));
      hatch = mix(hatch, width * 2., smoothstep(.4, 1., aa));
      float edge = 1. - smoothstep(.0, .37, n.z);
      float ink = max(edge, max(hatch, .80 * pow(1. - shade, 2.)));
      vec3 ground = vec3(.07, .18, .27);
      vec3 silver = mix(vec3(.48, .74, .84), vec3(.995, .985, .94), shade);
      float density = max(edge, 1. - ink) * smoothstep(-.12, .12, sweep);
      gl_FragColor = vec4(mix(ground, silver, density), 1.);
    }
`;

export function makeCortex(canvas: HTMLCanvasElement, data: ArrayBuffer) {
  const context = canvas.getContext("webgl2", { alpha: true, antialias: true });
  if (!context) return;
  const renderer = new WebGLRenderer({ canvas, context, alpha: true, antialias: true });
  const camera = new OrthographicCamera(-97, 97, 81, -81, 1, 500);
  camera.position.z = 250;
  const scene = new Scene();
  const count = new Uint16Array(data, 0, 1)[0];
  const positions = new Int16Array(data, 2, 3 * count);
  const geometry = new BufferGeometry();
  geometry.setAttribute(
    "position",
    new BufferAttribute(
      Float32Array.from(positions, (v) => v / 100),
      3,
    ),
  );
  geometry.setIndex(new BufferAttribute(new Uint16Array(data, 2 + 6 * count), 1));
  geometry.center();
  geometry.computeVertexNormals();
  const uniforms = { progress: { value: 1 }, dotSize: { value: 3 } };
  const material = new ShaderMaterial({ vertexShader, fragmentShader: engraving, uniforms });
  const cloudGeometry = new BufferGeometry();
  cloudGeometry.setAttribute("position", geometry.getAttribute("position"));
  cloudGeometry.setAttribute("normal", geometry.getAttribute("normal"));
  const cloudMaterial = new ShaderMaterial({
    vertexShader,
    fragmentShader: dots,
    uniforms,
    transparent: true,
    depthWrite: false,
    depthTest: false,
  });
  const cloud = new Points(cloudGeometry, cloudMaterial);
  const print = new Mesh(geometry, material);
  const cortex = new Group();
  cortex.add(print, cloud);
  scene.add(cortex);

  return {
    draw(yaw: number, pitch: number, progress = 1) {
      uniforms.progress.value = progress;
      cloud.visible = progress < 1;
      print.visible = progress > 0;
      cortex.rotation.set(pitch, yaw, -0.08, "XYZ");
      renderer.render(scene, camera);
    },
    resize() {
      // Supersample the fine linework, even on standard-density displays.
      const width = Math.min(1358, Math.round(canvas.clientWidth * 2.5));
      uniforms.dotSize.value = Math.max(2.1, width / 340);
      renderer.setSize(width, Math.round((width * 81) / 97), false);
    },
    dispose() {
      geometry.dispose();
      material.dispose();
      cloudGeometry.dispose();
      cloudMaterial.dispose();
      renderer.dispose();
    },
  };
}
