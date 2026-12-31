uniform sampler2D letter, stamp, tdigi, die, vertical, horizontal, narrow;
uniform float closing, arrange, recast;
uniform vec3 layoutInfo;
uniform int formatID;

vec3 plate(vec2 v) {
  vec2 uv=(v-mid)/layoutInfo.xy+.5;
  #if ROUTE == 1
    // The original lockup photographs contain the sans credit and rules.
    // Borrow adjacent paper at every lookup, including the moving impressions.
    vec2 gap=abs(uv-vec2(.5,formatID==1 ? .48 : .491));
    vec2 bounds=formatID==1 ? vec2(.031,.032) : vec2(.163,.024);
    if(all(lessThan(gap,bounds))) uv.y+=2.1*bounds.y;
  #endif
  if (formatID==1) return texture(horizontal,uv).rgb;
  if (formatID==2) return texture(narrow,uv).rgb;
  return texture(vertical,uv).rgb;
}

float glyph(vec2 q) {
  if(any(greaterThan(abs(q),vec2(360.,225.)))) return 0.;
  // The glyph boundary diverges inside a pixel quad. Select a stable mip explicitly.
  return textureLod(stamp,q/vec2(720.,450.)+.5,log2(pixel.x*6.)).r;
}

// A tapered strand in poster coordinates. Its sides reflect the very same
// studio ribbons as the drops and the casting surface.
vec4 wire(vec2 v, vec2 a, vec2 b, float radius) {
  vec2 ab=b-a;
  float t=clamp(dot(v-a,ab)/max(.01,dot(ab,ab)),0.,1.);
  vec2 d=v-mix(a,b,t);
  float width=max(.001,radius*(1.+1.8*pow(abs(2.*t-1.),6.)));
  float r=length(d);
  float side=clamp(dot(d,normalize(vec2(-ab.y,ab.x)+.001))/width,-1.,1.);
  vec3 n=normalize(vec3(side,.21*sin(t*9.),sqrt(max(.001,1.-side*side))));
  return vec4(chrome(n,v),1.-smoothstep(width-pixel.x*.7,width+pixel.x*.7,r));
}

#ifdef CHROME_BY
uniform bool showBy;
vec4 pourBy(vec2 q, float scale) {
  if(q.x<100. || q.x>940. || q.y<180. || q.y>1255.) return vec4(0.);
  vec3 ink=textureLod(letter,q/size,log2(pixel.x/scale)).rgb;
  float a=smoothstep(.061,.145,max(ink.r,max(ink.g,ink.b)));
  return vec4(ink,a);
}
#endif

vec4 transfer(vec2 v) {
  if(time<=-86. || time>=104.) return vec4(0.);
  float z=v.y-line;
  #if ROUTE == 1
    #ifdef CHROME_BY
      if(!showBy) return vec4(0.);
      float pull=smoothstep(-62.,10.,time)*(1.-smoothstep(10.,82.,time));
      float s=.31;
      float rim=z+1.8*sin(v.x*.096+time*.14);
      if(rim>26.) return vec4(0.);
      float wet=exp(-abs(rim)*.081);
      float x=v.x-512.+wet*3.*sin(.19*v.x+.32*rim+time*.11);
      vec2 q=vec2(512.+x/s,175.+1040.*pull+min(rim,-2.7*rim)/s);
      vec4 mark=pourBy(q,s);
      vec3 n=normalize(vec3(sin(x*.17),cos(.38*rim+time*.13),.76));
      mark.rgb=mix(mark.rgb,chrome(n,v),wet*.68)+.58*ribbon(rim,1.7,.46);
      if(rim>0.) mark.a*=.48*wet*(1.-smoothstep(15.,26.,rim));
      return mark;
    #else
      return vec4(0.);
    #endif
  #elif ROUTE == 2
    // The raised type displaces the mirror at the surface of the bath.
    float press=smoothstep(-86.,7.,time)*(1.-smoothstep(11.,80.,time));
    vec2 q=(v-vec2(512.,line+53.-110.*press))/vec2(.39,.17+.18*press);
    float d=glyph(q);
    vec2 slope=vec2(glyph(q+vec2(4,0))-glyph(q-vec2(4,0)),glyph(q+vec2(0,4))-glyph(q-vec2(0,4)));
    vec3 n=normalize(vec3(-slope*2.2,.6));
    float top=22.-z;
    return vec4(vec3(.59)+.56*chrome(n,v),d*smoothstep(0.,18.,top)*smoothstep(0.,.25,press));
  #else
    float pull=smoothstep(-61.,9.,time)*(1.-smoothstep(10.,95.,time));
    float height=398.*pull-78.;
    vec2 q=v-vec2(512.,line-height);
    if(z>0. || z< -430.) return vec4(0.);
    float r=(3.5+4.*(1.-pull))*smoothstep(.0,.17,pull);
    vec4 b=wire(v,vec2(460.,line-height+35.),vec2(460.-14.*pull,line+15.),r);
    vec4 y=wire(v,vec2(561.,line-height+68.),vec2(561.+21.*pull,line+15.),r);
    vec4 strand=b.a>y.a?b:y;
    float ink=glyph(q/.34);
    vec3 c=.36+chrome(normalize(vec3(.5*sin(q.x*.023),.24*sin(q.y*.11),1.)),q);
    return vec4(mix(strand.rgb,c,ink),max(ink,strand.a));
  #endif
}

