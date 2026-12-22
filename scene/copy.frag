#version 300 es
precision highp float;uniform sampler2D a;out vec4 o;void main(){vec4 q=texelFetch(a,ivec2(gl_FragCoord.xy),0);o=vec4(min(q.rgb/q.a,vec3(40)),1);}
