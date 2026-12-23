#version 300 es
// Turns the collected light into the picture: sparks, glow, tone, colour
precision highp float;uniform sampler2D a,b,fx;uniform vec2 res;uniform float expo,vig,FX,fade;out vec4 o;
vec3 tm(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
vec3 bl(vec2 u,float l){vec3 s=vec3(0);float w=0.;vec2 px=exp2(l)/res;for(int y=-2;y<3;y++)for(int x=-2;x<3;x++){float g=exp(-float(x*x+y*y)*.4);s+=g*textureLod(b,u+vec2(x,y)*px*.75,l).rgb;w+=g;}return s/w;}
void main(){vec2 u=gl_FragCoord.xy/res;vec4 q=texelFetch(a,ivec2(gl_FragCoord.xy),0);vec3 c=q.rgb/q.a;
 vec3 g=bl(u,2.)*.30+bl(u,3.5)*.28+bl(u,5.)*.24+bl(u,6.5)*.18;c=mix(c,g,.14);
 if(FX>0.){vec4 f=textureLod(fx,vec2(u.x,1.-u.y),0.);c=c*(1.-f.a)+f.rgb*f.rgb*6.;}
 vec2 d=u-.5;c*=1.-vig*smoothstep(.12,1.,dot(d,d)*2.2);
 c=tm(c*expo*fade);c=pow(c,vec3(1./2.2));
 // grade: brown shadows to charcoal, highlights untouched, blacks a little deeper, a touch more contrast
 float l=dot(c,vec3(.3,.59,.11)),k=pow(clamp(1.-l/.42,0.,1.),1.2);c=c*(1.-.42*k)+l*vec3(.94,.99,1.10)*(.42*k);c=mix(c,c*c*(3.-2.*c),.22);c=clamp((c-.010)*1.03,0.,1.);
 o=vec4(c+(fract(sin(dot(gl_FragCoord.xy,vec2(12.9,78.2)))*43758.5)-.5)/255.,1);}
