'use strict';
// Key the supplied uniform-blue MP4 into actual transparent browser pixels.
(() => {
  const video=document.getElementById('opening-video'),canvas=document.getElementById('opening-canvas');
  const gl=canvas.getContext('webgl',{alpha:true,premultipliedAlpha:true,preserveDrawingBuffer:true});
  let draw,active=false,token=0,backend='static';
  if(gl){
    canvas.width=540;canvas.height=960;
    const compile=(type,src)=>{const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw new Error('Shader unavailable');return s;};
    try{
      const program=gl.createProgram();
      gl.attachShader(program,compile(gl.VERTEX_SHADER,'attribute vec2 p;varying vec2 uv;void main(){gl_Position=vec4(p,0.,1.);uv=vec2((p.x+1.)*.5,(1.-p.y)*.5);}'));
      gl.attachShader(program,compile(gl.FRAGMENT_SHADER,'precision mediump float;varying vec2 uv;uniform sampler2D source;void main(){vec3 rgb=texture2D(source,uv).rgb;float d=rgb.b-max(rgb.r,rgb.g);float a=clamp((.70-d)/(.70-.025),0.,1.);if(a<.12)a=0.;if(a>.96)a=1.;vec3 fg=clamp((rgb-(1.-a)*vec3(5./255.,24./255.,220./255.))/max(a,.001),0.,1.);if(a<1.)fg=vec3((fg.r+fg.g+fg.b)/3.);gl_FragColor=vec4(fg*a,a);}'));
      gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw new Error('Link unavailable');gl.useProgram(program);
      const buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
      const pos=gl.getAttribLocation(program,'p');gl.enableVertexAttribArray(pos);gl.vertexAttribPointer(pos,2,gl.FLOAT,false,0,0);
      const texture=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,texture);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
      gl.viewport(0,0,canvas.width,canvas.height);gl.clearColor(0,0,0,0);
      draw=()=>{if(video.readyState<2)return;gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,video);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);canvas.hidden=false;};backend='webgl';
    }catch(_){draw=null;}
  }else{
    const ctx=canvas.getContext('2d',{willReadFrequently:true});
    if(ctx){canvas.width=360;canvas.height=640;draw=()=>{if(video.readyState<2)return;ctx.drawImage(video,0,0,360,640);const frame=ctx.getImageData(0,0,360,640),d=frame.data;for(let i=0;i<d.length;i+=4){let a=Math.max(0,Math.min(1,(.70-(d[i+2]-Math.max(d[i],d[i+1]))/255)/(.70-.025)));if(a<.12)a=0;if(a>.96)a=1;for(let c=0;c<3;c++)d[i+c]=Math.max(0,Math.min(255,(d[i+c]-(1-a)*[5,24,220][c])/Math.max(a,.001)));if(a<1){const n=(d[i]+d[i+1]+d[i+2])/3;d[i]=n;d[i+1]=n;d[i+2]=n;}d[i+3]=Math.round(a*255);}ctx.putImageData(frame,0,0);canvas.hidden=false;};backend='canvas2d';}
  }
  const tick=ticket=>{if(!active||ticket!==token)return;try{draw();}catch(_){active=false;canvas.hidden=true;video.dispatchEvent(new Event('keyerror'));return;}if(video.requestVideoFrameCallback)video.requestVideoFrameCallback(()=>tick(ticket));else requestAnimationFrame(()=>tick(ticket));};
  window.EnvelopeKeyer={available:!!draw,backend,start(){active=true;tick(++token);},stop(){active=false;token++;canvas.hidden=true;},capture(){if(draw)draw();}};
  canvas.dataset.backend=backend;
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();active=false;token++;canvas.hidden=true;video.dispatchEvent(new Event('keyerror'));});
})();
