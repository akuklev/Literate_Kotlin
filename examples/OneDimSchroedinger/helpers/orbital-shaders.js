import { phaseShader } from './quantum-gl.js';

// A single triangle covers both the full image and the two scattering panes.
export const vertex = `#version 300 es
out vec2 uv;
void main() {
  uv = vec2(gl_VertexID == 1 ? 2. : 0., gl_VertexID == 2 ? 2. : 0.);
  gl_Position = vec4(uv*2.-1.,0.,1.);
}`;

// Both layers use exactly the same origin and scale in each scattering pane.
const projection = `
uniform vec2 span, offset;
uniform bool split, stacked;
vec2 positionInPane() {
  vec2 at=uv;
  if(split) {
    if(stacked) at.y=fract(at.y*2.);
    else at.x=fract(at.x*2.);
  }
  return (at-.5-offset)*span;
}`;

// The ray integral is independent of a stationary state's global phase.
// Store its phase moment, lighting and opacity for the inexpensive second pass.
export const volume = `#version 300 es
precision highp float;
precision highp sampler2D;
in vec2 uv;
out vec4 result;

uniform sampler2D angular;
uniform highp sampler2DArray amplitudes;
uniform vec2 azimuths, centre, momentum;
uniform vec3 right, up, front;
uniform float angle, inverseWidth, strength, exposure, focus;
uniform vec2 levels, opacityScale;
uniform int steps, basis, spin, wave;
uniform bool planar, cut, quadratic;
${projection}

const float pi=3.14159265359;
vec2 unit(float a) { return vec2(cos(a),sin(a)); }
vec2 product(vec2 a, vec2 b) { return a.x*b + a.y*vec2(-b.y,b.x); }
vec2 phase(vec2 z) { return z*inversesqrt(max(dot(z,z),1.e-30)); }
// Interpolate between sample centres, including the two endpoints.
vec2 grid(vec2 at, ivec2 size) {
  return at+(.5-at)/vec2(size);
}

// The polar axis is +x. In 3D each layer multiplies cos(m phi), where
// phi runs from +y towards +z. In the plane the second layer is odd in y.
vec4 scattering(vec3 p, float r) {
  ivec3 size=textureSize(amplitudes,0);
  float theta=acos(clamp(p.x/r,-1.,1.));
  vec2 at=grid(vec2(r,theta/pi),size.xy);
  vec4 a=texture(amplitudes,vec3(at,0.));
  if(size.z==1) return a;
  float c=p.y/max(length(p.yz),1.e-12);
  float prev=1., current=c;
  for(int m=1;m<size.z;m++) {
    a+=current*texture(amplitudes,vec3(at,float(m)));
    float next=2.*c*current-prev;
    prev=current;
    current=next;
  }
  return a;
}

// Let a packet leave the finite domain without changing the level set.
// Fade the image at the rim only after locating the physical boundary.
float rimFade(float r) { return 1.-smoothstep(.95,1.,r); }

// xy is the circular mean of component phases and z is the density.
// The spin projections are orthogonal, so their probabilities add.
vec3 cloud(vec3 p, int pane, out vec3 normal) {
  float r=max(length(p),1.e-9);
  normal=vec3(0.);
  if(wave == 1) {
    vec3 q=p-vec3(centre,0.);
    normal=q;
    return vec3(unit(dot(p.xy,momentum)+angle), exp(-dot(q,q)*inverseWidth));
  }
  if(wave >= 2) {
    vec4 z=scattering(p,r);
    vec2 a=pane==0 ? z.xy : pane==1 ? z.zw : z.xy-z.zw;
    float gain=(pane==2 ? levels.y : levels.x)>0. ? strength : strength*rimFade(r);
    return vec3(phase(a),dot(a,a)*gain);
  }
  float coordinate=quadratic ? sqrt(r) : r;
  vec4 radial=texture(amplitudes,vec3(grid(vec2(coordinate,0.),textureSize(amplitudes,0).xy),0.));
  vec2 a=radial.xy;
  float phi=azimuths.x==0. && spin==1 ? 0. : atan(p.y,p.x+1.e-15);
  if(planar) {
    vec2 harmonic=unit(azimuths.x*phi);
    if(basis==1) harmonic.y=-harmonic.y;
    if(basis==2) harmonic=vec2(1.41421356*harmonic.x,0.);
    if(basis==3) harmonic=vec2(1.41421356*harmonic.y,0.);
    vec2 z=product(a,harmonic);
    return vec3(phase(z),dot(z,z)*strength/(2.*pi));
  }
  float mu=clamp(p.z/r,-1.,1.);
  float theta=acos(mu);
  vec4 polar=texture(angular,grid(vec2(theta/pi,0.),textureSize(angular,0)));
  vec2 h=polar.xy;
  if(spin==1) h.y=0.;
  if(spin==2) h.x=0.;
  vec2 weight=h*h;
  float sum=weight.x+weight.y;
  vec2 v=unit(azimuths.x*phi)*sign(h.x)*weight.x;
  if(spin!=1) v+=unit(azimuths.y*phi)*sign(h.y)*weight.y;
  // Differentiate the two factors before projection. A screen-space
  // depth gradient would introduce false rings wherever lobes overlap.
  vec3 er=p/r;
  vec3 et=(mu*er-vec3(0.,0.,1.))*inversesqrt(max(1.e-9,1.-mu*mu));
  float dr=dot(a,radial.zw)*float(textureSize(amplitudes,0).x-1);
  if(quadratic) dr*=.5/coordinate;
  float dt=dot(h,polar.zw)*float(textureSize(angular,0).x-1)/pi;
  normal=-(er*dr*sum*r+et*dt*dot(a,a));
  return vec3(product(phase(a),v)/max(sum,1.e-25), dot(a,a)*strength*sum);
}

void main() {
  int pane=split ? ((stacked ? 1.-uv.y : uv.x)<.5 ? 1 : 2) : 0;
  vec2 xy=positionInPane();
  float level=pane==2 ? levels.y : levels.x;
  float opacityGain=exposure*(pane==2 ? opacityScale.y : opacityScale.x);
  vec3 n;
  float extent=1.-dot(xy,xy);
  if(extent<=0.) { result=vec4(.5,.5,.5,0.); return; }
  if(planar) {
    vec3 q=cloud(vec3(xy,0.),pane,n);
    if(level>0.) {
      float gradient=clamp(fwidth(q.z),level*.0001,level*.5);
      float distance=(q.z-level)/gradient;
      float rim=1.-smoothstep(.35,1.35,abs(distance));
      float inside=smoothstep(-.5,.5,distance);
      float opacity=1.-exp(-opacityGain*(.66*inside+1.9*rim));
      if(wave==3) opacity*=rimFade(length(xy));
      result=vec4(.5+.5*q.xy,.54+.39*rim,opacity);
      return;
    }
    float bright=q.z*exposure*(wave==2 ? .82 : 1.65);
    float alpha=1.-exp(-bright);
    result=vec4(.5+.5*q.xy,.44+.34*bright/(1.+bright),alpha);
    return;
  }
  vec3 base=right*xy.x+up*xy.y;
  float edge=sqrt(extent);
  // A wide coherent state needs more samples through its compact core.
  float limit=quadratic ? atan(edge/focus) : edge;
  float stride=(cut ? limit : 2.*limit)/float(steps);
  float u=(cut ? 0. : limit)-.5*stride;
  float alpha=0., light=0.;
  vec3 lamp=normalize(-.54*right+.8*up+.9*front);
  vec3 halfway=normalize(lamp+front);
  vec2 color=vec2(0.);
  float lastZ=cut ? 0. : edge, lastValue=0.;
  for(int i=0;i<steps;i++,u-=stride) {
    float z=quadratic ? focus*tan(u) : u;
    float stepSize=quadratic ? stride*(1.+z*z/(focus*focus)) : stride;
    vec3 q=cloud(base+front*z,pane,n);
    if(level>0.) {
      // Intersect every entrance and exit of the probability region. Keep
      // rear lobes visible through the front, including across radial nodes.
      if ((lastValue<level)!=(q.z<level)) {
        float a=lastZ, b=z, fa=lastValue, fb=q.z;
        for(int iter=0;iter<4;iter++) {
          float h=.5*(a+b);
          float fh=cloud(base+front*h,pane,n).z;
          if((fh<level)==(fa<level)) { a=h; fa=fh; }
          else { b=h; fb=fh; }
        }
        float hit=mix(a,b,clamp((level-fa)/(fb-fa),0.,1.));
        vec3 point=base+front*hit;
        vec3 surface=cloud(point,pane,n);
        if(wave==3) {
          // A packet has no single radial factor. Use the full spatial
          // density gradient only at intersections with the boundary.
          float delta=.5/float(textureSize(amplitudes,0).x-1);
          for(int axis=0;axis<3;axis++) {
            vec3 d=vec3(0.),unused;
            d[axis]=delta;
            float lo=cloud(point-d,pane,unused).z;
            float hi=cloud(point+d,pane,unused).z;
            n[axis]=lo-hi;
          }
        }
        n*=inversesqrt(max(1.e-30,dot(n,n)));
        if(cut && i==0) n=front;
        if(dot(n,front)<0.) n=-n;
        float rim=pow(1.-clamp(dot(n,front),0.,1.),3.);
        float specular=pow(max(0.,dot(n,halfway)),44.);
        float shine=.18+.51*max(0.,dot(n,lamp))+.44*rim+.52*specular;
        float optical=(lastValue<level ? .78 : .29)+1.08*rim+.46*specular;
        float part=(1.-alpha)*(1.-exp(-opacityGain*optical));
        if(wave==3) part*=rimFade(length(point));
        color+=part*surface.xy;
        light+=part*min(1.,shine);
        alpha+=part;
      }
      lastValue=q.z;
      lastZ=z;
      if(alpha>.995) break;
      continue;
    }
    float rho=q.z*exposure;
    // A soft isodensity layer reveals the lobes, with a transparent core.
    float fill=rho/(.34+rho);
    float shell=4.*fill*(1.-fill);
    shell*=shell;
    float extinction=wave>=2 ? 1.32*rho : 5.4*shell*shell*shell*shell+.64*fill;
    float contribution=(1.-alpha)*(1.-exp(-stepSize*extinction));
    color+=contribution*q.xy;
    if(wave<=1) {
      n*=inversesqrt(max(1.e-30,dot(n,n)));
      float glint=pow(max(0.,dot(n,halfway)),12.);
      light+=contribution*(.24+.41*abs(dot(n,front))+.21*max(0.,dot(n,lamp))+.22*glint);
    }
    alpha+=contribution;
    if(alpha>.998) break;
  }
  float norm=1./max(alpha,1.e-6);
  result=vec4(.5+.5*color*norm,wave>=2 && level==0. ? .53 : light*norm,alpha);
}`;

