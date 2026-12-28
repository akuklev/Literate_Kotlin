import { Axis, AxisLabel, AxisLine, PlotAxes, axisTickToTip, axisTipInset, plotFadePixels, projectedTicks, waveAmplitudeScale } from './build/js/solver.mjs';

const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x));
const homeYaw = -.52, homePitch = .52;
const homeX = .5, homeY = .53;
const horizontal = 196, surfaceDepth = 127, surfaceHeight = 164;
const maxZoom = 8;
const hiddenAxis = new Axis(new AxisLine(0,0,0,0), [], false);

function stageUnit(width, height) {
  const padX = Math.min(33,width*.085), padY = Math.min(30,height*.1);
  return Math.min((width-2*padX)/610,(height-2*padY)/390);
}

export class SpatialCamera {
  constructor() { this.width = 720; this.height = 450; this.reset(); }
  resize(width, height) {
    if (width === this.width && height === this.height) return false;
    this.width = width; this.height = height;
    return true;
  }
  reset() {
    this.yaw = homeYaw; this.pitch = homePitch;
    this.zoom = 1; this.cx = homeX; this.cy = homeY;
    this.driftX = 0; this.driftY = 0;
  }
  get moved() {
    return this.yaw !== homeYaw || this.pitch !== homePitch || this.zoom !== 1 ||
      this.cx !== homeX || this.cy !== homeY;
  }
  rotate(dx, dy) {
    this.yaw += dx*.011;
    this.pitch = clamp(this.pitch + dy*.009, -1.35, 1.35);
  }
  navigate(u, v, du, dv, ratio) {
    if (ratio === 1) { this.cx += du; this.cy -= dv; return; }
    let zoom = Math.max(.18,this.zoom/ratio);
    if (this.home?.kind === 'surface') {
      const oldOuter = Math.max(1,this.zoom);
      let frame = this.surfaceFrame(this.width,this.height);
      if (zoom > oldOuter && oldOuter < frame.cover) {
        const pointerX = homeX-u, pointerY = homeY-(1-v);
        const growingFrame = outer => {
          const weight = (outer/oldOuter-1)/(outer-1);
          const dx = this.driftX + weight*(pointerX-this.driftX);
          const dy = this.driftY + weight*(pointerY-this.driftY);
          return this.surfaceFrame(this.width,this.height,dx,dy);
        };
        let last = Math.min(zoom,frame.limit);
        frame = growingFrame(last);
        if (oldOuter > 1 && last > frame.cover &&
            (pointerX !== this.driftX || pointerY !== this.driftY)) {
          // A gesture can change pivot and cross the last edge in one event.
          // Only the part up to that contact may displace the outer box.
          let first = oldOuter;
          while (last-first > 1e-12*last) {
            const mid = (first+last)/2;
            if (mid < growingFrame(mid).cover) first = mid;
            else last = mid;
          }
          frame = growingFrame(last);
        }
        this.driftX = frame.driftX; this.driftY = frame.driftY;
      }
      zoom = Math.min(zoom,maxZoom*frame.cover);
    } else {
      zoom = Math.min(zoom,maxZoom);
    }
    // The sample under the old gesture midpoint follows the new midpoint.
    const factor = zoom/this.zoom;
    this.cx = u + (this.cx-u)*factor + du;
    this.cy = 1-v + (this.cy-(1-v))*factor - dv;
    this.zoom = zoom;
  }

  surfaceFrame(width, height, driftX = this.driftX, driftY = this.driftY) {
    // Screen-space bounds of all eight corners of the (x, k, W) plotting box,
    // in fractions of the viewport at home magnification. W starts at zero
    // for a nonnegative state. Its animation-wide limits keep the box steady.
    const unit = stageUnit(width,height), spread = Math.abs(Math.cos(this.yaw))+Math.abs(Math.sin(this.yaw));
    const radius = unit*horizontal*spread/width;
    const plane = unit*surfaceDepth*Math.abs(Math.sin(this.pitch))*spread/height;
    const elevation = unit*surfaceHeight*Math.cos(this.pitch)/height;
    const up = plane+elevation, down = plane+(this.home.signed ? elevation : 0);
    const limit = Math.max(maxZoom,1/(2*radius),1/(up+down));

    // At magnification 1+t an edge advances by t times its distance from the
    // zoom pivot. A pointer in the blank margin could send both edges away
    // from that margin. Limit the frame's drift just enough to reach it.
    function drift(start, requested, before, after) {
      return clamp(requested,(1-start-limit*after)/(limit-1),(limit*before-start)/(limit-1));
    }
    const dx = drift(homeX,driftX,radius,radius), dy = drift(homeY,driftY,up,down);
    const reach = (gap, advance) => gap <= 0 ? 0 : gap/advance;
    const cover = 1 + Math.max(reach(homeX-radius,radius-dx),reach(1-homeX-radius,radius+dx),
      reach(homeY-up,up-dy),reach(1-homeY-down,down+dy));
    const scale = clamp(this.zoom,1,cover), t = scale-1;
    const x = homeX+t*dx, y = homeY+t*dy;
    // Carry any framing adjustment into the projection of the data as well.
    // Subsequent detail zoom multiplies that offset about the actual pointer.
    const detail = this.zoom/scale;
    return {scale,x,y,cover,limit,driftX,driftY,shiftX:(dx-driftX)*t*detail,shiftY:(dy-driftY)*t*detail};
  }

