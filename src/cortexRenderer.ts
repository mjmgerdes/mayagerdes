import {
  BufferAttribute,
  BufferGeometry,
  Mesh,
  OrthographicCamera,
  Scene,
  ShaderMaterial,
  WebGLRenderer,
} from "three";

// Keep the folds legible with contours cut into the surface, like an engraved plate.
const materialOptions = {
  vertexShader: `
    varying vec3 point;
    varying vec3 facing;
    void main() {
      point = position;
      facing = normalMatrix * normal;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
    }
  `,
  fragmentShader: `
    varying vec3 point;
    varying vec3 facing;
    void main() {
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
      vec3 paper = vec3(.986, .984, .973);
      vec3 pigment = mix(vec3(.018, .12, .64), vec3(.12, .32, 1.), shade);
      gl_FragColor = vec4(mix(paper, pigment, ink), 1.);
    }
  `,
};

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
  const material = new ShaderMaterial(materialOptions);
  const cortex = new Mesh(geometry, material);
  scene.add(cortex);

  return {
    draw(yaw: number, pitch: number) {
      cortex.rotation.set(pitch, yaw, -0.08, "XYZ");
      renderer.render(scene, camera);
    },
    resize() {
      // Supersample the fine linework, even on standard-density displays.
      const width = Math.min(1358, Math.round(canvas.clientWidth * 2.5));
      renderer.setSize(width, Math.round((width * 81) / 97), false);
    },
    dispose() {
      geometry.dispose();
      material.dispose();
      renderer.dispose();
    },
  };
}
