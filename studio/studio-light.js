import * as T from 'three'

// Orthographic, depth-aware contact shading. Depth samples are in world units
// so the seat, outsole and floor keep the same penumbra at different zooms.
export function studioLight(renderer) {
 const target=new T.WebGLRenderTarget(1,1,{
  type:T.HalfFloatType,samples:4,depthTexture:new T.DepthTexture(1,1,T.UnsignedIntType)
 })
 const pass=new T.Scene(),lens=new T.OrthographicCamera(-1,1,1,-1,0,1)
 const uniforms={
  frame:{value:target.texture},depth:{value:target.depthTexture},
  pixel:{value:new T.Vector2()},span:{value:1},range:{value:1}
 }
 const surface=new T.ShaderMaterial({
  uniforms,depthTest:false,depthWrite:false,
  vertexShader:`
   varying vec2 coord;
   void main(){coord=uv;gl_Position=vec4(position.xy,0.,1.);}
  `,
  fragmentShader:`
   varying vec2 coord;
   uniform sampler2D frame,depth;
   uniform vec2 pixel;
   uniform float span,range;
   float zAt(vec2 loc){return texture2D(depth,clamp(loc,pixel*1.25,1.-pixel*1.25)).x*range;}
   float occlusion(float dz,float dist){
    float slope=dz/max(0.001,dist);
    return clamp(slope*0.9,-1.,1.)*(1.-smoothstep(.032,.21,abs(dz)));
   }
   void main(){
    vec3 rgb=texture2D(frame,coord).rgb;
    float z=zAt(coord);
    float amount=0.;
    // Pair antipodal samples so that sloping flat surfaces do not darken.
    vec2 dir=vec2(1.,0.);
    for(int i=0;i<16;++i){
     float f=(float(i)+1.)*.0625;
     float dist=.004+.087*f*f;
     vec2 o=dir*dist/(pixel.y*span)*pixel;
     float a=occlusion(z-zAt(coord-o),dist);
     float b=occlusion(z-zAt(coord+o),dist);
     amount+=max(0.,a+b-.085)*(1.-f*.45);
     dir=mat2(-.73737,.67549,-.67549,-.73737)*dir;
    }
    float shade=clamp(amount*.057,0.,.57);
    vec2 p=coord-vec2(.5,.53);
    float vignette=1.-.24*dot(p,p);
    float sweep=smoothstep(.12,.52,coord.y);
    float nearWhite=smoothstep(.48,.75,min(rgb.g,rgb.b));
    rgb=mix(rgb,rgb*(1.084-.058*sweep),nearWhite);
    rgb*=vignette*(1.-shade);
    // Very gentle highlight rolloff preserves skin and the saturated jersey.
    rgb=rgb/(1.+max(vec3(0.),rgb-.74)*.53);
    gl_FragColor=vec4(rgb,1.);
    #include <colorspace_fragment>
   }
  `
 })
 pass.add(new T.Mesh(new T.PlaneGeometry(2,2),surface))
 return (scene,camera,w,h)=>{
  target.setSize(w,h)
  uniforms.pixel.value.set(1/w,1/h)
  uniforms.range.value=camera.far-camera.near
  uniforms.span.value=camera.top-camera.bottom
  renderer.setRenderTarget(target);renderer.render(scene,camera)
  renderer.setRenderTarget(null);renderer.render(pass,lens)
 }
}
