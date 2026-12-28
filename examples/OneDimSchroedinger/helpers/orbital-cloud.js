import { makeProgram } from './quantum-gl.js';
import { potentialInks } from './potential-cloud.js';
import { vertex, volume, shade } from './orbital-shaders.js';
import { plotNavigation } from './plot-navigation.js';

function program(gl, fragment) {
  const id = makeProgram(gl, vertex, fragment);
  const uniforms = {};
  for (let i=0; i<gl.getProgramParameter(id,gl.ACTIVE_UNIFORMS); i++) {
    const {name} = gl.getActiveUniform(id,i);
    uniforms[name] = gl.getUniformLocation(id,name);
  }
  return {id, ...uniforms};
}

// Each 1D RG pair has two spare channels for its centred differences.
// The shader combines these derivatives by the product rule for lighting.
function withSlopes(data) {
  for (let i=0;i<data.length;i+=4) {
    const a=Math.max(0,i-4), b=Math.min(data.length-4,i+4);
    data[i+2]=.5*(data[b]-data[a]);
    data[i+3]=.5*(data[b+1]-data[a+1]);
  }
  return data;
}

// Keep normalized amplitudes inside half-float range for very diffuse
// or tightly bound levels. The original samples also feed the TikZ plot.
function radialTexture(field,samples) {
  const scaled=new Float32Array(samples);
  const factor=field.focus**(field.dimensions/2);
  for (let i=0;i<scaled.length;i+=4) {
    scaled[i]=clamp(samples[i]*factor,-30000,30000);
    scaled[i+1]=clamp(samples[i+1]*factor,-30000,30000);
  }
  return field.polar.length ? withSlopes(scaled) : scaled;
}

