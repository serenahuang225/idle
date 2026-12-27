import * as T from "three";
import { Kit } from "./kit.mjs";
import { paintAll } from "./paint.mjs";
import { piece, furnishRoom } from "./atelier.mjs";

// Eight columns of 128px squares. The first twelve cells show the finishes,
// followed by regular objects, house furniture, then unlocked keepsakes.
export function render(keepsakes) {
  const size = 128,
    rows = Math.ceil((30 + keepsakes) / 8);
  const renderer = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
  renderer.setSize(size * 8, size * rows);
  renderer.autoClear = false;
  const material = new T.ShaderMaterial({
    uniforms: { atlas: { value: paintAll() } },
    vertexShader: `attribute vec3 aColor;attribute vec4 aMeta;
   varying vec3 tint;varying vec3 tile;
   void main(){
     vec3 n=normalize(normalMatrix*normal);
     tint=aColor*(.72+.42*max(0.,dot(n,normalize(vec3(-.5,.8,.6))))+.22*aMeta.y);
     tile=vec3(uv,aMeta.x);
     gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
   }`,
    fragmentShader: `uniform highp sampler2DArray atlas; varying vec3 tint; varying vec3 tile;
   void main(){vec3 pattern=tile.z>39.?vec3(1.):texture(atlas,tile).rgb;
    gl_FragColor=vec4(tint*pattern,1.);}`,
  });
  const scene = new T.Scene();
  for (let i = 0; i < 30 + keepsakes; i++) {
    const k = new Kit(),
      type = Math.floor(i / 3);
    let target,
      span,
      eye = [0, 0, 10];
    if (i < 12) {
      const key = ["wall", "floor", "lights", "roof"][type];
      furnishRoom(k, 0, { [key]: 1 + (i % 3), items: [] }, false, 0, true);
      target = [
        [0, 4.35, -4.5],
        [0, 0, -1.69],
        [0, 4.95, -0.1],
        [0, 5.54, 0],
      ][type];
      span = [2.86, 3.45, 1.73, 1.5][type];
      if (type === 1) eye = [0, 10, 0.01];
      if (type === 3) eye = [1, 5, 10];
    } else {
      const id = i < 18 ? i - 11 : i < 30 ? 100 + i - 18 : i - 23;
      piece(k, id, i - 12);
      eye = [3.8, 2.7, 10];
    }
    const geometry = k.geometry(),
      mesh = new T.Mesh(geometry, material);
    geometry.computeBoundingBox();
    const box = geometry.boundingBox;
    if (!target) {
      target = box.getCenter(new T.Vector3()).toArray();
      span = Math.max(...box.getSize(new T.Vector3()).toArray()) * 1.34;
    }
    const c = new T.OrthographicCamera(-span / 2, span / 2, span / 2, -span / 2, 0.01, 50);
    c.position.set(...target).add(new T.Vector3(...eye));
    c.lookAt(...target);
    renderer.setViewport((i % 8) * size, (rows - 1 - Math.floor(i / 8)) * size, size, size);
    scene.add(mesh);
    renderer.render(scene, c);
    scene.remove(mesh);
    geometry.dispose();
  }
  return renderer.domElement.toDataURL();
}
