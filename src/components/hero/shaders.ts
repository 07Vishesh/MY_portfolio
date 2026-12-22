// The simulation uses the same clip-space quad for the fluid and particle passes.
export const quad = `
varying vec2 vUv;
void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}
`;

export const fluid = `
varying vec2 vUv;
uniform sampler2D field,velocity,aux;
uniform vec2 start,end,force;
uniform float radius,aspect,step60;
uniform int operation;
const float dx=1./256.;
vec2 X=vec2(dx,0.),Y=vec2(0.,dx);
float sampleAt(vec2 uv){return texture2D(field,uv).x;}
float mask(){
 vec2 q=(vUv-start)*vec2(aspect,1.),v=(end-start)*vec2(aspect,1.);
 vec2 d=q-v*clamp(dot(q,v)/max(dot(v,v),.0000001),0.,1.);
 return exp(-dot(d,d)/max(.000001,radius*radius));
}
void main(){
 vec2 u=vUv;
 vec2 v=texture2D(velocity,u).xy;
 vec2 result=vec2(0.);
 if(operation==0){
   result=v+force*mask();
 }else if(operation==1){
   result.x=min(1.,sampleAt(u)+mask());
 }else if(operation==2 || operation==4){
   vec2 h=texture2D(velocity,u+X).xy-texture2D(velocity,u-X).xy;
   vec2 k=texture2D(velocity,u+Y).xy-texture2D(velocity,u-Y).xy;
   result.x=.5*(operation==2?h.y-k.x:h.x+k.y);
 }else if(operation==3){
   vec2 grad=.5*vec2(abs(sampleAt(u+Y))-abs(sampleAt(u-Y)),abs(sampleAt(u-X))-abs(sampleAt(u+X)));
   result=clamp(v+grad/(length(grad)+.0001)*sampleAt(u)*30.*step60/60.,-340.,340.);
 }else if(operation==5){
   result.x=sampleAt(u)*.95;
 }else if(operation==6){
   result.x=.25*(sampleAt(u-X)+sampleAt(u+X)+sampleAt(u-Y)+sampleAt(u+Y)-texture2D(aux,u).x);
 }else if(operation==7){
   result=v-.5*vec2(sampleAt(u+X)-sampleAt(u-X),sampleAt(u+Y)-sampleAt(u-Y));
 }else{
   result=texture2D(field,u-v*dx*step60/60.).xy*pow(operation==8?.98:.97,step60);
 }
 gl_FragColor=vec4(result,0.,1.);
}
`;

export const integrate = `
varying vec2 vUv;
uniform sampler2D field,origin,velocity,density;
uniform float time,step60,formation,returnRate;
uniform mat4 clip;
uniform mat3 toLocal;

float shape(vec3 p){
 if(length(p)>.8)return length(p)-.7;
 p.yz=mat2(.9759,-.2182,.2182,.9759)*p.yz;
 p.xz=mat2(.9737,-.2279,.2279,.9737)*p.xz;
 p.z=sqrt(p.z*p.z+.0215)-sqrt(.012);
 // (½,½,½,½) is a cyclic rotation. The torus winds around its local x axis.
 vec3 q=p.zxy;
 float a=atan(q.z,q.y);
 float r=length(q.yz)-.235-.032*sin(2.*a+.45)-.014*cos(3.*a);
 float z=q.x-.054-.022*cos(3.*a+.5);
 float twist=1.5*a+.6;
 vec2 bend=mat2(cos(twist),sin(twist),-sin(twist),cos(twist))*vec2(r,z);
 return length(bend*vec2(.9,1.16))-.09-.019*sin(3.*a-1.);
}
vec3 normalAt(vec3 p){
 const vec2 e=vec2(.001,0.);
 return normalize(vec3(shape(p+e.xyy)-shape(p-e.xyy),shape(p+e.yxy)-shape(p-e.yxy),shape(p+e.yyx)-shape(p-e.yyx))+1.e-8);
}
vec3 curl(vec3 p){
 vec3 a=cos(p*23.+p.yzx*12.+time*.36);
 vec3 b=cos(p*31.-p.zxy*19.-time*.51);
 return normalize(12.*a.yzx+19.*b.zxy+.0001);
}
void main(){
 vec3 seed=texture2D(origin,vUv).xyz;
 vec3 p=texture2D(field,vUv).xyz;
 if(length(p)>.7)p*=.5;
 vec3 n=normalAt(p);
 float d=shape(p);
 vec3 along=cross(normalize(p+.00001),n);
 p+=step60*(.0002*curl(p*.1)+.0005*along+(seed-p)*returnRate);
 p-=n*d*(1.-pow(1.-mix(.012,.5,formation),step60));
 vec4 screen=clip*vec4(p,1.);
 vec2 uv=screen.xy/screen.w*.5+.5;
 vec2 v=texture2D(velocity,uv).xy;
 float dye=texture2D(density,uv).r;
 p+=toLocal*vec3(v,0.)*.000073*step60*dye;
 gl_FragColor=vec4(p,1.);
}
`;