  projection(width, height, equalScales = false) {
    const cy = Math.cos(this.yaw), sy = Math.sin(this.yaw);
    const cp = Math.cos(this.pitch), sp = Math.sin(this.pitch);
    const unit = this.zoom*stageUnit(width,height);
    // Both amplitude axes of the complex wave carry the same units.
    const tilt = equalScales ? horizontal : surfaceDepth, vertical = equalScales ? horizontal : surfaceHeight;
    let originX = this.cx, originY = this.cy;
    // Follow the position axis for the wave and the x–k plane for the surface.
    // Near an end-on axis or edge-on plane, resolve the pan in the screen plane.
    function unproject(x,y) {
      // An unchanged sampling boundary lands exactly on a lattice node.
      // Discard roundoff from composing two pointer-anchored zooms.
      const dx = x-originX, dy = y-originY;
      const right = (Math.abs(dx)<8*Number.EPSILON ? 0 : dx)*width/(horizontal*unit);
      const down = (Math.abs(dy)<8*Number.EPSILON ? 0 : dy)*height/unit;
      const minSlope2 = .15**2;
      const depth = equalScales
        ? cp*sy*(cy*right+sp*sy*down/horizontal)/Math.max(minSlope2,cy**2+(sp*sy)**2)
        : cp*sp*down/(tilt*Math.max(minSlope2,sp**2));
      const determinant = tilt*sp*sp + vertical*cp*cp;
      const along = (sp*down + vertical*cp*depth)/determinant;
      const focus = [cy*right+sy*along,-sy*right+cy*along,(tilt*sp*depth-cp*down)/determinant];
      return {focus,depth};
    }
    const frame = !equalScales && this.home?.kind === 'surface' ? this.surfaceFrame(width,height) : null;
    if (frame) { originX += frame.shiftX; originY += frame.shiftY; }
    const rangeFocus = frame ? unproject(frame.x,frame.y).focus : null;
    if (frame && !this.home.signed && rangeFocus[2] < 0) {
      // An edge-on view can scroll vertically in W. Pin the bottom of a
      // nonnegative box at W = 0 without opening a blank strip on screen.
      originY -= unit*vertical*cp*rangeFocus[2]/height;
      rangeFocus[2] = 0;
    }
    const {focus,depth} = unproject(homeX,homeY);
    const depthScale = .23*Math.min(1,this.zoom);
    const project = (x,y,z) => [
      originX*width + unit*horizontal*(cy*x-sy*y),
      originY*height + unit*(tilt*sp*(sy*x+cy*y)-vertical*cp*z),
      -depthScale*(cp*(sy*x+cy*y)+sp*z-depth)
    ];
    const origin = project(0,0,0);
    const columns = [[1,0,0],[0,1,0],[0,0,1]].flatMap(axis => {
      const p = project(...axis);
      return [2*(p[0]-origin[0])/width, -2*(p[1]-origin[1])/height, p[2]-origin[2], 0];
    });
    const matrix = new Float32Array([...columns, 2*origin[0]/width-1, 1-2*origin[1]/height, origin[2], 1]);
    return {project,matrix,focus,rangeFocus:rangeFocus ?? focus,half:(frame?.scale ?? 1)/this.zoom};
  }

