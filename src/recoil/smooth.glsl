uniform sampler2D field;
uniform bool vertical;
out vec4 frag;
void main(){
  vec2 px=1./vec2(textureSize(field,0));
  vec2 uv=gl_FragCoord.xy*px;
  vec2 dir=vertical?vec2(0.,px.y):vec2(px.x,0.);
  vec4 total=texture(field,uv), weight=vec4(1.);
  // Three scales of the particle column and one of the unmelted fraction.
  for(int i=1;i<=11;i++){
    float f=i<4?float(i):float(i*2)-3.5;
    vec4 k=(i<4?1.:2.)*exp(-f*f*vec4(.48,.041,.006,.035));
    total+=k*(texture(field,uv+f*dir)+texture(field,uv-f*dir));
    weight+=2.*k;
  }
  frag=total/weight;
}
