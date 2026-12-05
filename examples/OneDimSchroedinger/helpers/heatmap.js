import { PlotArea } from './build/js/solver.mjs';

export function heatmapLayout(width, height, footerHeight = 26) {
  const left = Math.min(60, width * .19);
  const right = width - Math.min(106, width * .15) - Math.min(42,width*.17);
  // The number below a major x tick has its baseline 20 pixels below the field.
  const tickLabelSpace = 25;
  const bottom = Math.max(8,height-footerHeight-tickLabelSpace);
  const outerTop = 3, outerRight = width-8;
  const marginalDepth = Math.min(60,height*.18) + Math.min(80,height*.13);
  // The right label occupies the lower half of its marginal.
  const topLabelHeight = 27, rightLabelHeight = outerRight-right <= 56 ? 96 : 50;
  const fit = Math.min(1,(bottom-outerTop)/(topLabelHeight+rightLabelHeight));
  const preferredTop = Math.max(marginalDepth,Math.min(78,bottom*.5));
  const top = Math.min(bottom-fit*rightLabelHeight,Math.max(preferredTop,outerTop+fit*topLabelHeight));
  const area = new PlotArea(width, height, left, top, right, bottom);
  return { area,
    corner: {left:right, right:outerRight, top:outerTop, bottom:top},
    field: { left, right, top, bottom },
    position: { left, right, top:outerTop, bottom:top },
    momentum: { left: right, right: outerRight, top, bottom }
  };
}

// A marginal and its coordinate axis use the same camera transform. The
// perpendicular extent of each marginal always represents its density scale.
export function heatmapMatrices(scene, view, layout) {
  const transform = (lo, hi, min, max) => [2 * (hi - lo) / (max - min), 2 * (lo - min) / (max - min) - 1];
  const x = transform(scene.x[0], scene.x.at(-1), view.xmin, view.xmax);
  const k = transform(scene.y[0], scene.y.at(-1), view.ymin, view.ymax);
  // Reserve two CSS pixels for the marginal's peak stroke, keeping zero flush with the frame.
  const extent = length => [2 * Math.max(0, 1 - 2/length), -1];
  const matrix = ([sx, tx], [sy, ty]) => new Float32Array([sx,0,0,0, 0,sy,0,0, 0,0,1,0, tx,ty,0,1]);
  return { field: matrix(x, k), position: matrix(x, extent(layout.position.bottom - layout.position.top)),
    momentum: matrix(extent(layout.momentum.right - layout.momentum.left), k) };
}

// Hit-test strokes in display pixels. At an unresolved crossing the stronger line wins.
export function cellAt(contours, x, k, sx, sk) {
  let closest=null, best=3.5;
  for (const cell of contours) {
    let distance=Infinity;
    for (const path of cell.paths) for (let i=2;i<path.length;i+=2) {
      const ax=(path[i-2]-x)*sx, ay=(path[i-1]-k)*sk, bx=(path[i]-x)*sx, by=(path[i+1]-k)*sk;
      if (Math.min(ax,bx)>best || Math.max(ax,bx)<-best || Math.min(ay,by)>best || Math.max(ay,by)<-best) continue;
      const dx=bx-ax, dy=by-ay, length2=dx*dx+dy*dy;
      const t=length2 ? Math.max(0,Math.min(1,-(ax*dx+ay*dy)/length2)) : 0;
      distance=Math.min(distance,Math.hypot(ax+t*dx,ay+t*dy));
    }
    if (distance < best-(closest ? .5 : 0)) { closest=cell; best=distance; }
  }
  return closest;
}

// Interpolate over the same two triangles per cell as the WebGL mesh.
export function wignerAt(scene, x, k) {
  const xs = scene.x, ks = scene.y, nx = xs.length, nk = ks.length;
  if (x < xs[0] || x > xs[nx-1] || k < ks[0] || k > ks[nk-1]) return null;
  const u = (x - xs[0]) / (xs[nx-1] - xs[0]) * (nx-1);
  const v = (k - ks[0]) / (ks[nk-1] - ks[0]) * (nk-1);
  const i = Math.min(Math.floor(u), nx-2), j = Math.min(Math.floor(v), nk-2);
  const a = u-i, b = v-j, index = j*nx+i, z = scene.z;
  if (a+b <= 1) return (1-a-b)*z[index] + a*z[index+1] + b*z[index+nx];
  return (a+b-1)*z[index+nx+1] + (1-b)*z[index+1] + (1-a)*z[index+nx];
}