// Feed the reduced casting from the metal freed by the change in scale.
vec3 seal(vec2 v, vec3 bg) {
  bool wide=formatID==1;
  float s=layoutInfo.z;
  vec2 anchor=vec2(512.,wide ? 752. : 768.);
  vec2 arm=wide?vec2(s*573.,0.):vec2(0.,711.*s);
  vec2 target=anchor+arm;
  vec2 source=anchor-arm;
  vec2 centre=mix(vec2(512.,680.),target,arrange);
  float zoom=mix(1.,s,arrange);
  vec2 q=(v-centre)/zoom+vec2(512.,680.);
  vec2 destination=target+(q-vec2(512.,680.))*s;
  vec3 c=bg;
  // Carry the solo plate with the letter. The margins fold behind the edge
  // as the new impression takes over at the matching material coordinates.
  if(all(lessThan(abs(q-mid),frame*.5))) {
    vec2 border=frame*.5-abs(q-mid);
    vec3 k=poster(q,border,bg);
    float edge=min(border.x,border.y);
    float margin=min(edge, min(q.y-85.,1340.-q.y));
    float body=smoothstep(-7.,-1.,distanceAt(q));
    float optics=smoothstep(.06,.21,max(k.r,max(k.g,k.b)))*smoothstep(130.,150.,q.y)*(1.-smoothstep(1265.,1290.,q.y));
    float keep=max(max(optics,body*(1.-smoothstep(1260.,1280.,q.y))),smoothstep(-4.,1.,margin+205.-940.*smoothstep(0.,.4,closing)));
    if(closing<.12) keep=max(keep,smoothstep(-1.,1.,edge-125.*smoothstep(0.,.12,closing)));
    float set=smoothstep(.0,.075,arrange-.61-.29*q.y/1536.);
    c=mix(bg,mix(k,plate(destination),set),keep);
  }
  float t=recast;
  float seed=smoothstep(.06,.39,closing)*(1.-smoothstep(.61,1.,t));
  float base=wide ? 1300. : 1263.;
  // The second lip peels off the crown (portrait) or the long left
  // pendant (landscape). Keep it outside the moving KØEDL silhouette.
  float endLine=source.y+(base-680.)*s;
  float attach=wide ? centre.y+zoom*580. : centre.y-zoom*558.;
  float surfaceY=mix(attach,endLine,smoothstep(.40,.66,closing));
  vec2 d=(v-vec2(source.x,surfaceY))/s+vec2(512.,base);
  float root=wide?centre.x-zoom*347.:centre.x+zoom*374.;
  float open=smoothstep(.065,.45,closing);
  float left=mix(root,source.x-482.*s,open);
  float right=mix(root,source.x+482.*s,smoothstep(.25,.55,closing));
  if (wide) right=mix(root,source.x+482.*s,smoothstep(.52,.81,closing));
  if(seed>0. && right>left) {
    float spread=(right-left)*.5;
    float pivot=.5*(left+right);
    float along=(v.x-pivot)/max(.01,spread*(1.-smoothstep(.72,1.,t)));
    float lip=(v.y-surfaceY)/s+1.5*sin(v.x*.031+t*8.);
    if(abs(lip)<70. && abs(along)<1.) {
      float h=lip/(.01+sqrt(1.-sq(along))*seed);
      vec3 n=normalize(vec3(.26*sin(v.x*.054),sin(.31*h+v.x*.012+11.*t),.58));
      vec3 silver=chrome(n,v)*.62+.74*ribbon(h-1.,2.3,.54);
      c=mix(c,silver,smoothstep(-3.,0.,h)*(1.-smoothstep(10.,55.,h)));
    }
  }
  #if ROUTE == 3
  // Keep the three pendant feeds attached to the die until the ribs meet.
  if(t>0. && t<.79 && d.y>870. && d.y<base) {
    for(int i=0;i<3;i++) {
      vec2 tip=i==0?vec2(215.,1224.):i==1?vec2(496.,1210.):vec2(852.,1140.);
      float pull=smoothstep(.0,.14,t)*(1.-smoothstep(.35,.79,t));
      vec4 feed=wire(d,vec2(tip.x,base),mix(vec2(tip.x,base),tip,pull),6.*pull);
      c=mix(c,feed.rgb,feed.a);
    }
  }
  #endif
  if (t>0. && d.x>0. && d.x<991. && d.y>50. && d.y<base+100.) {
    vec2 pos=source+(d-vec2(512.,680.))*s;
    float y=d.y;
    float z=y-base;
    #if ROUTE == 1
      vec2 uv=(d+vec2(208.,0.))/extent;
      vec4 m=texture(field,uv);
      float solid=smoothstep(.012,.14,m.a)*(1.-smoothstep(.1,.96,1.-m.a/max(.001,m.g)));
      if(t>0. && z<0.) {
        c=fluid(d,uv,m,c);
        float hot=smoothstep(.065,.23,length(texture(tdigi,d/size).rgb));
        float restored=max(solid,hot*smoothstep(.90,1.,t)*smoothstep(145.,156.,d.y));
        c=mix(c,plate(pos),restored);
      }
    #elif ROUTE == 2
      vec2 sampleAt=vec2(d.x,y-(base-100.)*(1.-t));
      if(sampleAt.y>95. && z<0.) {
        vec2 lookup=source+(sampleAt-vec2(512.,680.))*s;
        vec3 metal=plate(lookup);
        float dist=(texture(die,sampleAt/size).r*255.-128.)/3.;
        float heat=exp(z*.06)*smoothstep(-2.,3.,dist);
        c=metal+heat*ribbon(z+2.,3.,.62);
      }
    #else
      float front=base-(base-63.)*t+(.5*sin(d.x*.018)+.5*cos(d.x*.029))*53.*sin(t*3.14159);
      float delta=y-front;
      float cut=(texture(die,d/size).r*255.-128.)/3.;
      if(delta>=0. && z<=0. && cut>-7.) {
        c=plate(pos)+ribbon(delta-2.,3.,.45)*smoothstep(-1.,3.,cut);
      } else if(delta<0. && delta> -55.) {
        float flow=texture(die,vec2(d.x,front)/size).r*255.-128.;
        float r=flow+delta*.46;
        vec3 hot=chrome(normalize(vec3(cos(d.x*.16),sin(delta*.09),.55)),d);
        c=mix(c,hot,smoothstep(-1.,3.,r));
      }
    #endif
  }
  #if ROUTE != 1
  float split=wide ? abs(v.x-512.) : abs(v.y-(anchor.y-14.));
  float reach=wide ? 94. : 45.;
  if(split<reach && abs(v.x-512.)<max(175.,reach) && abs(v.y-anchor.y)<68.) {
    float press=smoothstep(.72,.997,closing);
    float set=press*(wide?104.:183.)-abs(v.x-512.);
    c=mix(c,plate(v),smoothstep(0.,5.,set));
  }
  #endif
  return c;
}