  domains(projection, signed) {
    const home = this.home, surface = home.kind === 'surface';
    const limit = surface ? home.colorLimit : waveAmplitudeScale(home.positionLimit);
    const axes = [
      [home.x[0],home.x.at(-1),'position'],
      surface ? [home.y[0],home.y.at(-1),'wavenumber'] : [-limit,limit,'imagAmplitude'],
      [-limit,limit,surface ? 'wigner' : 'realAmplitude']
    ];
    return axes.map(([a,b,title],i) => {
      const positive = surface && i === 2 && !signed;
      const centre = positive ? Math.max(0,projection.rangeFocus[i]) : projection.rangeFocus[i];
      const start = positive ? centre : centre-projection.half, end = centre+projection.half;
      const physical = n => n === -1 ? a : n === 1 ? b : (a+b)/2 + n*(b-a)/2;
      return {lo:physical(start),hi:physical(end),start,end,title};
    });
  }

  waveMargin(projection, axis=0) {
    const tip=[0,0,0];
    tip[axis]=projection.half;
    const [x0,y0]=projection.project(0,0,0), [x1,y1]=projection.project(...tip);
    // Cap the added interval when the axis is seen almost end-on.
    return 2*projection.half*Math.min(.1,plotFadePixels()/Math.max(1,2*Math.hypot(x1-x0,y1-y0)));
  }

  sample(port, kind, time, withMargins = false) {
    const home = port.scene(kind,time);
    this.home = home;
    const wave = kind === 'scatter3d';
    if (!home || (!this.moved && !(wave && withMargins))) return home;
    const projection = this.projection(this.width,this.height,wave);
    const [x,k] = this.domains(projection,home.signed);
    if (!wave) return port.surfaceWindow(x.lo,x.hi,k.lo,k.hi,time);
    const margin = withMargins ? this.waveMargin(projection)*(home.x.at(-1)-home.x[0])/2 : 0;
    return port.complexWindow(x.lo,x.hi,time,margin);
  }
}

// Clip the axis to the stage before placing its arrow and title.
function visibleSegment(x, y, ux, uy, length, width, height, bounded, top) {
  let lo = bounded ? 0 : -8, hi = bounded ? length : length+22;
  const frame = bounded ? [[x,ux,0,width],[y,uy,0,height]] : [[x,ux,10,width-10],[y,uy,top+12,height-14]];
  for (const [start, direction, min, max] of frame) {
    if (Math.abs(direction) < 1e-10) {
      if (start < min || start > max) return null;
    } else {
      const a = (min-start)/direction, b = (max-start)/direction;
      lo = Math.max(lo, Math.min(a,b)); hi = Math.min(hi, Math.max(a,b));
    }
  }
  return hi-lo >= (bounded ? 1 : 24) ? [lo,hi] : null;
}

