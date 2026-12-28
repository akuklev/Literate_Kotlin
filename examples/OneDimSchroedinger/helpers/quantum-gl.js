import { canvasWaveInks } from './wave-inks.js';
import { wignerPalette } from './wigner-palette.js';
import { heatmapMatrices } from './heatmap.js';
import { createPotentialCloud, potentialBoundaries, potentialInks } from './potential-cloud.js';
import { waveAmplitudeScale } from './build/js/solver.mjs';

const phaseLightness = .72, phaseChroma = .105;
export function phaseColor(degrees) {
  return `oklch(${phaseLightness} ${phaseChroma} ${degrees})`;
}

// Sample the shader's OKLab circle explicitly, including both real half-axes.
let wheelImage;
export function phaseWheel() {
  if (wheelImage) return wheelImage;
  const canvas=document.createElement('canvas');
  canvas.width=360; canvas.height=1;
  const ctx=canvas.getContext('2d');
  for(let degree=0;degree<360;degree++) {
    ctx.fillStyle=phaseColor(degree);
    ctx.fillRect(degree,0,1,1);
  }
  const palette=ctx.getImageData(0,0,360,1).data;
  const size=160;
  canvas.width=canvas.height=size;
  const image=ctx.createImageData(size,size);
  for(let y=0;y<size;y++) for(let x=0;x<size;x++) {
    const angle=Math.atan2(size/2-y-.5,x+.5-size/2);
    const hue=(Math.round(angle*180/Math.PI)+360)%360;
    const i=4*(y*size+x);
    image.data[i]=palette[4*hue];
    image.data[i+1]=palette[4*hue+1];
    image.data[i+2]=palette[4*hue+2];
    image.data[i+3]=255;
  }
  ctx.putImageData(image,0,0);
  wheelImage='url('+canvas.toDataURL()+') center / cover';
  return wheelImage;
}

// The scientific scene uses x horizontally, y in depth and z in height.
const vertex = `
attribute vec3 point;
attribute vec3 value;
uniform mat4 matrix;
uniform bool densityPlot;
varying vec3 world;
varying vec3 data;
void main() {
  world=point; data=value; gl_Position=matrix*vec4(point,1.0);
  // Growing trial waves can exceed the viewport by many orders of magnitude.
  if(densityPlot) gl_Position.y=clamp(gl_Position.y,-64.0,64.0);
}
`;
export const phaseShader = `
vec3 encode(vec3 c) {
  return mix(12.92*c,1.055*pow(max(c,vec3(0.0)),vec3(1.0/2.4))-.055,step(vec3(.0031308),c));
}
vec3 phaseInk(vec2 z) {
  float angle=atan(z.y,z.x);
  float a=${phaseChroma}*cos(angle), b=${phaseChroma}*sin(angle), L=${phaseLightness};
  vec3 lms=vec3(L+.3963377774*a+.2158037573*b,L-.1055613458*a-.0638541728*b,L-.0894841775*a-1.291485548*b);
  lms=lms*lms*lms;
  return encode(vec3(dot(lms,vec3(4.0767416621,-3.3077115913,.2309699292)),
                     dot(lms,vec3(-1.2684380046,2.6097574011,-.3413193965)),
                     dot(lms,vec3(-.0041960863,-.7034186147,1.707614701))));
}
`;
const fragment = `
precision highp float;
varying vec3 world;
varying vec3 data;
uniform int mode;
uniform vec4 ink;
uniform int fadeMode;
uniform vec4 activeBox, margins;
uniform vec4 amplitudeBox;
uniform vec2 amplitudeMargins;
uniform sampler2D wignerColors;
${phaseShader}
float edgeAlpha(float p, float lo, float hi, float before, float after) {
  if(p < lo) return before > 0.0 ? max(0.0,1.0-(lo-p)/before) : 0.0;
  if(p > hi) return after > 0.0 ? max(0.0,1.0-(p-hi)/after) : 0.0;
  return 1.0;
}
void main() {
  float alpha=ink.a;
  if(fadeMode==1) {
    alpha*=edgeAlpha(gl_FragCoord.x,activeBox.x,activeBox.z,margins.x,margins.z);
    alpha*=edgeAlpha(gl_FragCoord.y,activeBox.y,activeBox.w,margins.y,margins.w);
  } else if(fadeMode==2) {
    alpha*=edgeAlpha(world.x,activeBox.x,activeBox.z,margins.x,margins.z);
    alpha*=edgeAlpha(world.y,amplitudeBox.x,amplitudeBox.z,amplitudeMargins.x,amplitudeMargins.x);
    alpha*=edgeAlpha(world.z,amplitudeBox.y,amplitudeBox.w,amplitudeMargins.y,amplitudeMargins.y);
  }
  if(alpha<=0.0) discard;
  vec3 c=ink.rgb;
  float w=data.x;
  if(mode==1) c=texture2D(wignerColors,vec2(.5+clamp(w,-1.0,1.0)*128.0/257.0,.5)).rgb;
  if(mode==2 || mode==3) {
    float across=clamp(.5+.32*world.x+.19*world.y,0.0,1.0);
    if(mode==2) c=mix(vec3(.04,.60,.015),vec3(1.0,.62,.015),across);
    else {
      vec3 crest=mix(vec3(.63,.48,.96),vec3(1.0,.91,.61),.5+.49*data.z);
      crest=mix(crest,vec3(.99,.62,.68),.34);
      c=mix(vec3(.62,.87,.91),crest,smoothstep(.015,.65,abs(w)));
    }
    c*=clamp(.87+.22*data.y,.60,1.16);
    float contour=abs(fract(w*9.0+.5)-.5);
    c=mix(c,mode==2 ? c*.63 : vec3(1.0), (1.0-smoothstep(.01,.055,contour))*smoothstep(.025,.11,abs(w))*.72);
  }
  if(mode==4) c=phaseInk(data.xy);
  gl_FragColor=vec4(c,alpha);
}`;

