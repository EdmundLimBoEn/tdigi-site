uniform sampler2D field,poster,paper;
uniform vec2 frame,finish;
uniform float pixel,progress,escaped;
out vec4 frag;
const vec2 size=vec2(1024.,1536.);
const vec2 extent=vec2(1440.,2400.);
float sq(float x){return x*x;}
// CHROME
// FLUID
#ifdef LIVE_SOLID
uniform sampler2D regions, occupancy;
#endif
#ifdef LIVE_FLUID
void main(){
  vec2 uv=vec2(gl_FragCoord.x,frame.y-gl_FragCoord.y)/frame;
  vec2 q=uv*extent-vec2(208.,0.);
  vec4 m=texture(field,uv);
  float aa=.025*pixel+.018;
  frag=vec4(fluid(q,uv,m,vec3(0.)),smoothstep(.108-aa,.108+aa,m.r));
}
#else
void main(){
  vec2 screen=gl_FragCoord.xy*pixel;
  vec2 q=vec2(screen.x,frame.y-screen.y)-(frame-size)*.5;
  vec2 edge=frame*.5-abs(q-size*.5);
  vec2 orig=q-sign(q-size*.5)*(frame-size)*.5;
  vec2 film=q;
  if(frame.x>1024.1) film.x=edge.x<90.?orig.x:90.+abs(mod(q.x-90.,1688.)-844.);
  if(frame.y>1536.1) film.y=768.+(q.y-768.)*1536./frame.y;
  vec3 bg=texture(paper,film/size).rgb;
  vec3 source=texture(poster,q/size).rgb;
  bool extended=any(greaterThan(frame,size+.1));
  if(extended){
    bool stamp=(edge.x<176. && edge.y<108.) || (abs(q.x-512.)<144. && edge.y<100. && q.y>768.);
    vec2 mark=abs(q.x-512.)<144.?vec2(q.x,orig.y):orig;
    if(stamp) bg=mix(bg,texture(poster,mark/size).rgb,1.-smoothstep(.0,.14,progress));
    float mask=smoothstep(28.,95.,min(q.x,1024.-q.x))*smoothstep(50.,146.,q.y)*(1.-smoothstep(1330.,1410.,q.y));
    #ifdef LIVE_SOLID
    if ((q.y<147. && (q.x<226. || q.x>935.)) || q.y>1345.) mask=0.;
    #endif
    source=mix(bg,source,mask);
  }
  if(progress<=0.){frag=vec4(source,1.);return;}
  #ifdef LIVE_SOLID
  float rank=round(texture(regions,q/size).r*255.);
  float solid=texelFetch(occupancy,ivec2(int(rank),0),0).r;
  if(q.y<106. || (q.y<150. && q.x<245.) || q.y>1332. || q.x<31. || q.x>985.) solid=1.-smoothstep(0.,.13,progress);
  frag=vec4(mix(bg,source,solid),1.);
  #else
  vec2 uv=(q+vec2(208.,0.))/extent;
  vec4 m=texture(field,uv);
  if(uv.y<0. || uv.y>=1. || uv.x<.001 || uv.x>.999) m=vec4(0.);
  float solid=smoothstep(.012,.14,m.a)*(1.-smoothstep(.1,.96,1.-m.a/max(.001,m.g)));
  #ifdef CONTINUE_FLOW
  // Released tips can drain completely at the very first scroll position.
  float keep=solid;
  #else
  float keep=max(1.-smoothstep(0.,.105,progress),solid);
  #endif
  vec3 c=mix(fluid(q,uv,m,bg),source,keep);
  float depth=finish.x*sqrt(escaped);
  if(edge.y<depth+2. && q.y>768.){
    float z=depth-edge.y+.38*sin(.021*q.x)+.14*sin(.077*q.x);
    float stripe=.6+.35*sin(q.x*.012+z*.25)+.12*sin(q.x*.047-z*.34);
    vec3 shine=vec3(.05)+finish.y*stripe*(ribbon(z-.9,1.,.17)+.31*ribbon(z-4.6,1.6,.36));
    c=mix(c,shine,smoothstep(-pixel,pixel,z)*smoothstep(0.,2.,depth));
  }
  frag=vec4(c,1.);
  #endif
}
#endif