// Coordinates in the GL mesh are normalized. The axes carry the physical units of each sample.
export function spatialAxes(projection, width, height, domains, language, complexWave) {
  const origin = domains.map(({lo, hi, start, end}) => start + (end-start)*(clamp(0,lo,hi)-lo)/(hi-lo));
  const endpoints = [], titles = [], numbers = [], labels = [], boxes = [];
  const top = projection.top ?? 0;
  const zeros = [], originVisible = domains.every(({lo,hi}) => lo <= 0 && hi >= 0);
  const axes = domains.map(({lo, hi, start, end, title}, index) => {
    const bounded = complexWave && index !== 0;
    const headed = domains[index].headed ?? (complexWave && index === 0);
    if (bounded) {
      // One physical amplitude unit in the same world coordinates as the WebGL wave.
      const unit = (end-start)/(hi-lo);
      start = -unit; end = unit;
      lo = -1; hi = 1;
    }
    const key = ['x','y','z'][index], low = [...origin], high = [...origin];
    low[index] = start; high[index] = end;
    const [x,y] = projection.project(...low), [endX,endY] = projection.project(...high);
    const dx = endX-x, dy = endY-y, length = Math.hypot(dx,dy);
    if (length < (bounded ? 1 : 22)) return hiddenAxis;
    const ux = dx/length, uy = dy/length, segment = visibleSegment(x,y,ux,uy,length,width,height,bounded,top);
    if (!segment) return hiddenAxis;
    const [first,last] = segment, tipX = x+last*ux, tipY = y+last*uy;
    let nx = -uy, ny = ux;
    if (Math.abs(ux) >= Math.abs(uy) ? ny < 0 : nx > 0) { nx = -nx; ny = -ny; }
    titles.push({axis:key,kind:'title',text:title,x:tipX,y:tipY,nx,ny,ux,uy});
    const ticks = [];
    const lastTick = bounded ? last : last - (headed ? axisTickToTip() : 6);
    for (const mark of projectedTicks(lo,hi,length,language)) {
      const t = (mark.value-lo)/(hi-lo)*length;
      if (t < first || t > lastTick) continue;
      if (bounded && (t < 3 || length-t < 3)) continue;
      const px = x+t*ux, py = y+t*uy;
      ticks.push(new AxisLine(px,py,px+nx*mark.length,py+ny*mark.length));
      if (mark.label === null) continue;
      const label = {axis:key,kind:'tick',text:mark.label,x:px+nx*16,y:py+ny*16+4,anchor:'middle'};
      if (mark.value === 0) { if (originVisible) zeros.push({...label,axis:'xyz',kind:'origin'}); }
      else numbers.push(label);
    }
    if (bounded) {
      const unitLabel = language === 'en' ? '1.0' : '1,0';
      for (const [t,text] of [[0,'-'+unitLabel],[length,unitLabel]]) {
        if (t < first || t > last) continue;
        const px = x+t*ux, py = y+t*uy;
        ticks.push(new AxisLine(px-6*nx,py-6*ny,px+6*nx,py+6*ny));
        const outward = t === 0 ? -1 : 1;
        endpoints.push({axis:key,kind:'tick',text,x:px,y:py,nx,ny,ux:outward*ux,uy:outward*uy});
      }
    }
    // The clipped endpoint is the visible tip. Axis insets the supplied endpoint.
    const inset = headed ? axisTipInset() : 0;
    return new Axis(new AxisLine(x+first*ux,y+first*uy,tipX+inset*ux,tipY+inset*uy),ticks,true,headed);
  });

  function place(label, w, h) {
    const box = {left:label.x-w/2,right:label.x+w/2,top:label.y-h+3,bottom:label.y+4};
    if (box.left<1 || box.right>width-1 || box.top<top+1 || box.bottom>height-1 ||
        boxes.some(b => box.left < b.right+2 && box.right > b.left-2 && box.top < b.bottom+2 && box.bottom > b.top-2))
      return false;
    if (label.kind === 'origin' && axes.some(a => a.visible && crosses(a.shaft,box))) return false;
    boxes.push(box);
    labels.push(new AxisLabel(label.axis,label.kind,label.text,label.x,label.y,label.anchor,label.kind === 'origin'));
    return true;
  }
  function crosses(line,b) {
    if (Math.max(line.x1,line.x2)<b.left || Math.min(line.x1,line.x2)>b.right ||
        Math.max(line.y1,line.y2)<b.top || Math.min(line.y1,line.y2)>b.bottom) return false;
    const dx=line.x2-line.x1, dy=line.y2-line.y1;
    const distance=Math.abs(dy*(b.left+b.right-2*line.x1)-dx*(b.top+b.bottom-2*line.y1));
    return distance <= Math.abs(dy)*(b.right-b.left)+Math.abs(dx)*(b.bottom-b.top);
  }
  const titleWidths = {position:39, positionY:39, positionZ:39, wavenumber:95, wigner:49, realAmplitude:30, imagAmplitude:30};
  function placeEndLabel(label) {
    const title = label.kind === 'title';
    const w = title ? titleWidths[label.text] : 7*label.text.length+3, h = title ? 18 : 13;
    // At steep rotations several tips can project onto the same few pixels.
    for (const shift of (complexWave || domains.some(a=>a.headed)) ? [0,16,-16,32,-32,48,-48] : [0]) {
      const along = (title ? 9 : 0) + shift;
      // Reserve half a formula width beside nearly vertical spatial axes.
      const gap=title && domains.some(a=>a.headed) ? 23 : 17;
      for (const offset of [gap,-gap,34,-34]) {
        const x = clamp(label.x+along*label.ux+offset*label.nx,w/2+2,width-w/2-2);
        const y = clamp(label.y+along*label.uy+offset*label.ny+4,top+h,height-6);
        if (place({...label,x,y,anchor:'middle'},w,h)) return;
      }
    }
  }
  endpoints.forEach(placeEndLabel);
  titles.forEach(placeEndLabel);
  for (const label of numbers) place(label,7*label.text.length+3,13);
  for (const zero of zeros) if (place(zero,7*zero.text.length+3,13)) break;
  return new PlotAxes(axes[0],axes[1],labels,axes[2]);
}
