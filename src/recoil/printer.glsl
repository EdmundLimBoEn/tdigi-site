uniform sampler2D master, shape, film;
uniform float rise, solo, runoff;
#ifdef ROUTE
uniform float fill,row;
uniform sampler2D impacts;
#endif
const float line = 1288.;
const float lift = 1188.;

vec3 stock(vec2 v, vec2 edge) {
  vec2 paper = v;
  vec2 orig = v - sign(v-mid)*(frame-size)*.5;
  if(frame.x>1024.1) paper.x=edge.x<90.?orig.x:90.+abs(mod(v.x-90.,1688.)-844.);
  if(frame.y>1536.1) paper.y=768.+(v.y-768.)*1536./frame.y;
  vec3 bg=texture(film,paper/size).rgb;
  if(runoff>0. && edge.y<14. && v.y>768.) {
    float z=12.-edge.y+.38*sin(.021*v.x)+.14*sin(.077*v.x);
    float stripe=.6+.35*sin(v.x*.012+z*.25)+.12*sin(v.x*.047-z*.34);
    vec3 shine=vec3(.05)+.62*stripe*(ribbon(z-.9,1.,.17)+.31*ribbon(z-4.6,1.6,.36));
    bg=mix(bg,shine,smoothstep(-pixel.x,pixel.x,z)*runoff);
  }
  return bg;
}

vec3 poster(vec2 v,vec2 edge,vec3 bg) {
  vec3 source=texture(master,v/size).rgb;
  if(all(lessThan(frame,size+.1))) return source;
  vec2 orig=v-sign(v-mid)*(frame-size)*.5;
  if((edge.x<176. && edge.y<108.) || (abs(v.x-512.)<144. && edge.y<100. && v.y>768.)){
    vec2 mark=abs(v.x-512.)<144.?vec2(v.x,orig.y):orig;
    bg=texture(master,mark/size).rgb;
  }
  float mask=smoothstep(28.,95.,min(v.x,1024.-v.x))*smoothstep(50.,146.,v.y)*(1.-smoothstep(1330.,1410.,v.y));
  // Extended layouts already carry the top stamps at the viewport corners.
  if(v.y<135. && (v.x<210. || v.x>934.)) mask=0.;
  return mix(bg,source,mask);
}

float distanceAt(vec2 q) {
  return (texture(shape,q/size).r*255.-128.)/3.;
}

vec3 castingBath(vec2 v, float z, float cut, vec3 base, float activeAmount) {
  float x=v.x;
  float e=(x-512.)/565.;
  float span=1.-e*e;
  if(span<-.02 || z < -18. || z>160.) return base;
  float contact=smoothstep(-19.,3.,distanceAt(vec2(x,cut)));
  #ifdef ROUTE
  float waveHit=(texture(impacts,vec2(x/1024.,row)).r*255.-128.)/13.;
  float strength=pow(fill,.48);
  float spread=smoothstep(0.,.075,fill);
  float cycle=cut+min(24.,time)*1.75;
  float lip=z+contact*9.-14.*e*e*strength+waveHit;
  lip/=max(.008,strength);
  #else
  float lip=z+contact*9.-14.*e*e;
  float cycle=cut;
  #endif
  float wave=sin(x*.023+cycle*.009)+.45*sin(.061*x-cycle*.035)+.22*sin(x*.13+cycle*.04);
  lip+=wave*1.5;
  float depth=log(1.+max(0.,lip)*.057);
  float y=depth*11.+wave*.58;
  float h=sin(y+.014*x+cycle*.02)+.65*sin(y*2.2-.031*x+wave)+.12*sin(4.7*y+wave);
  float nx=.11*wave+.045*sin(x*.109+y*2.)+.3*e;
  float ny=h*1.12+1.9*exp(-abs(lip)*.13);
  vec3 n=normalize(vec3(nx,ny,.79));
  vec2 mirror=vec2(x+wave*(depth*7.)+h*depth*8.,cut-2.*lip-36.*depth*h);
  vec3 reflection=texture(master,mirror/size).rgb;
  vec3 liquid=chrome(n,v)*(.32+.31*exp(-abs(lip)*.09))+reflection*.72;
  liquid+=ribbon(lip-1.2,1.6,.42)*(.42+.3*sin(x*.026+wave));
  liquid+=ribbon(lip-6.-wave,1.6,.36)*.33;
  float cover=smoothstep(-pixel.x,pixel.x,lip)*smoothstep(0.,.045,span);
  cover*=1.-smoothstep(22.,151.,lip/max(.02,sqrt(max(0.,span))));
  #ifdef ROUTE
  cover*=smoothstep(0.,.006,fill)*smoothstep(0.,.15,span-.31*(1.-spread));
  #endif
  return mix(base,liquid,activeAmount*cover);
}

