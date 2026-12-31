precision highp float;
uniform vec2 frame, pixel, pointer;
uniform float time, p, recoil, water;
uniform sampler2D field;
const vec2 size = vec2(1024.,1536.);
const vec2 mid = size*.5;
out vec4 frag;

vec2 point() {
  return vec2(gl_FragCoord.x*pixel.x, frame.y-gl_FragCoord.y*pixel.y) - frame*.5 + mid;
}
float sat(float a) { return clamp(a,0.,1.); }
float sq(float a) { return a*a; }
vec4 state(float x) {
  float u = clamp(x/1024.,0.,1.)*160.;
  int i = int(u);
  return mix(texelFetch(field,ivec2(i,0),0), texelFetch(field,ivec2(min(i+1,160),0),0), fract(u));
}
float noise(vec2 a) {
  vec3 t = fract(vec3(a.xyx)*.1031);
  t += dot(t,t.yzx+33.33);
  return fract((t.x+t.y)*t.z);
}
float flare(vec2 d) {
  vec2 q = abs(d);
  float rays = exp(-.029*(q.x+q.y)-.49*q.x*q.y);
  float halo = exp(-length(d)*.112);
  return rays+halo*.62;
}
// Angular softbox with a cobalt lower rim and an amber upper rim.
vec3 strip(float d, float width, float split) {
  vec3 v = (d + vec3(-split,0.,split))/width;
  vec3 c = exp(-v*v*1.8);
  return c*vec3(1.28,1.12,1.37) + exp(-v*v*.38)*vec3(.28,.16,.22);
}
vec3 studio(vec3 n, float phase) {
  vec3 r = reflect(vec3(0.,0.,-1.),n);
  float h = r.y+.45*r.x+.36*sin(3.*r.x+phase)+.13*r.z;
  vec3 c = vec3(.045,.039,.048)+strip(h-.38,.42,.14) +
    strip(r.x+.22*r.y+.63+.23*r.z,.144,.063)*.92 +
    strip(r.x-.31*r.y-.93,.058,.028) +
    strip(h+.89,.075,.025)*.57;
  c += strip(n.z-.21,.09,.052);
  return c;
}