const point=(x,y,z=0,a=0,b=0,c=0)=>[x,y,z,a,b,c];
function gridIndices(nx,ny) {
  const indices=new Uint16Array((nx-1)*(ny-1)*6);
  let k=0;
  for(let j=0;j<ny-1;j++) for(let i=0;i<nx-1;i++) {
    const a=nx*j+i;
    indices[k++]=a; indices[k++]=a+1; indices[k++]=a+nx;
    indices[k++]=a+1; indices[k++]=a+nx+1; indices[k++]=a+nx;
  }
  return indices;
}
function shader(gl,type,source) {
  const s=gl.createShader(type);
  gl.shaderSource(s,source); gl.compileShader(s);
  if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(s));
  return s;
}

export function makeProgram(gl, vertex, fragment) {
  const program=gl.createProgram();
  for(const [kind,source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]) {
    const s=shader(gl,kind,source); gl.attachShader(program,s); gl.deleteShader(s);
  }
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
  return program;
}

export function createRenderer(canvas) {
  const gl=canvas.getContext('webgl',{antialias:true,alpha:false,preserveDrawingBuffer:false});
  if(!gl) return null;
  const program=makeProgram(gl, vertex, fragment);
  gl.useProgram(program);
  const xyz=gl.getAttribLocation(program,'point'), attr=gl.getAttribLocation(program,'value');
  gl.enableVertexAttribArray(xyz); gl.enableVertexAttribArray(attr);
  const uniform=name=>gl.getUniformLocation(program,name);
  const matrix=uniform('matrix'), mode=uniform('mode'), ink=uniform('ink');
  const densityPlot=uniform('densityPlot');
  const fadeMode=uniform('fadeMode'), activeBox=uniform('activeBox'), margins=uniform('margins');
  const amplitudeBox=uniform('amplitudeBox'), amplitudeMargins=uniform('amplitudeMargins');
  const vertices=gl.createBuffer(), elements=gl.createBuffer();
  const planeVertices=gl.createBuffer();
  let batches=[], spatial=false, background=[1,1,1], fg=[.10,.14,.18];
  let heatScene, loadedPalette, paletteTexture;
  function bindPalette(light) {
    const palette = wignerPalette(light);
    if (!paletteTexture) paletteTexture = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D,paletteTexture);
    if (loadedPalette === palette) return;
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,palette.samples,1,0,gl.RGBA,gl.UNSIGNED_BYTE,palette.rgba);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    loadedPalette = palette;
  }
  const waveInks = canvasWaveInks(canvas);
  let cloud, potential;
  function batch(primitive,points,style=0,color=fg,indices=null,panel=null) {
    if(!points.length) return;
    batches.push({primitive, data:points instanceof Float32Array ? points : new Float32Array(points.flat()),style,color,indices,panel});
  }
  // WebGL 1 supports 16-bit indices on every device. Neighboring strips share one row.
  function mesh(values,nx,ny,style,color,panel=null) {
    const rows=Math.floor(65536/nx);
    for(let start=0;start<ny-1;start+=rows-1) {
      const count=Math.min(rows,ny-start);
      batch(gl.TRIANGLES,values.subarray(6*nx*start,6*nx*(start+count)),style,color,gridIndices(nx,count),panel);
    }
  }
  function prepare(scene,high,home = scene) {
    batches=[]; heatScene=scene.kind==='heatmap' ? scene : null;
    const worldX=pos=>2*(pos-home.x[0])/(home.x.at(-1)-home.x[0])-1;
    const curve = scene.kind === 'scatter3d' ? scene.potentialCurve : null;
    potential = curve && { curve, homeMin:home.x[0], homeMax:home.x.at(-1), high,
      planes:potentialBoundaries(curve).map(({x, sign}) => ({x:worldX(x), sign})) };
    spatial=scene.kind==='surface'||scene.kind==='scatter3d';
    const heat=scene.kind==='heatmap', surface=scene.kind==='surface';
    const light=high;
    bindPalette(light);
    background=light ? [1,1,1] : [.065,.080,.105];
    fg=light ? [.10,.15,.19] : [.88,.91,.94];
    const {x,y,z}=scene, nx=x.length;
    let signed=false;
    if(heat) {
      const ny=y.length, values=new Float32Array(nx*ny*6);
      const peak=scene.colorLimit;
      for(let j=0;j<ny;j++) for(let i=0;i<nx;i++) {
        const a=j*nx+i;
        values[a*6]=i/(nx-1); values[a*6+1]=j/(ny-1); values[a*6+3]=z[a]/peak;
      }
      mesh(values,nx,ny,1,fg,'field');
      const marginal=(arr,re,im,panel,peak)=> {
        const curve=[], strip=[];
        for(let i=0;i<arr.length;i++) {
          const t=i/(arr.length-1), density=arr[i]/peak;
          const vertex=a=>panel==='position' ? point(t,a,0,re[i],im[i]) : point(a,t,0,re[i],im[i]);
          curve.push(vertex(density)); strip.push(vertex(0),vertex(density));
        }
        batch(gl.TRIANGLE_STRIP,strip,4,fg,null,panel);
        batch(gl.LINE_STRIP,curve,0,fg,null,panel);
      };
      marginal(scene.marginalX,scene.positionRe,scene.positionIm,'position',scene.positionLimit);
      const profile = scene.momentumProfile;
      marginal(profile.density,profile.re,profile.im,'momentum',scene.momentumLimit);
    } else if(surface) {
      const ny=y.length, peak=scene.colorLimit, vals=new Float32Array(nx*ny*6);
      const xs=x.map(worldX), ks=y.map(k=>2*(k-home.y[0])/(home.y.at(-1)-home.y[0])-1);
      // Only the GPU coordinates are bounded. The scene keeps the physical samples.
      const elevation=z.map(value=>Math.max(-1e30,Math.min(1e30,value/peak)));
      const dx=(xs.at(-1)-xs[0])/(nx-1), dk=(ks.at(-1)-ks[0])/(ny-1);
      for(let j=0;j<ny;j++) for(let i=0;i<nx;i++) {
        const a=j*nx+i, w=elevation[a];
        const gx=(elevation[j*nx+Math.min(i+1,nx-1)]-elevation[j*nx+Math.max(i-1,0)])/(2*dx);
        const gy=(elevation[Math.min(j+1,ny-1)*nx+i]-elevation[Math.max(j-1,0)*nx+i])/(2*dk);
        const shade=(.83-.38*gx+.42*gy)/Math.hypot(1,gx,gy);
        const at=a*6;
        vals[at]=xs[i];
        vals[at+1]=ks[j];
        vals[at+2]=w; vals[at+3]=w; vals[at+4]=shade; vals[at+5]=(gx-.5*gy)/Math.hypot(1,gx,.5*gy);
      }
      mesh(vals,nx,ny,high?2:3,fg);
      const wire=high ? [.36,.38,.07] : [.15,.28,.34];
      function gridLines(coords,step,points) {
        const spacing=.2*2**Math.round(Math.log2((coords.at(-1)-coords[0])/2));
        for(let l=Math.ceil(coords[0]/spacing-1e-9);l<=Math.floor(coords.at(-1)/spacing+1e-9);l++) {
          const i=Math.round((l*spacing-coords[0])/step);
          batch(gl.LINE_STRIP,points(i),0,wire);
        }
      }
      gridLines(xs,dx,i=>Array.from(ks,(k,j)=>point(xs[i],k,elevation[j*nx+i]+.002)));
      gridLines(ks,dk,j=>Array.from(xs,(x,i)=>point(x,ks[j],elevation[j*nx+i]+.002)));
      signed=home.signed || scene.signed;
    } else {
      const [leftWall,rightWall]=potentialBoundaries(scene.potentialCurve);
      let first=0, end=nx;
      while(first<end && x[first]<(leftWall?.x ?? -Infinity)) first++;
      while(end>first && x[end-1]>(rightWall?.x ?? Infinity)) end--;
      if(spatial) {
        const scale=waveAmplitudeScale(scene.positionLimit);
        const colors=waveInks(light);
        function drawWave(real,imaginary,rgb) {
          const rings=7, count=end-first, tube=new Float32Array(count*rings*6), centreline=[];
          for(let i=first;i<end;i++) centreline.push(point(worldX(x[i]),
            Math.max(-1e30,Math.min(1e30,imaginary[i]/scale)),Math.max(-1e30,Math.min(1e30,real[i]/scale))));
          for(let i=0;i<count;i++) for(let j=0;j<rings;j++) {
            const at=6*(i*rings+j), a=j*2*Math.PI/(rings-1), centre=centreline[i];
            tube[at]=centre[0];
            tube[at+1]=centre[1]+.012*Math.cos(a); tube[at+2]=centre[2]+.012*Math.sin(a);
          }
          const color=rgb.map(channel=>channel/255);
          mesh(tube,rings,count,0,color);
          // Keep the centreline visible even where the tube projects below one pixel.
          batch(gl.LINE_STRIP,centreline,0,color);
        }
        const parts=scene.components;
        if (parts) {
          drawWave(parts.incidentRe,parts.incidentIm,colors.incident);
          drawWave(parts.reflectedRe,parts.reflectedIm,colors.reflected);
        } else drawWave(y,z,colors.selected);
      } else {
        const strip=[], outline=[];
        for(let i=first;i<end;i++) {
          // Keep the GPU vertices finite and preserve the phase of a growing tail.
          const rho=Math.min((y[i]*y[i]+z[i]*z[i])/scene.positionLimit,3e38);
          const divisor=Math.max(1,Math.abs(y[i])/1e30,Math.abs(z[i])/1e30);
          const real=y[i]/divisor, imaginary=z[i]/divisor;
          strip.push(point(x[i],0,0,real,imaginary),point(x[i],rho,0,real,imaginary));
          outline.push(point(x[i],rho));
        }
        batch(gl.TRIANGLE_STRIP,strip,4,fg,null,'field');
        batch(gl.LINE_STRIP,outline,0,fg,null,'field');
      }
    }
    let floats=0, indices=0;
    for(const b of batches) {
      b.offset=floats*4; floats+=b.data.length;
      b.indexOffset=indices*2; indices+=b.indices?.length??0;
    }
    const packed=new Float32Array(floats), indexed=new Uint16Array(indices);
    for(const b of batches) {
      packed.set(b.data,b.offset/4);
      if(b.indices) indexed.set(b.indices,b.indexOffset/2);
    }
    gl.bindBuffer(gl.ARRAY_BUFFER,vertices);gl.bufferData(gl.ARRAY_BUFFER,packed,gl.DYNAMIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,elements);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,indexed,gl.DYNAMIC_DRAW);
    return { signed };
  }
  function drawBoundaryPlanes({matrix, focus, half}, pixelWidth, waveMargin, behindWave) {
    // The wave lies between the ordered boundary planes. Along each projection ray
    // the far wall shows through a fading stroke, and the near wall overlays it.
    const planes = potential.planes.filter(({x},i) => {
      const behind = i === 0 ? matrix[2] < -1e-8 : matrix[2] > 1e-8;
      return behind === behindWave && Math.abs(x-focus[0]) <= half*(1+1e-9)+waveMargin;
    });
    if (!planes.length) return;
    const y0=focus[1]-half, y1=focus[1]+half, z0=focus[2]-half, z1=focus[2]+half;
    const edgeOn = Math.abs(matrix[4])*half*pixelWidth < 1;
    const colors = potentialInks(potential.high);
    gl.bindBuffer(gl.ARRAY_BUFFER, planeVertices);
    gl.vertexAttribPointer(xyz,3,gl.FLOAT,false,0,0);
    gl.disableVertexAttribArray(attr);
    gl.uniform1i(mode,0);
    gl.depthMask(false);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
    for (const {x, sign} of planes) {
      let corners = [x,y0,z0, x,y1,z0, x,y0,z1, x,y1,z1];
      if (edgeOn) {
        // The two projected extremes form a single hairline at the wall.
        corners = matrix[5]*matrix[9] >= 0 ? [x,y0,z0, x,y1,z1] : [x,y1,z0, x,y0,z1];
      }
      gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(corners),gl.STREAM_DRAW);
      gl.uniform4f(ink,...(sign < 0 ? colors.negative : colors.positive),.5);
      gl.drawArrays(edgeOn ? gl.LINES : gl.TRIANGLE_STRIP,0,corners.length/3);
    }
    gl.disable(gl.BLEND);
    gl.depthMask(true);
    gl.enableVertexAttribArray(attr);
  }
  function draw(layout, view) {
    const box=canvas.getBoundingClientRect(), dpr=Math.min(2,window.devicePixelRatio||1);
    const w=Math.max(1,Math.round(box.width*dpr)), h=Math.max(1,Math.round(box.height*dpr));
    if(canvas.width!==w||canvas.height!==h) {canvas.width=w;canvas.height=h;}
    gl.viewport(0,0,w,h); gl.clearColor(...background,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    if (potential) {
      gl.disable(gl.DEPTH_TEST);
      gl.disableVertexAttribArray(xyz); gl.disableVertexAttribArray(attr);
      cloud ??= createPotentialCloud(gl, makeProgram);
      const {half,focus}=view.projection, span=(potential.homeMax-potential.homeMin)/2;
      const centre=potential.homeMin+(1+focus[0])*span;
      cloud.draw(potential.curve, centre-half*span, centre+half*span, potential.high, background,
        view.projection.matrix, w, h, potential.homeMin, potential.homeMax);
      gl.useProgram(program);
      gl.enableVertexAttribArray(xyz); gl.enableVertexAttribArray(attr);
    }
    if(spatial) gl.enable(gl.DEPTH_TEST); else gl.disable(gl.DEPTH_TEST);
    gl.uniform1i(densityPlot,!spatial && !heatScene);
    gl.uniform1i(fadeMode,0);
    gl.depthFunc(gl.LEQUAL);
    if(spatial) gl.uniformMatrix4fv(matrix,false,view.projection.matrix);
    if(potential?.planes.length) drawBoundaryPlanes(view.projection,w,view.waveMargins[0],true);
    const matrices=heatScene ? heatmapMatrices(heatScene,view,layout) : {field:view.matrix};
    function viewport(panel) {
      const r=layout[panel], sx=w/layout.area.canvasWidth, sy=h/layout.area.canvasHeight;
      const left=Math.round(r.left*sx), bottom=Math.round((layout.area.canvasHeight-r.bottom)*sy);
      return [left,bottom,Math.round(r.right*sx)-left,Math.round((layout.area.canvasHeight-r.top)*sy)-bottom];
    }
    const boundedDensity=!spatial && !heatScene;
    if(boundedDensity) {
      const a=layout.area, outer=view.outer, sx=w/a.canvasWidth, sy=h/a.canvasHeight;
      // Only the physical limits of relative density (0 and 1) clip the fill.
      const bottom=Math.max(0,Math.round(h-view.densityY(0)*sy));
      const top=Math.min(h,Math.round(h-view.densityY(1)*sy));
      if(top<=bottom) return;
      gl.scissor(0,bottom,w,top-bottom);
      gl.enable(gl.SCISSOR_TEST);
      gl.uniform1i(fadeMode,1);
      gl.uniform4f(activeBox,a.left*sx,h-a.bottom*sy,a.right*sx,h-a.top*sy);
      gl.uniform4f(margins,(a.left-outer.left)*sx,(outer.bottom-a.bottom)*sy,
        (outer.right-a.right)*sx,(a.top-outer.top)*sy);
      gl.uniformMatrix4fv(matrix,false,view.matrix);
    } else if(potential) {
      const {half,focus}=view.projection, lo=focus[0]-half, hi=focus[0]+half;
      const [pad,imagMargin,realMargin]=view.waveMargins;
      const [left,right]=potential.planes;
      const atLeft=left && left.x>=lo-pad, atRight=right && right.x<=hi+pad;
      gl.uniform1i(fadeMode,2);
      gl.uniform4f(activeBox,atLeft ? Math.min(lo,left.x) : lo,0,atRight ? Math.max(hi,right.x) : hi,0);
      gl.uniform4f(margins,atLeft ? 0 : pad,0,atRight ? 0 : pad,0);
      gl.uniform4f(amplitudeBox,focus[1]-half,focus[2]-half,focus[1]+half,focus[2]+half);
      gl.uniform2f(amplitudeMargins,imagMargin,realMargin);
    }
    function drawBatch(b) {
      if(b.panel && !boundedDensity) {
        gl.viewport(...viewport(b.panel));
        gl.uniformMatrix4fv(matrix,false,matrices[b.panel]);
      }
      gl.bindBuffer(gl.ARRAY_BUFFER,vertices);
      gl.vertexAttribPointer(xyz,3,gl.FLOAT,false,24,b.offset);gl.vertexAttribPointer(attr,3,gl.FLOAT,false,24,b.offset+12);
      gl.uniform1i(mode,b.style);gl.uniform4f(ink,...b.color,1);
      if(b.indices) {
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,elements);
        gl.drawElements(b.primitive,b.indices.length,gl.UNSIGNED_SHORT,b.indexOffset);
      } else gl.drawArrays(b.primitive,0,b.data.length/6);
    }
    if(potential) {
      // A translucent tube and its centreline must contribute once per pixel.
      gl.colorMask(false,false,false,false);
      batches.forEach(drawBatch);
      gl.colorMask(true,true,true,true);
    }
    if(boundedDensity || potential) {
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
    }
    batches.forEach(drawBatch);
    gl.disable(gl.BLEND);
    gl.uniform1i(fadeMode,0);
    if(potential?.planes.length) drawBoundaryPlanes(view.projection,w,view.waveMargins[0],false);
    if(boundedDensity) gl.disable(gl.SCISSOR_TEST);
  }
  return { prepare, draw,
    destroy() {
      cloud?.destroy();
      gl.deleteTexture(paletteTexture);
      gl.deleteBuffer(vertices);
      gl.deleteBuffer(elements);
      gl.deleteBuffer(planeVertices);
      gl.deleteProgram(program);
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    }
  };
}
