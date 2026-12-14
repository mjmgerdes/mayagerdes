// Run once with the extracted pial_Full_obj directory (see public/cortex-license.txt).
import { readFile, writeFile } from "node:fs/promises";
import { MeshoptSimplifier } from "meshoptimizer";

await MeshoptSimplifier.ready;
const positions = [];
const faces = [];
for (const hemisphere of ["lh", "rh"]) {
  const offset = positions.length / 3 - 1;
  const mesh = await readFile(`${process.argv[2]}/${hemisphere}.pial.obj`, "utf8");
  for (const line of mesh.split("\n")) {
    const [type, x, y, z] = line.split(" ");
    // Rotate from RAS to a left profile with the superior axis up.
    if (type === "v") positions.push(-y, +z, -x);
    if (type === "f") faces.push(+x + offset, +y + offset, +z + offset);
  }
}
const vertices = Float32Array.from(positions);
const [triangles] = MeshoptSimplifier.simplify(
  Uint32Array.from(faces),
  vertices,
  3,
  54000 * 3,
  0.015,
);
// Soften faceting on contour lines by averaging adjacent vertices.
for (let pass = 0; pass < 3; pass++) {
  const sum = new Float32Array(vertices.length);
  const degree = new Uint16Array(vertices.length / 3);
  for (let i = 0; i < triangles.length; i++) {
    const a = triangles[i];
    const b = triangles[i % 3 === 2 ? i - 2 : i + 1];
    degree[a]++;
    for (let k = 0; k < 3; k++) sum[a * 3 + k] += vertices[b * 3 + k];
  }
  for (let i = 0; i < degree.length; i++) {
    if (!degree[i]) continue;
    for (let k = 0; k < 3; k++) {
      const j = 3 * i + k;
      vertices[j] = 0.45 * vertices[j] + (0.55 * sum[j]) / degree[i];
    }
  }
}
const [map, count] = MeshoptSimplifier.compactMesh(triangles);
if (count > 65535) throw Error("Expected 16-bit indices");
// One word for the vertex count, then xyz in hundredths of a mm and triangle indices.
const output = new Uint16Array(1 + 3 * count + triangles.length);
output[0] = count;
for (const [old, dest] of map.entries()) {
  if (dest >= count) continue;
  for (let k = 0; k < 3; k++) {
    output[1 + dest * 3 + k] = Math.round(vertices[3 * old + k] * 100);
  }
}
output.set(triangles, 1 + count * 3);
await writeFile("public/cortex.bin", output);
