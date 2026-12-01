'use strict';
// Shaded-blue key for the supplied couple clip. Original pixels remain in the hidden MP4.
window.createCoupleKeyer=(video,canvas)=>{
 let active=false,token=0,draw,backend='static';
 const gl=canvas.getContext('webgl',{alpha:true,premultipliedAlpha:true,preserveDrawingBuffer:true});
 if(gl){
  canvas.width=540;canvas.height=960;
  const compile=(t,s)=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw Error('Shader unavailable');return x;};
  try{
   const p=gl.createProgram();gl.attachShader(p,compile(gl.VERTEX_SHADER,'attribute vec2 p;varying vec2 uv;void main(){gl_Position=vec4(p,0.,1.);uv=vec2((p.x+1.)*.5,(1.-p.y)*.5);}'));
   gl.attachShader(p,compile(gl.FRAGMENT_SHADER,`precision mediump float;varying vec2 uv;uniform sampler2D source;
float blue(vec3 c){return min(min(c.b-c.r,1.7*(c.g-c.r)),2.5*(c.b-c.g))/max(c.b,.02);}
void main(){vec3 rgb=texture2D(source,uv).rgb;float d=blue(rgb);float a=1.-smoothstep(.18,.36,d);if(a<.08)a=0.;if(a>.96)a=1.;vec3 left=texture2D(source,vec2(.01,uv.y)).rgb;vec3 right=texture2D(source,vec2(.99,uv.y)).rgb;if(blue(left)<=.36)left=right;vec3 bg=mix(left,right,uv.x);vec3 fg=clamp((rgb-(1.-a)*bg)/max(a,.001),0.,1.);if(a<1.)fg=vec3((fg.r+fg.g+fg.b)/3.);else if(d>.02&&rgb.r+rgb.g+rgb.b>1.2)fg=vec3(dot(rgb,vec3(.299,.587,.114)));float l=dot(rgb,vec3(.299,.587,.114));float bl=dot(bg,vec3(.299,.587,.114));float fade=clamp((uv.y-.88)/.04,0.,1.)*clamp((.995-uv.y)/.035,0.,1.);float sh=clamp((bl-l-.055)/max(bl,.03),0.,.3)*fade;if(a==0.&&d>.36&&sh>.015){fg=vec3(.16,.14,.12);a=sh;}gl_FragColor=vec4(fg*a,a);}`));
   gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error('Link unavailable');gl.useProgram(p);
   const buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);const pos=gl.getAttribLocation(p,'p');gl.enableVertexAttribArray(pos);gl.vertexAttribPointer(pos,2,gl.FLOAT,false,0,0);
   const tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.viewport(0,0,540,960);
   draw=()=>{if(video.readyState<2)return;gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,video);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);canvas.hidden=false;};backend='webgl';
  }catch(_){draw=null;}
 }else{
  const ctx=canvas.getContext('2d',{willReadFrequently:true});
  if(ctx){canvas.width=360;canvas.height=640;backend='canvas2d';
   const blue=(r,g,b)=>Math.min(b-r,1.7*(g-r),2.5*(b-g))/Math.max(b,5.1);
   draw=()=>{if(video.readyState<2)return;ctx.drawImage(video,0,0,360,640);const frame=ctx.getImageData(0,0,360,640),data=frame.data,copy=new Uint8ClampedArray(data);
    for(let y=0;y<640;y++){const li=(y*360+3)*4,ri=(y*360+356)*4;let left=[copy[li],copy[li+1],copy[li+2]],right=[copy[ri],copy[ri+1],copy[ri+2]];if(blue(...left)<=.36)left=right;
     for(let x=0;x<360;x++){const i=(y*360+x)*4,r=copy[i],g=copy[i+1],b=copy[i+2],d=blue(r,g,b);let t=Math.max(0,Math.min(1,(d-.18)/.18)),a=1-t*t*(3-2*t);if(a<.08)a=0;if(a>.96)a=1;
      const xx=x/359,bgr=left[0]*(1-xx)+right[0]*xx,bgg=left[1]*(1-xx)+right[1]*xx,bgb=left[2]*(1-xx)+right[2]*xx,den=Math.max(a,.001);
      data[i]=Math.max(0,Math.min(255,(r-(1-a)*bgr)/den));data[i+1]=Math.max(0,Math.min(255,(g-(1-a)*bgg)/den));data[i+2]=Math.max(0,Math.min(255,(b-(1-a)*bgb)/den));
      if(a<1){const n=(data[i]+data[i+1]+data[i+2])/3;data[i]=n;data[i+1]=n;data[i+2]=n;}else if(d>.02&&r+g+b>306){const n=.299*r+.587*g+.114*b;data[i]=n;data[i+1]=n;data[i+2]=n;}
      const l=(r*.299+g*.587+b*.114)/255,bl=(bgr*.299+bgg*.587+bgb*.114)/255,yy=y/639,fade=Math.max(0,Math.min(1,(yy-.88)/.04))*Math.max(0,Math.min(1,(.995-yy)/.035)),sh=Math.max(0,Math.min(.3,(bl-l-.055)/Math.max(bl,.03)))*fade;
      if(a===0&&d>.36&&sh>.015){data[i]=41;data[i+1]=36;data[i+2]=31;a=sh;}data[i+3]=Math.round(a*255);
     }
    }ctx.putImageData(frame,0,0);canvas.hidden=false;
   };
  }
 }
 const tick=t=>{if(!active||t!==token)return;try{draw();}catch(_){active=false;canvas.hidden=true;video.dispatchEvent(new Event('keyerror'));return;}if(video.requestVideoFrameCallback)video.requestVideoFrameCallback(()=>tick(t));else requestAnimationFrame(()=>tick(t));};
 const api={available:!!draw,backend,start(){active=true;tick(++token);},stop(hold=false){active=false;token++;if(!hold)canvas.hidden=true;},capture(){if(draw)draw();}};canvas.dataset.backend=backend;
 canvas.addEventListener('webglcontextlost',event=>{event.preventDefault();api.available=false;api.stop();video.dispatchEvent(new Event('keyerror'));});return api;
};