export const pointsVertex = `
uniform sampler2D positions,photo;
uniform float time,dpr,brightness,blend;
uniform vec2 filmCenter,filmScale;
attribute vec4 random;
varying float sizeFactor;
varying vec3 light;
varying vec2 turn;
void main(){
 vec3 p=texture2D(positions,position.xy).xyz;
 p*=mix(1.,1.5,pow(random.y,150.));
 vec4 view=modelViewMatrix*vec4(p,1.);
 float dist=length(view.xyz);
 sizeFactor=smoothstep(3.,15.,dist)*mix(.5,1.,random.z);
 gl_PointSize=clamp(.08*dpr*sizeFactor*1000./dist,1.,6.*dpr);
 gl_Position=projectionMatrix*view;
 // Start each point at the pixel it samples from the current glass frame.
 // Stagger by a stable seed. Changing highlights affect color only,
 // so a point retraces the same arc when scrolling backwards.
 vec2 pixel=(random.xy-.5)*vec2(.96,.86);
 vec3 rgb=texture2D(photo,vec2(.5)+pixel*vec2(.5625,1.)).rgb;
 float intensity=smoothstep(.15,.74,dot(rgb,vec3(.24,.65,.11)));
 float delay=.22*random.w;
 float t=smoothstep(delay,.94,blend);
 vec2 source=filmCenter+pixel*filmScale;
 vec2 dest=gl_Position.xy/gl_Position.w;
 vec2 drift=vec2(-pixel.y,pixel.x)*(.27+.25*random.w)*sin(3.14159*t);
 gl_Position.xy=gl_Position.w*mix(source+drift,dest,t);
 vec3 base=mix(vec3(.2*random.x),vec3(.6,.45,1.),pow(random.z,100.));
 float sparkle=.5+(.4+sin(time*4.+random.y*20.))*pow(random.z,10.)*2.5;
 vec3 glass=rgb*intensity*(.25+.75*random.z);
 float scatter=smoothstep(.06,.6,blend)*.012*random.x;
 vec3 ring=base*max(.025,sparkle);
 light=min(vec3(1.),mix(glass+vec3(scatter),ring,t)*brightness)*smoothstep(0.,.39,blend);

 float theta=sin(time+random.z*20.)*.5+1.;
 turn=vec2(cos(theta),sin(theta));
}
`;

export const pointsFragment = `
varying vec3 light;
varying vec2 turn;
varying float sizeFactor;
void main(){
 vec2 xy=gl_PointCoord*2.-1.;
 float d=dot(xy,xy);
 if(d>1.||sizeFactor<.1)discard;
 // Analytic sphere matcap with a soft directional highlight.
 vec3 N=vec3(mat2(turn.x,turn.y,-turn.y,turn.x)*xy,sqrt(1.-d));
 float matcap=.22+.72*max(0.,dot(N,normalize(vec3(-.45,.6,1.))));
 vec3 soft=light+(2.*matcap-1.)*light*(1.-light);
 vec3 overlay=2.*light*matcap;
 gl_FragColor=vec4(mix(soft,overlay,.2)*pow(1.-d,1.35),1.);
}
`;