function pipeline(gl) {
  const project = program(gl,volume), light = program(gl,shade);
  const frame = gl.createFramebuffer();
  const targets = [gl.TEXTURE_2D_ARRAY,gl.TEXTURE_2D,gl.TEXTURE_2D,gl.TEXTURE_2D];
  const maps = targets.map(target => {
    const texture = gl.createTexture();
    gl.bindTexture(target,texture);
    gl.texParameteri(target,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
    gl.texParameteri(target,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    gl.texParameteri(target,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
    gl.texParameteri(target,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    return texture;
  });
  const bind = i => {
    gl.activeTexture(gl.TEXTURE0+i);
    gl.bindTexture(targets[i],maps[i]);
  };
  let nx=0, ny=0, source, potentialTable;
  function projection(pass,view) {
    gl.uniform2fv(pass.span,view.span); gl.uniform2fv(pass.offset,view.offset);
    gl.uniform1i(pass.split,view.split); gl.uniform1i(pass.stacked,view.stacked);
  }
  let surface;
  function integral(view, field, time, samples, {spin,basis,cut,exposure,probability}, dragging, moving) {
    const {w,h,right,up,front} = view;
    const planar = field.dimensions===2, oscillator = field.family==='oscillator';
    const mono = field.bands===1, packet=field.bands>1;
    const outline=probability>0 && !mono;
    const packetBudget=(moving ? 310000 : 710000)/Math.sqrt(field.modes);
    const budget = dragging ? 140000 : planar ? 1700000 : packet && outline ? packetBudget : moving ? 420000 : 830000;
    const ratio = Math.min(1,Math.sqrt(budget/(w*h)));
    const width=Math.round(w*ratio), height=Math.round(h*ratio);
    gl.useProgram(project.id);
    gl.bindFramebuffer(gl.FRAMEBUFFER,frame);
    if (width!==nx || height!==ny) {
      nx=width; ny=height;
      bind(2);
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,nx,ny,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
      gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,maps[2],0);
    }
    gl.viewport(0,0,nx,ny);
    if (field!==source) {
      const blank = new Float32Array(4);
      bind(1);
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA16F,field.polar.length/4 || 1,1,0,gl.RGBA,gl.FLOAT,
        field.polar.length ? withSlopes(field.polar) : blank);
      bind(0);
      gl.texImage3D(gl.TEXTURE_2D_ARRAY,0,gl.RGBA16F,field.width,field.height,field.modes,0,gl.RGBA,gl.FLOAT,
        field.diagramRadius ? radialTexture(field,samples) : samples.length ? samples : blank);
      source = field;
    } else if (!field.staticField && !oscillator) {
      bind(0);
      gl.texSubImage3D(gl.TEXTURE_2D_ARRAY,0,0,0,0,field.width,field.height,field.modes,gl.RGBA,gl.FLOAT,
        field.diagramRadius ? radialTexture(field,samples) : samples);
    }
    gl.uniform1i(project.amplitudes,0); gl.uniform1i(project.angular,1);
    projection(project,view);
    gl.uniform3fv(project.right,right); gl.uniform3fv(project.up,up); gl.uniform3fv(project.front,front);
    gl.uniform1i(project.planar,planar); gl.uniform1i(project.cut,cut);
    // A stationary orbital only changes its global phase. Reuse its
    // quantile through camera and exposure changes. A moving packet writes
    // every frame to the same array, so its cache key also includes time.
    if (!outline) surface=null;
    else if (!surface || surface.probability!==probability || surface.samples!==samples ||
      surface.spin!==spin || surface.basis!==basis ||
      (packet && (surface.time!==time || surface.split!==view.split))) {
      const level=packet ? field.packetLevels(view.split,probability) : [field.surfaceDensity(samples,spin,basis,probability)];
      surface={samples,spin,basis,probability,time,split:view.split,level};
    }
    const [left=0,rightLevel=left,leftMass=1,rightMass=1]=surface?.level ?? [];
    gl.uniform2f(project.levels,left,rightLevel);
    gl.uniform2f(project.opacityScale,Math.sqrt(Math.min(1,leftMass)),Math.sqrt(Math.min(1,rightMass)));
    const steps=outline ? (dragging ? 84 : moving ? 144 : 256) : (dragging ? 40 : moving ? 76 : 128);
    gl.uniform1i(project.steps,steps);
    gl.uniform1i(project.basis,basis); gl.uniform1i(project.spin,spin);
    gl.uniform2f(project.azimuths,field.upper,field.lower);
    gl.uniform1f(project.exposure,2**exposure);
    gl.uniform1i(project.wave,oscillator ? 1 : mono ? 2 : packet ? 3 : 0);
    // Measure optical depth in beam widths so enlarging the viewing ball
    // for a wide target does not make the incident field disappear.
    const length=packet ? Math.sqrt(2*Math.PI)*field.spread : 1;
    const beam=field.bands>0 && field.family!=='plane';
    const gain=beam ? (planar ? (mono ? 2.6 : 1.65) : .65*field.radius/field.spread) : 1;
    gl.uniform1f(project.focus,field.focus/field.radius);
    gl.uniform1i(project.quadratic,field.quadratic);
    gl.uniform1f(project.strength,packet && outline ? 1 : gain*length**field.dimensions);
    if (oscillator) {
      const [x,y,kx,ky,phase,b]=field.motion(time);
      gl.uniform2f(project.centre,x/field.radius,y/field.radius);
      gl.uniform2f(project.momentum,kx*field.radius,ky*field.radius);
      gl.uniform1f(project.inverseWidth,(field.radius/b)**2);
      gl.uniform1f(project.angle,phase%(2*Math.PI));
    }
    gl.drawArrays(gl.TRIANGLES,0,3);
  }
  function illuminate(view,field,time,{palette,light:day,cut,showPotential}) {
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);
    gl.viewport(0,0,view.w,view.h);
    gl.useProgram(light.id);
    bind(2);
    const angle=field.staticField ? -field.energy*time : 0;
    gl.uniform1i(light.cloudTex,2);
    const beam=field.bands>0;
    gl.uniform1i(light.beam,beam);
    gl.uniform1i(light.spatial,field.dimensions===3);
    showPotential = showPotential && beam;
    gl.uniform1i(light.potentialTex,showPotential ? 3 : 2);
    gl.uniform1f(light.potentialRadius,showPotential ? field.potentialRadius/field.radius : 0);
    if (showPotential) {
      const table=field.potentialCloud;
      if (table!==potentialTable) {
        bind(3);
        gl.texImage2D(gl.TEXTURE_2D,0,gl.RG16F,table.length/2,1,0,gl.RG,gl.FLOAT,table);
        potentialTable=table;
      }
      projection(light,view);
      gl.uniform1i(light.cut,cut);
      const {positive,negative}=potentialInks(day);
      gl.uniform3fv(light.positive,positive);
      gl.uniform3fv(light.negative,negative);
    }
    gl.uniform2f(light.rotation,Math.cos(angle),Math.sin(angle));
    gl.uniform1i(light.palette,palette); gl.uniform1i(light.light,day);
    gl.drawArrays(gl.TRIANGLES,0,3);
  }
  function dispose() {
    gl.deleteFramebuffer(frame);
    for (const texture of maps) gl.deleteTexture(texture);
    gl.deleteProgram(project.id);
    gl.deleteProgram(light.id);
  }
  return {integral,illuminate,dispose};
}

const clamp = (x,min,max) => Math.min(max,Math.max(min,x));
const initial = (beam=false) => ({yaw:beam ? .36 : .7,tilt:beam ? 1.15 : .37,zoom:1,offset:[0,0]});

export function cloudRenderer(canvas, report) {
  const gl=canvas.getContext('webgl2',{alpha:true,antialias:false,premultipliedAlpha:false});
  if (!gl) return null;
  let gpu=pipeline(gl), camera=initial(), width=0, height=0, visible=false, moved=false;
  let field, samples, style, view, time=0, running=false, stamp, raf, settled, dragging=false;
  let reproject=true, recolor=true, previousFrame=-Infinity;

  function layout() {
    if (!field || !style || !width || !height) return;
    const scale=Math.min(2,window.devicePixelRatio || 1);
    const w=Math.max(1,Math.round(width*scale)), h=Math.max(1,Math.round(height*scale));
    if (canvas.width!==w) canvas.width=w;
    if (canvas.height!==h) canvas.height=h;
    const {yaw,tilt,zoom,offset}=camera;
    const c=Math.cos(yaw), s=Math.sin(yaw), a=Math.cos(tilt), b=Math.sin(tilt);
    const split=style.separate && field.bands>0, stacked=split && width<height;
    const ww=split && !stacked ? width/2 : width, hh=stacked ? height/2 : height;
    const diameter=field.bands ? 2.12 : 1.94;
    const magnification=zoom*field.radius/field.focus;
    const unit=Math.max(Math.min(ww,hh)*magnification/diameter,
      field.bands ? zoom*Math.hypot(ww,hh)*.55 : 0);
    const span=[ww/unit,hh/unit];
    view={w,h,right:[c,s,0],up:[-s*b,c*b,a],front:[s*a,-c*a,b],span,offset,split,stacked};
    report.view({right:view.right,up:view.up,unit,zoom:magnification,moved,split,stacked,ww,hh,offset});
    queue(true);
  }

  function queue(integrate) {
    reproject ||= integrate;
    recolor = true;
    if (!raf && field && view && visible && gpu) raf=requestAnimationFrame(draw);
  }
  function draw(now) {
    raf=0;
    if (!gpu || !field || !visible) return;
    const animated = running && !field.staticField;
    if (animated && !reproject && now-previousFrame<32) { queue(false); return; }
    const t=field.staticField ? 0 : time;
    const refresh=!samples || stamp!==t;
    if (refresh) {
      samples=field.samples(t);
      stamp=t;
      if (field.diagramRadius) report.radial(samples);
      if (field.bands>1) {
        let peak=0;
        for (let i=0;i<samples.length;i+=4)
          peak=Math.max(peak,samples[i]**2+samples[i+1]**2);
        report.outside(peak*(Math.sqrt(2*Math.PI)*field.spread)**field.dimensions<.002);
      }
    }
    if (refresh || reproject) {
      gpu.integral(view,field,t,samples,style,dragging,animated);
      reproject=false;
    }
    if (recolor || refresh) gpu.illuminate(view,field,time,style);
    previousFrame=now;
    recolor=false;
  }
  function cameraChanged() {
    moved=dragging=true;
    clearTimeout(settled);
    settled=setTimeout(() => {
      dragging=false;
      if (field?.bands && view) {
        const extent=view.span.map((length,i)=>length*(.5+Math.abs(view.offset[i])));
        report.reveal(Math.hypot(...extent)*field.radius/(.94*field.focus));
      }
      queue(true);
    },150);
    layout();
  }
  function reset() { camera=initial(field?.bands); moved=false; layout(); }
  function rotate(dx,dy) {
    camera.yaw-=dx*.009;
    camera.tilt=clamp(camera.tilt+dy*.009,-Math.PI/2,Math.PI/2);
    cameraChanged();
  }
  // Updating the wave radius can insert new axes and change the layout.
  // Leave the ResizeObserver delivery cycle before doing either.
  let resizeFrame=0;
  const navigation=plotNavigation(canvas,{
    resize(w,h) {
      cancelAnimationFrame(resizeFrame);
      resizeFrame=requestAnimationFrame(()=>{
        width=w;height=h;
        report.stageSize(w,h);
        layout();
      });
    },
    screenRect:() => canvas.getBoundingClientRect(),
    get rotate() { return field?.dimensions===3 ? rotate : null; },
    turnRate:.009,
    resetWindow:reset,
    navigate(u,v,du,dv,ratio) {
      if (!view) return;
      const prev=camera.zoom, zoom=clamp(prev/ratio,.45,14);
      const factors=view.split ? (view.stacked ? [1,2] : [2,1]) : [1,1];
      camera.offset=camera.offset.map((x,i) => {
        const focus=((i ? v : u)*factors[i])%1-.5;
        return clamp(focus+(x-focus)*zoom/prev+(i ? dv : du)*factors[i],-zoom*.52,zoom*.52);
      });
      camera.zoom=zoom;
      cameraChanged();
    }
  });
  const observer=new IntersectionObserver(([entry]) => {
    visible=entry.isIntersecting;
    if (visible) queue(true);
  });
  observer.observe(canvas);
  function lose(event) { event.preventDefault(); gpu=null; }
  function restore() { gpu=pipeline(gl); queue(true); }
  canvas.addEventListener('webglcontextlost',lose);
  canvas.addEventListener('webglcontextrestored',restore);
  return {
    reset,
    update(next,options) {
      const changed=field!==next;
      const place=changed || style?.separate!==options.separate;
      const geometry=place || ['probability','exposure','spin','basis','cut'].some(k => style?.[k]!==options[k]);
      if (changed) {
        if (field?.dimensions!==next?.dimensions || field?.family!==next?.family) { camera=initial(next?.bands); moved=false; }
        field=next;
        samples=null;
      }
      style=options;
      if (place) layout();
      else queue(geometry);
    },
    clock(frame) {
      const stopped=running && !frame.running;
      running=frame.running; time=frame.time;
      if (field && (!field.staticField || style.palette)) queue(stopped && !field.staticField);
    },
    destroy() {
      cancelAnimationFrame(raf);
      cancelAnimationFrame(resizeFrame);
      clearTimeout(settled);
      observer.disconnect();
      navigation.destroy();
      canvas.removeEventListener('webglcontextlost',lose);
      canvas.removeEventListener('webglcontextrestored',restore);
      gpu?.dispose();
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    }
  };
}