void main() {
  vec2 v=point(), edge=frame*.5-abs(v-mid);
  vec3 bg=stock(v,edge);
  if(closing>0.) {
    vec3 c=seal(v,bg);
    // Resolve the cut edges and film grain to the final photographed plate.
    vec2 uv=(v-mid)/layoutInfo.xy+.5;
    if(all(greaterThanEqual(uv,vec2(0.))) && all(lessThanEqual(uv,vec2(1.)))) {
      float pressure=smoothstep(.94,1.,closing);
      float roll=pressure*1.06-(formatID==1 ? 1.-uv.x : 1.-uv.y);
      vec2 texel=v;
      #if ROUTE == 2
        // Register the finishing pass to the moving upper word, even
        // while the final cross-section is still travelling.
        if(formatID==1 ? uv.x<.47 : uv.y<.46)
          texel.y-=layoutInfo.z*(formatID==1 ? 1200. : 1163.)*(1.-recast);
      #endif
      c=mix(c,plate(texel),smoothstep(0.,.06,roll));
    }
    #ifdef CHROME_BY
      // The last withdrawing strand leaves a miniature of the first cast.
      float s=layoutInfo.z*(formatID==1 ? .148 : .193);
      vec2 q=(v-mid)/s+vec2(512.,formatID==1?830.:760.);
      vec4 by=pourBy(q,s);
      float front=mix(1260.,155.,smoothstep(.75,.99,closing));
      if(showBy) c=mix(c,by.rgb,by.a*smoothstep(front,front+25.,q.y));
    #endif
    frag=vec4(c,1.);
    return;
  }
  float z=v.y-line;
  vec4 mark=transfer(v);
  if(time<0. && rise==0. && (z< -15. || fill<=0.)) {
    frag=mark;
    return;
  }
  vec3 c=bg;
  if(time<0.) {
    vec2 uv=(v+vec2(208.,0.))/extent;
    vec4 m=texture(field,uv);
    if(z<4.) c=fluid(v,uv,m,bg);
  }
  if(rise>0.) c=printMetal(v,edge,c);
  if(fill>0. && rise<1.) c=castingBath(v,z,100.+lift*rise,c,1.);
  c=mix(c,mark.rgb,mark.a);
  frag=vec4(c,1.);
}