// Sample the current die opening below the cut. Contract the streams and
// curve their centre lines as the distance to the solid increases.
vec3 filaments(vec2 v,float z,float cut,vec3 base,float activeAmount) {
  if(z< -2. || v.x<0. || v.x>1024.) return base;
  float t=max(0.,z);
  float u=1.-exp(-t*.014);
  float w=sin(v.x*.024+cut*.012)+.36*cos(v.x*.054-cut*.024);
  float bend=u*(12.*w+7.*sin(t*.019+cut*.025+v.x*.033));
  vec2 st=vec2(v.x+bend,cut+u*(11.*w+4.*sin(t*.057+cut*.018)));
  float shoulder=max(0.,max(distanceAt(st+vec2(18.,0.)),distanceAt(st-vec2(18.,0.))));
  float throat=(2.7+.54*shoulder+1.65*sin(t*.046+cut*.06+w))*u;
  float d=distanceAt(st)-throat;
  float aa=max(.65,pixel.x*.75);
  if(d < -aa) return base;
  float dx=distanceAt(st+vec2(2.,0.))-distanceAt(st-vec2(2.,0.));
  float side=clamp(-dx*.29,-1.,1.)*exp(-max(d,0.)*.056);
  vec3 n=normalize(vec3(side,.23*w+.21*sin(t*.031+cut*.1),.17+sqrt(max(d,0.))*.11));
  vec3 liquid=chrome(n,vec2(st.x,t+cut));
  liquid+=ribbon(d-1.,1.25,.29)*.46;
  float cover=smoothstep(-aa,aa,d)*smoothstep(-2.,0.,z);
  return mix(base,liquid,cover*activeAmount*(1.-smoothstep(160.,505.,t)));
}

vec3 printMetal(vec2 v,vec2 edge,vec3 bg) {
  float travel=rise*lift;
  #if MODE == 2
    float stepNo=travel/12.;
    travel=12.*(floor(stepNo)+smoothstep(.49,1.,fract(stepNo)));
  #endif
  float cut=line-lift+travel;
  float z=v.y-line;
  vec2 q=vec2(v.x,cut+z);
  float aa=max(.65,pixel.x*.75);
  float wet=smoothstep(0.,.048,rise)*(1.-smoothstep(.946,1.,rise));
  vec3 c=bg;
  if(q.x>0. && q.x<1024. && q.y>80. && z<aa) {
    float d=distanceAt(q);
    vec3 ink=texture(master,q/size).rgb;
    float light=smoothstep(.065,.23,max(ink.r,max(ink.g,ink.b)))*smoothstep(125.,155.,q.y);
    float body=smoothstep(-aa,aa,d);
    float cover=max(body,light*smoothstep(20.,52.,min(q.x,1024.-q.x)));
    float heat=exp(-abs(z)*.052)*wet;
    vec2 normal=texture(shape,q/size).ba*2.-1.;
    vec3 mirror=chrome(normalize(vec3(normal.x,normal.y+.72*heat,.45)),q);
    vec3 metal=mix(ink,mirror,heat*.82*body);
    #if MODE == 2
      float groove=abs(mod(q.y-100.+6.,12.)-6.);
      float fresh=(1.-smoothstep(40.,366.,-z))*wet*body;
      metal*=1.-fresh*.75*(1.-smoothstep(.55,2.4,groove));
      metal+=fresh*ribbon(groove-2.7,1.32,.3)*.38;
    #endif
    metal+=vec3(.96,.99,1.)*body*wet*exp(-abs(z)*.37);
    c=mix(bg,metal,cover*(1.-smoothstep(-aa,aa,z)));
  }
  #if MODE == 1 && !defined(ROUTE)
    c=castingBath(v,z,cut,c,wet);
  #elif MODE == 2
    float slot=1.-smoothstep(465.,510.,abs(v.x-512.));
    float contact=smoothstep(-6.,3.,distanceAt(vec2(v.x,cut)));
    vec3 lip=ribbon(z,2.,.23)*(.19+.81*contact)+ribbon(z-7.,3.3,.4)*.18;
    c+=slot*wet*lip;
    if(z>0. && z<38.) {
      vec3 n=normalize(vec3(.33*sin(v.x*.047+rise*51.),sin(z*.22),.76));
      c+=chrome(n,v)*wet*contact*exp(-z*.078);
    }
  #elif MODE == 3
    c=filaments(v,z,cut,c,wet);
  #endif
  // Settle the grain and corner stamps in the moving poster coordinates.
  // Blending a stationary copy here would double the tips on the last lift.
  if(rise>.95) c=mix(c,poster(vec2(v.x,q.y),edge,bg),smoothstep(.95,1.,rise));
  return c;
}

#ifndef ROUTE
void main() {
  vec2 v=point();
  vec2 edge=frame*.5-abs(v-mid);
  vec3 bg=stock(v,edge);
  vec3 color=bg;
  if(rise>0. && rise<1.) color=printMetal(v,edge,bg);
  if(rise>=1.) color=mix(bg,poster(v,edge,bg),solo);
  frag=vec4(color,1.);
}
#endif