export const shade = `#version 300 es
precision highp float;
in vec2 uv;
out vec4 result;
uniform sampler2D cloudTex;
uniform highp sampler2D potentialTex;
uniform float potentialRadius;
uniform vec3 positive, negative;
uniform vec2 rotation;
uniform int palette;
uniform bool light, cut, beam, spatial;
${projection}
${phaseShader}
// Smooth a surface silhouette in the lighting pass. Weight phase and
// shading by coverage so that empty texels leave no gray fringe.
vec4 covered(vec4 s) { return vec4(s.xyz*s.w,s.w); }
void main() {
  vec4 v=texture(cloudTex,uv);
  if(palette==3 && spatial) {
    vec4 sum=4.*covered(v)
      +covered(textureOffset(cloudTex,uv,ivec2(1,0)))
      +covered(textureOffset(cloudTex,uv,ivec2(-1,0)))
      +covered(textureOffset(cloudTex,uv,ivec2(0,1)))
      +covered(textureOffset(cloudTex,uv,ivec2(0,-1)));
    v=vec4(sum.xyz/max(sum.w,1.e-6),sum.w*.125);
  }
  vec2 phase=v.xy*2.-1.;
  vec2 z=phase*rotation.x+vec2(-phase.y,phase.x)*rotation.y;
  vec3 gold=light ? vec3(.99,.78,.26) : vec3(1.,.75,.28);
  vec3 slate=light ? vec3(.22,.29,.30) : vec3(.49,.61,.66);
  vec3 indigo=light ? vec3(.24,.18,.84) : vec3(.61,.65,1.);
  // Keep the density color fixed when the potential is toggled.
  vec3 ink=beam ? indigo : gold;
  if(palette==1) ink=mix(vec3(.64,.67,.68),phaseInk(z),smoothstep(.0,.72,length(z)));
  if(palette==2) ink=mix(slate,gold,smoothstep(-.84,.84,z.x));
  vec3 bright=mix(ink,vec3(1.),.66*smoothstep(.43,1.,v.z));
  ink=bright*(.55+.45*smoothstep(.0,.57,v.z));
  if(palette==3) {
    // Opposite real phases have the familiar blue and red orbital colors.
    // Quadrature phases retain distinct hues when physical time advances.
    vec3 realInk=mix(vec3(.12,.38,.88),vec3(.96,.24,.13),smoothstep(-.5,.5,z.x));
    vec3 imagInk=mix(vec3(.04,.68,.60),vec3(.87,.41,.83),smoothstep(-.5,.5,z.y));
    ink=mix(realInk,imagInk,z.y*z.y);
    ink=mix(ink*(.49+.72*v.z),vec3(1.),.92*smoothstep(.57,1.,v.z));
  }
  result=vec4(ink,v.w);
  if(potentialRadius<=0.) return;
  float u=length(positionInPane())/potentialRadius;
  if(u>=1.) return;
  float n=float(textureSize(potentialTex,0).x);
  vec2 depths=texture(potentialTex,vec2((u*(n-1.)+.5)/n,.5)).rg;
  float total=depths.x+depths.y;
  if(total<=0.) return;
  vec3 tint=(positive*depths.x+negative*depths.y)/total;
  // Place the wave between two half columns. Cutaway omits the near one.
  float halfAlpha=1.-exp(-(palette==0 ? .60 : .43)*total);
  float front=cut ? 0. : halfAlpha;
  float waveAlpha=(1.-front)*v.w;
  float potentialAlpha=front+(1.-front)*(1.-v.w)*halfAlpha;
  float alpha=waveAlpha+potentialAlpha;
  result=vec4((ink*waveAlpha+tint*potentialAlpha)/max(alpha,1.e-7),alpha);
}`;
