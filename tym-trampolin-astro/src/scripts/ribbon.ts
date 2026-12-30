// A silent visual study made for this page. Mesh and light are procedural.
// Time is a parameter, so two clocks can be compared on the same GPU.
export const vertex = `#version 300 es
precision highp float;
uniform float time;
out vec2 uv;
out vec3 local;
const float tau = 6.28318530718;
const int steps = 264;
const int sides = 48;
const vec2 corners[6] = vec2[6](vec2(0,0),vec2(1,0),vec2(1,1), vec2(0,0),vec2(1,1),vec2(0,1));
mat2 spin(float a) { return mat2(cos(a),sin(a),-sin(a),cos(a)); }
void main() {
  int cell = gl_VertexID / 6;
  uv = (vec2(cell / sides,cell % sides)+corners[gl_VertexID % 6])/vec2(steps,sides);
  float a=uv.x*tau;
  float b=uv.y*tau;
  float phase=time*tau;
  vec2 q = vec2(cos(b),sin(b));
  q = spin(1.5*a + phase + .2) * (vec2(.45,.28)*q / pow(dot(q*q,q*q),.25));
  float radius = 1.0+q.x;
  vec3 p = vec3(radius*cos(a),q.y+.42*sin(3.*a+2.*phase),radius*sin(a));
  p.xz = spin(-phase-.37)*p.xz;
  p.yz = spin(-.53-.2*sin(2.*phase))*p.yz;
  p.xy = spin(.33)*p.xy;
  local = p;
  float w = 1.-p.z*.14;
  gl_Position = vec4(p.xy * vec2(.475,.7125),-p.z*.35,w);
}`;

export const fragment = `#version 300 es
precision highp float;
in vec2 uv;
in vec3 local;
out vec4 outColor;
void main(){
  vec3 n=normalize(cross(dFdx(local),dFdy(local)));
  float band = abs(fract(uv.x*2.+.09)-.5);
  float ribs = uv.x * 132.;
  float fw = max(fwidth(ribs),.0001);
  float offset = abs(fract(ribs+.5)-.5);
  float edge = 1.-smoothstep(.085-.48*fw,.085+.48*fw,offset);
  float hot = 1.-smoothstep(.084,.085,band);
  float light = clamp(.4+.47*dot(n,normalize(vec3(-.25,.84,.59)))+.25*(local.z+.55),.08,1.0);
  float rim = pow(1.-abs(n.z),2.);
  float gleam = pow(max(0.,dot(n,normalize(vec3(.6,.4,.7)))),15.);
  vec3 base = vec3(.022,.038,.075) * (.5+light) + vec3(.018,.035,.065)*(rim+gleam+light);
  vec3 metal = vec3(.7,.82,.99)*(.64+.36*light) + vec3(.33)*(rim+gleam+.3);
  vec3 orange = vec3(1.,.276,.065)*(.4+.6*light) + vec3(.25,.095,.07)*(rim+gleam);
  vec3 color=mix(mix(base,metal,edge),orange*(1.-edge*.72),hot);
  outColor = vec4(color,1.);
}`;

export function makeRibbon(gl: WebGL2RenderingContext) {
  function compile(kind:number, source:string) {
    const shader = gl.createShader(kind)!;
    gl.shaderSource(shader,source);
    gl.compileShader(shader);
    if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader)||"Unable to build the illustration");
    return shader;
  }
  const program=gl.createProgram()!;
  for(const [kind,text] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]] as const) {
    const shader=compile(kind,text);
    gl.attachShader(program,shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error("Unable to link the illustration");
  gl.useProgram(program);
  gl.enable(gl.DEPTH_TEST);
  gl.enable(gl.SCISSOR_TEST);
  gl.clearColor(.054,.059,.079,1);
  const moment=gl.getUniformLocation(program,"time");
  return function draw(phase:number, x=0, y=0, width=gl.drawingBufferWidth, height=gl.drawingBufferHeight) {
    gl.viewport(x,y,width,height);
    gl.scissor(x,y,width,height);
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    gl.uniform1f(moment,phase);
    gl.drawArrays(gl.TRIANGLES,0,264*48*6);
  };
}
