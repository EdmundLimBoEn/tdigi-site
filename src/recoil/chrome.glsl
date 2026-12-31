vec3 ribbon(float x,float width,float rim){
  vec3 u=(x+vec3(-rim,0.,rim))/width;
  return exp(-u*u*1.7)*vec3(1.12,1.,1.24)+.24*exp(-u*u*.33);
}
vec3 chrome(vec3 n,vec2 q){
  vec3 r=reflect(vec3(0.,0.,-1.),n);
  float sweep=sin(.009*q.y+.011*q.x);
  float a=r.x*.80+.56*r.y+.18*r.z+.11*sweep;
  float b=.95*r.y-.24*r.x+.32*r.z;
  vec3 c=vec3(.044,.037,.055);
  c+=ribbon(a-.47,.28,.081)*(.62+.27*sin(q.x*.013+q.y*.024));
  c+=ribbon(a+.81,.14,.058)*.49;
  c+=ribbon(b-.76+.22*r.x,.139,.042)*.67;
  c+=ribbon(b+.93,.17,.057)*.41;
  c+=ribbon(n.z-.26,.058,.024)*(.27+.24*cos(r.x*4.+r.y));
  c+=ribbon(a+.43,.056,.018)*.20;
  c+=vec3(.48,.45,.4)*exp(-sq((a-.48)*6.)-sq((b-.07)*4.));
  return c;
}
