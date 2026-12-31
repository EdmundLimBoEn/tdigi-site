float heightAt(vec2 t) {
  return dot(texture(field,t).rgb,vec3(3.,18.,50.));
}
vec3 fluid(vec2 q, vec2 uv,vec4 m,vec3 bg){
  float aa=.025*pixel+.018;
  float cover=smoothstep(.108-aa,.108+aa,m.r);
  if(cover==0.) return bg;
  vec2 dx=vec2(6./extent.x,0.);
  vec2 dy=vec2(0.,6./extent.y);
  vec2 grad=vec2(heightAt(uv+dx)-heightAt(uv-dx),heightAt(uv+dy)-heightAt(uv-dy));
  vec3 normal=normalize(vec3(-grad,14.*sqrt(max(.012,m.r-.099))));
  return mix(bg,chrome(normal,q),cover);
}
