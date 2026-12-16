import"./modulepreload-polyfill-B5Qt9EMX.js";/* empty css            *//* empty css            */import{T as I,C as he}from"./Cursor-5vYlY7pF.js";import{i as de,q as j}from"./Quality-TTk3dsl2.js";import{W as q,h as L,C as oe,X as W,$ as B,a0 as K,a1 as ne,a2 as Z,a3 as P,a4 as Q,S as m,V as u,M as A,P as H,B as pe,a as J,A as ve,f as ue,d as D,Z as ee,z as te,p as S,H as w}from"./three-core-Dd_aXLBX.js";const ie=["EMBERS","TOUCH ME","STILL HERE","BURN SLOW"],me=`
  vec3 hash3(vec3 p) {
    p = vec3(dot(p, vec3(127.1, 311.7, 74.7)),
             dot(p, vec3(269.5, 183.3, 246.1)),
             dot(p, vec3(113.5, 271.9, 124.6)));
    return -1.0 + 2.0 * fract(sin(p) * 43758.5453123);
  }
  float noise3(vec3 p) {
    vec3 i = floor(p);
    vec3 f = fract(p);
    vec3 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(mix(dot(hash3(i), f),
                       dot(hash3(i + vec3(1,0,0)), f - vec3(1,0,0)), u.x),
                   mix(dot(hash3(i + vec3(0,1,0)), f - vec3(0,1,0)),
                       dot(hash3(i + vec3(1,1,0)), f - vec3(1,1,0)), u.x), u.y),
               mix(mix(dot(hash3(i + vec3(0,0,1)), f - vec3(0,0,1)),
                       dot(hash3(i + vec3(1,0,1)), f - vec3(1,0,1)), u.x),
                   mix(dot(hash3(i + vec3(0,1,1)), f - vec3(0,1,1)),
                       dot(hash3(i + vec3(1,1,1)), f - vec3(1,1,1)), u.x), u.y), u.z);
  }
  vec3 curl(vec3 p) {
    const float e = 0.04;
    float nx1 = noise3(p + vec3(0, e, 0)), nx2 = noise3(p - vec3(0, e, 0));
    float ny1 = noise3(p + vec3(0, 0, e)), ny2 = noise3(p - vec3(0, 0, e));
    float nz1 = noise3(p + vec3(e, 0, 0)), nz2 = noise3(p - vec3(e, 0, 0));
    return normalize(vec3(nx1 - nx2, ny1 - ny2, nz1 - nz2) / (2.0 * e) + 1e-6);
  }
`;class fe{constructor(e,t){this.simW=t.isMobile?256:448,this.simH=t.isMobile?160:280,this.count=this.simW*this.simH,this.wordIndex=0,this.heat=0,this.burst=0,this.renderer=new q({antialias:!1,powerPreference:"high-performance"}),this.renderer.setSize(innerWidth,innerHeight),this.renderer.setPixelRatio(Math.min(devicePixelRatio,t.maxPixelRatio)),e.appendChild(this.renderer.domElement),this.scene=new L,this.scene.background=new oe(460552),this.aspect=innerWidth/innerHeight,this.camera=new W(-this.aspect,this.aspect,1,-1,.1,10),this.camera.position.z=5,this.buildSim(),this.buildPoints(),this.setWord(0),this.wordTimer=setInterval(()=>{this.setWord((this.wordIndex+1)%ie.length)},7e3)}buildSim(){const e={type:ne,minFilter:K,magFilter:K,depthBuffer:!1,stencilBuffer:!1};this.rtA=new B(this.simW,this.simH,e),this.rtB=new B(this.simW,this.simH,e);const t=new Float32Array(this.count*4);for(let a=0;a<this.count;a++)t[a*4]=(Math.random()-.5)*2*this.aspect,t[a*4+1]=(Math.random()-.5)*2,t[a*4+2]=(Math.random()-.5)*.4,t[a*4+3]=Math.random();this.seedTex=new Z(t,this.simW,this.simH,P,Q),this.seedTex.needsUpdate=!0,this.simScene=new L,this.simCamera=new W(-1,1,1,-1,0,1),this.simMaterial=new m({uniforms:{posTex:{value:this.seedTex},targetTex:{value:null},dt:{value:.016},time:{value:0},cursor:{value:new u(99,99,0)}},vertexShader:"varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position, 1.0); }",fragmentShader:`
        uniform sampler2D posTex;
        uniform sampler2D targetTex;
        uniform float dt;
        uniform float time;
        uniform vec3 cursor;
        varying vec2 vUv;
        ${me}
        void main() {
          vec4 p = texture2D(posTex, vUv);
          vec3 target = texture2D(targetTex, vUv).xyz;
          vec3 pos = p.xyz;
          float seed = p.w;

          vec3 vel = (target - pos) * (1.6 + seed * 1.2);
          vel += curl(pos * 2.2 + vec3(0.0, 0.0, time * 0.1)) * (0.10 + 0.22 * fract(seed * 7.31));

          vec2 d = pos.xy - cursor.xy;
          float dist2 = dot(d, d);
          float push = exp(-dist2 * 18.0) * cursor.z;
          vel.xy += normalize(d + 1e-5) * push * 7.0;
          vel.z += (fract(seed * 13.7) - 0.5) * push * 2.0;

          pos += vel * dt;
          gl_FragColor = vec4(pos, seed);
        }
      `}),this.simScene.add(new A(new H(2,2),this.simMaterial));const i=new m({uniforms:{tex:{value:this.seedTex}},vertexShader:"varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position, 1.0); }",fragmentShader:"uniform sampler2D tex; varying vec2 vUv; void main() { gl_FragColor = texture2D(tex, vUv); }"}),s=new L;s.add(new A(new H(2,2),i));for(const a of[this.rtA,this.rtB])this.renderer.setRenderTarget(a),this.renderer.render(s,this.simCamera);this.renderer.setRenderTarget(null),i.dispose()}buildPoints(){const e=new Float32Array(this.count*2);for(let i=0;i<this.count;i++)e[i*2]=(i%this.simW+.5)/this.simW,e[i*2+1]=(Math.floor(i/this.simW)+.5)/this.simH;const t=new pe;t.setAttribute("position",new J(new Float32Array(this.count*3),3)),t.setAttribute("ref",new J(e,2)),this.pointsMaterial=new m({transparent:!0,depthWrite:!1,blending:ve,uniforms:{posTex:{value:null},targetTex:{value:null},pr:{value:Math.min(devicePixelRatio,2)}},vertexShader:`
        attribute vec2 ref;
        uniform sampler2D posTex;
        uniform sampler2D targetTex;
        uniform float pr;
        varying float vHeat;
        varying float vSeed;
        void main() {
          vec4 p = texture2D(posTex, ref);
          vec3 t = texture2D(targetTex, ref).xyz;
          vHeat = clamp(length(p.xyz - t) * 2.4, 0.0, 1.0);
          vSeed = p.w;
          gl_PointSize = (1.4 + 2.2 * vHeat + fract(p.w * 5.0)) * pr;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(p.xyz, 1.0);
        }
      `,fragmentShader:`
        varying float vHeat;
        varying float vSeed;
        void main() {
          vec2 c = gl_PointCoord - 0.5;
          float d = length(c);
          if (d > 0.5) discard;
          vec3 cold = vec3(0.38, 0.07, 0.05);
          vec3 hot = vec3(1.0, 0.52, 0.16);
          vec3 col = mix(cold, hot, vHeat);
          col += vec3(0.25, 0.1, 0.03) * step(0.96, fract(vSeed * 91.7)); // rare bright sparks
          float a = (1.0 - d * 2.0) * (0.55 + vHeat * 0.45);
          gl_FragColor = vec4(col, a);
        }
      `}),this.points=new ue(t,this.pointsMaterial),this.points.frustumCulled=!1,this.scene.add(this.points)}setWord(e){this.wordIndex=e;const t=ie[e],i=1200,s=400,a=document.createElement("canvas");a.width=i,a.height=s;const o=a.getContext("2d");o.fillStyle="#fff",o.textAlign="center",o.textBaseline="middle";let r=230;do o.font=`700 ${r}px 'Space Grotesk', sans-serif`,r-=10;while(o.measureText(t).width>i*.92&&r>40);o.fillText(t,i/2,s/2);const n=o.getImageData(0,0,i,s).data,c=[];for(let d=0;d<s;d+=2)for(let g=0;g<i;g+=2)n[(d*i+g)*4+3]>128&&c.push([g,d]);c.length||c.push([i/2,s/2]);const x=this.aspect*1.5/i,l=new Float32Array(this.count*4);for(let d=0;d<this.count;d++){const[g,k]=c[Math.random()*c.length|0];l[d*4]=(g-i/2)*x+(Math.random()-.5)*.012,l[d*4+1]=-(k-s/2)*x+(Math.random()-.5)*.012,l[d*4+2]=(Math.random()-.5)*.16,l[d*4+3]=1}const h=this.targetTex;this.targetTex=new Z(l,this.simW,this.simH,P,Q),this.targetTex.needsUpdate=!0,this.simMaterial.uniforms.targetTex.value=this.targetTex,this.pointsMaterial.uniforms.targetTex.value=this.targetTex,h==null||h.dispose()}click(){this.burst=3.2}update(e,t,i){const s=(i.x/innerWidth*2-1)*this.aspect,a=-(i.y/innerHeight*2-1),o=Math.hypot(i.x-i.px,i.y-i.py);this.heat+=((o>1?Math.min(o/18,1.4):0)-this.heat)*.12,this.burst=Math.max(0,this.burst-e*4);const r=this.simMaterial.uniforms;r.cursor.value.set(s,a,.25+this.heat+this.burst),r.dt.value=Math.min(e,.033),r.time.value=t,r.posTex.value=this.rtA.texture,this.renderer.setRenderTarget(this.rtB),this.renderer.render(this.simScene,this.simCamera),this.renderer.setRenderTarget(null),[this.rtA,this.rtB]=[this.rtB,this.rtA],this.pointsMaterial.uniforms.posTex.value=this.rtA.texture,this.renderer.render(this.scene,this.camera)}resize(e,t){this.aspect=e/t,this.camera.left=-this.aspect,this.camera.right=this.aspect,this.camera.updateProjectionMatrix(),this.renderer.setSize(e,t),this.setWord(this.wordIndex)}dispose(){var e;clearInterval(this.wordTimer),this.rtA.dispose(),this.rtB.dispose(),this.seedTex.dispose(),(e=this.targetTex)==null||e.dispose(),this.points.geometry.dispose(),this.pointsMaterial.dispose(),this.simMaterial.dispose(),this.renderer.dispose(),this.renderer.domElement.remove()}}const z="varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position, 1.0); }";function U(f,e,t){const i={type:ne,format:t,minFilter:te,magFilter:te,wrapS:ee,wrapT:ee,depthBuffer:!1,stencilBuffer:!1};return{read:new B(f,e,i),write:new B(f,e,i),swap(){[this.read,this.write]=[this.write,this.read]},dispose(){this.read.dispose(),this.write.dispose()}}}class ge{constructor(e,t){const i=t.isMobile?96:144,s=t.isMobile?320:512;this.aspect=innerWidth/innerHeight,this.simW=Math.round(i*this.aspect),this.simH=i,this.dyeW=Math.round(s*this.aspect),this.dyeH=s,this.jacobi=t.isMobile?14:22,this.hue=Math.random(),this.renderer=new q({antialias:!1,powerPreference:"high-performance"}),this.renderer.setSize(innerWidth,innerHeight),this.renderer.setPixelRatio(Math.min(devicePixelRatio,t.maxPixelRatio)),e.appendChild(this.renderer.domElement),this.camera=new W(-1,1,1,-1,0,1),this.quadScene=new L,this.quad=new A(new H(2,2)),this.quadScene.add(this.quad),this.velocity=U(this.simW,this.simH,P),this.dye=U(this.dyeW,this.dyeH,P),this.pressure=U(this.simW,this.simH,P),this.divergence=U(this.simW,this.simH,P),this.buildMaterials()}buildMaterials(){const e=new D(1/this.simW,1/this.simH),t=new D(1/this.dyeW,1/this.dyeH);this.advectMat=new m({uniforms:{velocity:{value:null},source:{value:null},texelSize:{value:e},dt:{value:.016},dissipation:{value:.98}},vertexShader:z,fragmentShader:`
        uniform sampler2D velocity;
        uniform sampler2D source;
        uniform vec2 texelSize;
        uniform float dt;
        uniform float dissipation;
        varying vec2 vUv;
        void main() {
          vec2 vel = texture2D(velocity, vUv).xy;
          vec2 coord = vUv - dt * vel * texelSize;
          gl_FragColor = dissipation * texture2D(source, coord);
          gl_FragColor.a = 1.0;
        }
      `}),this.splatMat=new m({uniforms:{target:{value:null},point:{value:new D},color:{value:new u},radius:{value:.0016},aspect:{value:this.aspect}},vertexShader:z,fragmentShader:`
        uniform sampler2D target;
        uniform vec2 point;
        uniform vec3 color;
        uniform float radius;
        uniform float aspect;
        varying vec2 vUv;
        void main() {
          vec2 d = vUv - point;
          d.x *= aspect;
          vec3 splat = exp(-dot(d, d) / radius) * color;
          gl_FragColor = vec4(texture2D(target, vUv).xyz + splat, 1.0);
        }
      `}),this.divergenceMat=new m({uniforms:{velocity:{value:null},texelSize:{value:e}},vertexShader:z,fragmentShader:`
        uniform sampler2D velocity;
        uniform vec2 texelSize;
        varying vec2 vUv;
        void main() {
          float l = texture2D(velocity, vUv - vec2(texelSize.x, 0.0)).x;
          float r = texture2D(velocity, vUv + vec2(texelSize.x, 0.0)).x;
          float b = texture2D(velocity, vUv - vec2(0.0, texelSize.y)).y;
          float t = texture2D(velocity, vUv + vec2(0.0, texelSize.y)).y;
          gl_FragColor = vec4(0.5 * (r - l + t - b), 0.0, 0.0, 1.0);
        }
      `}),this.pressureMat=new m({uniforms:{pressure:{value:null},divergence:{value:null},texelSize:{value:e}},vertexShader:z,fragmentShader:`
        uniform sampler2D pressure;
        uniform sampler2D divergence;
        uniform vec2 texelSize;
        varying vec2 vUv;
        void main() {
          float l = texture2D(pressure, vUv - vec2(texelSize.x, 0.0)).x;
          float r = texture2D(pressure, vUv + vec2(texelSize.x, 0.0)).x;
          float b = texture2D(pressure, vUv - vec2(0.0, texelSize.y)).x;
          float t = texture2D(pressure, vUv + vec2(0.0, texelSize.y)).x;
          float div = texture2D(divergence, vUv).x;
          gl_FragColor = vec4((l + r + b + t - div) * 0.25, 0.0, 0.0, 1.0);
        }
      `}),this.gradientMat=new m({uniforms:{pressure:{value:null},velocity:{value:null},texelSize:{value:e}},vertexShader:z,fragmentShader:`
        uniform sampler2D pressure;
        uniform sampler2D velocity;
        uniform vec2 texelSize;
        varying vec2 vUv;
        void main() {
          float l = texture2D(pressure, vUv - vec2(texelSize.x, 0.0)).x;
          float r = texture2D(pressure, vUv + vec2(texelSize.x, 0.0)).x;
          float b = texture2D(pressure, vUv - vec2(0.0, texelSize.y)).x;
          float t = texture2D(pressure, vUv + vec2(0.0, texelSize.y)).x;
          vec2 vel = texture2D(velocity, vUv).xy;
          vel -= vec2(r - l, t - b) * 0.5;
          gl_FragColor = vec4(vel, 0.0, 1.0);
        }
      `}),this.clearMat=new m({uniforms:{target:{value:null},value:{value:.85}},vertexShader:z,fragmentShader:`
        uniform sampler2D target;
        uniform float value;
        varying vec2 vUv;
        void main() { gl_FragColor = value * texture2D(target, vUv); gl_FragColor.a = 1.0; }
      `}),this.displayMat=new m({uniforms:{dye:{value:null},dyeTexel:{value:t}},vertexShader:z,fragmentShader:`
        uniform sampler2D dye;
        uniform vec2 dyeTexel;
        varying vec2 vUv;
        void main() {
          vec3 c = texture2D(dye, vUv).rgb;
          // cheap emboss lighting from dye density gradient
          float h0 = dot(texture2D(dye, vUv - dyeTexel).rgb, vec3(0.33));
          float h1 = dot(texture2D(dye, vUv + dyeTexel).rgb, vec3(0.33));
          c += (h1 - h0) * 0.55;
          c = pow(max(c, 0.0), vec3(0.85));
          float vig = smoothstep(1.05, 0.4, length(vUv - 0.5));
          c *= mix(0.55, 1.0, vig);
          gl_FragColor = vec4(c, 1.0);
        }
      `})}blit(e,t){this.quad.material=t,this.renderer.setRenderTarget(e),this.renderer.render(this.quadScene,this.camera)}splat(e,t,i,s,a,o=.0016){const r=this.splatMat.uniforms;r.aspect.value=this.aspect,r.point.value.set(e,1-t),r.radius.value=o,r.target.value=this.velocity.read.texture,r.color.value.set(i,-s,0),this.blit(this.velocity.write,this.splatMat),this.velocity.swap(),r.target.value=this.dye.read.texture,r.color.value.copy(a),this.blit(this.dye.write,this.splatMat),this.dye.swap()}click(e,t){const i=this.currentColor(3.2);for(let s=0;s<10;s++){const a=s/10*Math.PI*2;this.splat(e/innerWidth,t/innerHeight,Math.cos(a)*220,Math.sin(a)*220,i,.004)}}currentColor(e=1){this.hue=(this.hue+.0013)%1;const t=new oe().setHSL(this.hue,.85,.5);return new u(t.r*.32*e,t.g*.32*e,t.b*.32*e)}update(e,t,i){const s=this.advectMat.uniforms,a=new D(1/this.simW,1/this.simH),o=i.x-i.px,r=i.y-i.py;Math.hypot(o,r)>.5&&this.splat(i.x/innerWidth,i.y/innerHeight,o*9,r*9,this.currentColor(i.down?2.2:1)),s.velocity.value=this.velocity.read.texture,s.source.value=this.velocity.read.texture,s.texelSize.value=a,s.dt.value=Math.min(e,.033)*60,s.dissipation.value=.985,this.blit(this.velocity.write,this.advectMat),this.velocity.swap(),this.divergenceMat.uniforms.velocity.value=this.velocity.read.texture,this.blit(this.divergence.read,this.divergenceMat),this.clearMat.uniforms.target.value=this.pressure.read.texture,this.blit(this.pressure.write,this.clearMat),this.pressure.swap();for(let n=0;n<this.jacobi;n++)this.pressureMat.uniforms.pressure.value=this.pressure.read.texture,this.pressureMat.uniforms.divergence.value=this.divergence.read.texture,this.blit(this.pressure.write,this.pressureMat),this.pressure.swap();this.gradientMat.uniforms.pressure.value=this.pressure.read.texture,this.gradientMat.uniforms.velocity.value=this.velocity.read.texture,this.blit(this.velocity.write,this.gradientMat),this.velocity.swap(),s.velocity.value=this.velocity.read.texture,s.source.value=this.dye.read.texture,s.texelSize.value=new D(1/this.dyeW,1/this.dyeH),s.dissipation.value=.988,this.blit(this.dye.write,this.advectMat),this.dye.swap(),this.displayMat.uniforms.dye.value=this.dye.read.texture,this.blit(null,this.displayMat)}resize(e,t){this.aspect=e/t,this.renderer.setSize(e,t)}dispose(){this.velocity.dispose(),this.dye.dispose(),this.pressure.dispose(),this.divergence.dispose(),[this.advectMat,this.splatMat,this.divergenceMat,this.pressureMat,this.gradientMat,this.clearMat,this.displayMat].forEach(e=>e.dispose()),this.quad.geometry.dispose(),this.renderer.dispose(),this.renderer.domElement.remove()}}const se=["SIGNAL","PULSE","STATIC"];class xe{constructor(e,t){var i;this.canvas=document.createElement("canvas"),this.ctx=this.canvas.getContext("2d"),e.appendChild(this.canvas),this.dpr=Math.min(devicePixelRatio||1,t.isMobile?1.5:2),this.phrases=((i=I.lens.site)==null?void 0:i.words)||se,this.phraseIndex=0,this.morph=1,this.smooth={x:innerWidth/2,y:innerHeight/2},this.wheelAccum=0,this.offTheme=I.onChange(s=>{var a;this.phrases=((a=s.site)==null?void 0:a.words)||se,this.phraseIndex%=this.phrases.length,this.morph=0}),this.resize(innerWidth,innerHeight)}wheel(e){if(this.wheelAccum+=e,Math.abs(this.wheelAccum)>140){const t=Math.sign(this.wheelAccum);this.wheelAccum=0,this.phraseIndex=(this.phraseIndex+t+this.phrases.length)%this.phrases.length,this.morph=0}}click(){this.phraseIndex=(this.phraseIndex+1)%this.phrases.length,this.morph=0}layout(){const e=this.phrases[this.phraseIndex];this.fontSize=Math.max(20,Math.min(innerWidth,innerHeight)/13),this.ctx.font=`700 ${this.fontSize}px 'Space Grotesk', sans-serif`;const t=this.ctx.measureText(e).width;this.cellW=t+this.fontSize*.9,this.cellH=this.fontSize*1.55,this.cols=Math.ceil(innerWidth/this.cellW)+2,this.rows=Math.ceil(innerHeight/this.cellH)+2}update(e,t,i){const s=this.ctx,a=innerWidth,o=innerHeight;this.smooth.x+=(i.x-this.smooth.x)*.08,this.smooth.y+=(i.y-this.smooth.y)*.08,this.morph=Math.min(1,this.morph+e*1.6),s.setTransform(this.dpr,0,0,this.dpr,0,0),s.fillStyle="#070708",s.fillRect(0,0,a,o);const r=this.phrases[this.phraseIndex];s.font=`700 ${this.fontSize}px 'Space Grotesk', sans-serif`,s.textAlign="center",s.textBaseline="middle";const n=Math.min(a,o)*.42,c=this.smooth.x,p=this.smooth.y;for(let l=-1;l<this.rows;l++)for(let h=-1;h<this.cols;h++){const d=l%2===0?0:this.cellW*.5,g=h*this.cellW+this.cellW/2+d,k=l*this.cellH+this.cellH/2,R=g-c,v=k-p,T=Math.hypot(R,v),M=Math.max(0,1-T/n),b=M*M*(3-2*M),C=Math.sin(t*.8+g*.004+k*.006)*.5+.5,N=(l+1)/(this.rows+1),_=Math.max(0,Math.min(1,this.morph*2.2-N)),O=Math.atan2(v,R),le=b*.5*Math.sin(O*2+t*.6)+(C-.5)*.06,$=(.86+C*.07+b*.45)*(.6+_*.4),X=b*26;if(s.save(),s.translate(g+Math.cos(O)*X,k+Math.sin(O)*X),s.rotate(le),s.scale($,$),b>.55)s.fillStyle=I.accentRgba(.5+b*.5);else{const ce=.1+C*.1+b*.55;s.fillStyle=`rgba(232, 230, 225, ${(ce*_).toFixed(3)})`}s.fillText(r,0,0),s.restore()}const x=s.createRadialGradient(c,p,0,c,p,n*.5);x.addColorStop(0,I.accentRgba(.08)),x.addColorStop(1,I.accentRgba(0)),s.fillStyle=x,s.fillRect(0,0,a,o)}resize(e,t){this.canvas.width=e*this.dpr,this.canvas.height=t*this.dpr,this.layout()}dispose(){this.offTheme(),this.canvas.remove()}}const G=3,y={yaw:0,pitch:.16,dist:12.8},re={dist:15.8},V={yaw:-.66,pitch:.44,dist:6.4};class be{constructor(e,t){this.reduced=t.reducedMotion,this.isMobile=t.isMobile,this.renderer=new q({antialias:!1,powerPreference:"high-performance"}),this.renderer.setSize(innerWidth,innerHeight),this.renderer.setPixelRatio(Math.min(devicePixelRatio,t.isMobile?1:1.35)),e.appendChild(this.renderer.domElement),this.camera=new W(-1,1,1,-1,0,1),this.scene=new L,this.yaw=y.yaw,this.yawTarget=y.yaw,this.pitch=y.pitch,this.pitchTarget=y.pitch,this.dist=y.dist,this.distTarget=y.dist,this.hoverOffset=new D(0,0),this._drag=null,this._didDrag=!1,this._bindCanvasDrag(),this.mode={twin:1,cut:0,disk:0},this.uTwin=1,this.uCut=0,this.uDisk=0,this.flare=0,this.shake=0,this.echo=0,this.impacts=Array.from({length:G},()=>({dir:new u(0,0,-1),age:99,strength:0})),this._nextImpact=0,this.probe={active:!1,progress:0,dir:new u(-.35,.28,-.89).normalize()},this._autoCooldown=3.2;const i=t.isMobile?104:156;this.material=new m({uniforms:{time:{value:0},aspect:{value:innerWidth/innerHeight},yaw:{value:this.yaw},pitch:{value:this.pitch},dist:{value:this.dist},uTwin:{value:this.uTwin},uCut:{value:this.uCut},uDisk:{value:this.uDisk},flare:{value:0},shake:{value:0},echo:{value:0},imp0:{value:new S(0,0,-1,99)},imp1:{value:new S(0,0,-1,99)},imp2:{value:new S(0,0,-1,99)},impStr:{value:new u(0,0,0)},probePos:{value:new S(0,0,-5,0)}},vertexShader:"varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position, 1.0); }",fragmentShader:`
        precision highp float;

        uniform float time;
        uniform float aspect;
        uniform float yaw;
        uniform float pitch;
        uniform float dist;
        uniform float uTwin;
        uniform float uCut;
        uniform float uDisk;
        uniform float flare;
        uniform float shake;
        uniform float echo;
        uniform vec4 imp0;
        uniform vec4 imp1;
        uniform vec4 imp2;
        uniform vec3 impStr;
        uniform vec4 probePos;

        varying vec2 vUv;

        #define STEPS ${i}
        #define PI 3.14159265359
        #define R_SHELL 1.06
        #define R_INNER 0.92
        #define R_IN 2.15
        #define R_OUT 6.9

        float hash21(vec2 p) {
          p = fract(p * vec2(234.34, 435.345));
          p += dot(p, p + 34.23);
          return fract(p.x * p.y);
        }

        float hash31(vec3 p) {
          p = fract(p * 0.3183099 + 0.1);
          p *= 17.0;
          return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
        }

        float noise2(vec2 p) {
          vec2 i = floor(p), f = fract(p);
          vec2 u = f * f * (3.0 - 2.0 * f);
          return mix(mix(hash21(i), hash21(i + vec2(1.0, 0.0)), u.x),
                     mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), u.x), u.y);
        }

        float noise3(vec3 p) {
          vec3 i = floor(p), f = fract(p);
          f = f * f * (3.0 - 2.0 * f);
          return mix(
            mix(mix(hash31(i), hash31(i + vec3(1,0,0)), f.x),
                mix(hash31(i + vec3(0,1,0)), hash31(i + vec3(1,1,0)), f.x), f.y),
            mix(mix(hash31(i + vec3(0,0,1)), hash31(i + vec3(1,0,1)), f.x),
                mix(hash31(i + vec3(0,1,1)), hash31(i + vec3(1,1,1)), f.x), f.y),
            f.z
          );
        }

        float fbm2(vec2 p) {
          float v = 0.0, a = 0.5;
          for (int i = 0; i < 4; i++) {
            v += a * noise2(p);
            p = p * 2.13 + 19.7;
            a *= 0.5;
          }
          return v;
        }

        float fbm3(vec3 p) {
          float v = 0.0, a = 0.5;
          for (int i = 0; i < 3; i++) {
            v += a * noise3(p);
            p = p * 2.04 + 11.3;
            a *= 0.5;
          }
          return v;
        }

        /* ---- Crisp deep-field starfield (lensed naturally into an Einstein ring!) ---- */
        vec3 sky(vec3 v) {
          vec3 n = v / (abs(v.x) + abs(v.y) + abs(v.z));
          vec2 uv = n.y >= 0.0 ? n.xz : (1.0 - abs(n.zx)) * sign(n.xz);
          uv = uv * 2.0 + 17.3;
          vec3 col = vec3(0.0);
          for (int l = 0; l < 2; l++) {
            float scale = l == 0 ? 20.0 : 48.0;
            vec2 g = uv * scale + float(l) * 37.0;
            vec2 id = floor(g);
            vec2 f = fract(g) - 0.5;
            float h = hash21(id);
            vec2 off = vec2(fract(h * 71.3), fract(h * 31.7)) - 0.5;
            float d = length(f - off * 0.85);
            float tw = 0.7 + 0.3 * sin(time * (0.6 + h * 2.2) + h * 43.0);
            float star = smoothstep(0.062, 0.0, d) * step(0.915, h) * tw;
            col += mix(vec3(0.72, 0.86, 1.0), vec3(1.0, 0.88, 0.74), fract(h * 7.0))
                   * star * (l == 0 ? 1.05 : 0.5);
          }
          // Subtle deep galactic dust band that stretches dramatically around the Einstein ring
          float band = exp(-v.y * v.y * 10.0);
          float neb = fbm2(v.xz * 3.5 + vec2(2.1, -1.4));
          col += vec3(0.045, 0.058, 0.105) * band * neb * 1.4;
          col += vec3(0.06, 0.032, 0.085) * exp(-v.y * v.y * 22.0) * smoothstep(0.45, 0.85, neb);
          return col;
        }

        /* ---- Optional relativistic Keplerian accretion disk (Doppler beamed g³) ---- */
        vec3 diskEmit(vec3 q, vec3 rd, float boost, out float alpha) {
          float rr = length(q.xz);
          float w = 2.55 / pow(rr, 1.5);
          float ca = cos(w * time), sa = sin(w * time);
          vec2 rq = mat2(ca, -sa, sa, ca) * q.xz;

          float n = fbm2(rq * 1.65);
          float fil = fbm2(vec2(rr * 5.8, atan(rq.y, rq.x) * 3.0));
          n = n * 0.65 + fil * 0.35;

          float density = smoothstep(R_IN, R_IN + 0.42, rr)
                        * smoothstep(R_OUT, R_OUT - 2.3, rr)
                        * (0.18 + 0.82 * smoothstep(0.33, 0.79, n));

          float rim = smoothstep(R_IN + 1.05, R_IN, rr);
          density += rim * 0.48 + flare * rim * 1.15;

          vec3 tang = normalize(vec3(-q.z, 0.0, q.x));
          float beta = min(0.62, 0.85 / sqrt(max(rr, 1.4)));
          float g = 1.0 / max(1.0 - beta * dot(tang, -rd), 0.3);
          float g3 = g * g * g;

          float tgrad = smoothstep(R_IN, R_OUT * 0.56, rr);
          vec3 tcol = mix(vec3(1.10, 1.02, 0.88), vec3(1.0, 0.46, 0.14), tgrad);
          tcol = mix(tcol, vec3(0.76, 0.90, 1.12), clamp((g - 1.0) * 1.35, 0.0, 0.52));
          tcol = mix(tcol, vec3(0.45, 0.92, 1.15), echo * rim * 0.45 * uTwin);

          float radial = 1.0 / (0.31 * pow(rr, 1.72));
          float bright = density * radial * g3 * (0.5 + 0.5 * n) * boost;

          alpha = clamp(density * 0.84, 0.0, 1.0);
          return tcol * bright;
        }

        /* ---- 3D front-upper-right octant cutaway predicate (-X, +Y, -Z) ---- */
        bool inCut(vec3 q) {
          if (uCut < 0.004) return false;
          float c = mix(1.22, -0.01, smoothstep(0.0, 1.0, uCut));
          return (q.x < -c) && (q.y > c) && (q.z < -c);
        }

        /* ---- c_s = c acoustic shockwave & antipodal echo on stiff shell ---- */
        vec3 evalImpactWave(vec3 n, vec4 imp, float str) {
          if (str < 0.005 || imp.w > 4.6) return vec3(0.0);
          float age = imp.w;
          float th = acos(clamp(dot(n, normalize(imp.xyz)), -1.0, 1.0));

          float front = age * 3.1;
          float wave1 = exp(-pow((th - front) / (0.10 + age * 0.042), 2.0)) * exp(-age * 0.68);

          // Antipodal reflected echo rebounding back from theta = PI (GW echo analog)
          float echoFront = max(0.0, front - PI);
          float wave2 = step(PI, front)
                      * exp(-pow((PI - th - echoFront) / 0.17, 2.0))
                      * exp(-age * 0.62) * 0.6;

          float trail = exp(-pow((th - max(0.0, front - 0.34)) / 0.15, 2.0)) * exp(-age * 1.05) * 0.42;
          float coreFlash = exp(-th * th * 18.0) * exp(-age * 2.6) * 3.4;

          vec3 cFlash = vec3(1.45, 1.28, 1.05) * coreFlash;
          vec3 cCrest = vec3(0.32, 0.95, 1.28) * (wave1 * 2.3 + wave2 * 1.5);
          vec3 cRed   = vec3(0.96, 0.34, 0.18) * trail * 1.35;

          return (cFlash + cCrest + cRed) * str;
        }

        /* ---- Shade the outer p = +rho Bose-Einstein stiff-matter shell ---- */
        vec3 shadeOuterShell(vec3 p, vec3 rd) {
          vec3 n = normalize(p);
          float ndotv = abs(dot(n, rd));
          float fres = pow(1.0 - ndotv, 2.8);
          float rimTight = pow(1.0 - ndotv, 5.5);

          // Extreme gravitational redshift makes the cold shell dark, with a crisp
          // Bose-Einstein condensate sheen + quantum shimmer distinguishing it from a BH
          float lat = fbm3(n * 8.5 + vec3(time * 0.12, -time * 0.08, time * 0.05));
          float hex = 0.5 + 0.5 * sin(n.x * 24.0 + lat * 4.5) * sin(n.y * 24.0 - lat * 3.5) * sin(n.z * 24.0);
          float subGlow = smoothstep(0.45, 0.88, lat) * 0.12;

          vec3 coldShell = vec3(0.018, 0.036, 0.062) * (0.35 + 0.65 * fres)
                         + vec3(0.16, 0.56, 0.72) * fres * (0.26 + 0.34 * hex)
                         + vec3(0.38, 0.88, 1.04) * rimTight * 0.55
                         + vec3(0.42, 0.18, 0.76) * (fres * 0.28 + subGlow);

          vec3 waves = evalImpactWave(n, imp0, impStr.x)
                     + evalImpactWave(n, imp1, impStr.y)
                     + evalImpactWave(n, imp2, impStr.z);

          // Black Hole mode (uTwin = 0): pure pitch-black event horizon!
          return (coldShell + waves) * uTwin;
        }

        /* ---- Shade the razor-sharp sliced shell cross-section lip ---- */
        vec3 shadeShellLip(vec3 p) {
          vec3 n = normalize(p);
          float r = length(p);
          float midBand = smoothstep(R_INNER, R_INNER + 0.025, r) * smoothstep(R_SHELL, R_SHELL - 0.02, r);
          float innerRim = smoothstep(0.035, 0.0, abs(r - R_INNER));
          float outerRim = smoothstep(0.030, 0.0, abs(r - R_SHELL));

          vec3 waves = evalImpactWave(n, imp0, impStr.x)
                     + evalImpactWave(n, imp1, impStr.y)
                     + evalImpactWave(n, imp2, impStr.z);

          // Gravastar: unmistakable blazing cyan-white p = +rho stiff condensate crust
          vec3 grvLip = vec3(0.32, 0.86, 1.05) * (0.75 + 0.65 * midBand)
                      + vec3(0.92, 0.98, 1.08) * (outerRim * 0.85 + innerRim * 0.55)
                      + vec3(0.62, 0.32, 1.05) * innerRim * 0.65
                      + waves * 0.95;

          // Black Hole: NO physical crust — only a faint dashed event-horizon reference ring
          float dash = step(0.45, fract((p.x + p.y + p.z) * 7.5));
          vec3 bhLine = vec3(0.85, 0.30, 0.22) * smoothstep(0.028, 0.0, abs(r - 1.0)) * dash * 0.62;

          return mix(bhLine, grvLip, uTwin);
        }

        /* ---- Shade the concave inner shell wall visible inside the cutaway ---- */
        vec3 shadeInnerWall(vec3 p, vec3 rd) {
          vec3 n = normalize(p); // outward normal; inward face normal is -n
          float ndotv = abs(dot(-n, rd));

          // Subtle spherical latitude/longitude curvature grid so 3D concavity pops immediately!
          float latLine = smoothstep(0.95, 0.995, abs(sin(acos(clamp(n.y, -1.0, 1.0)) * 8.0)));
          float lonLine = smoothstep(0.95, 0.995, abs(sin(atan(n.z, n.x) * 8.0)));
          float grid = max(latLine, lonLine) * 0.24;

          float pulse = 0.85 + 0.15 * sin(time * 2.4 + n.y * 5.0);
          vec3 waves = evalImpactWave(n, imp0, impStr.x)
                     + evalImpactWave(n, imp1, impStr.y)
                     + evalImpactWave(n, imp2, impStr.z);

          // Concave interior bathed in repulsive violet dark energy + cyan condensate glow
          vec3 grvWall = mix(vec3(0.09, 0.06, 0.22), vec3(0.16, 0.30, 0.44), ndotv * 0.65) * pulse
                       + vec3(0.38, 0.85, 0.98) * grid
                       + vec3(0.55, 0.26, 0.95) * (1.0 - ndotv) * 0.42
                       + waves * 0.72;

          // Black Hole interior: pitch-black one-way horizon wall with faint dark-red grid cue
          vec3 bhWall = vec3(0.015, 0.008, 0.010) + vec3(0.35, 0.10, 0.08) * grid * 0.35;

          return mix(bhWall, grvWall, uTwin);
        }

        /* ---- Volumetric interior: de Sitter Dark Energy (p = -rho) vs Singularity ---- */
        vec3 sampleInterior(vec3 p, float stepDt) {
          float r = length(p);
          vec3 n = p / max(r, 1e-4);

          // 1. GRAVASTAR: Repulsive de Sitter Dark Energy vacuum (p = -rho)
          //    Expanding negative-pressure energy waves pushing OUTWARD to support the crust!
          float outwardWave = pow(0.5 + 0.5 * sin(r * 15.0 - time * 3.6), 2.0);
          float foam = fbm3(p * 4.2 - n * (time * 0.65));
          float web = smoothstep(0.34, 0.74, foam);
          float pressureWall = smoothstep(0.58, R_INNER, r);

          vec3 deSitter = mix(vec3(0.22, 0.10, 0.56), vec3(0.76, 0.38, 1.15), web * (0.45 + 0.55 * outwardWave));
          deSitter += vec3(0.28, 0.92, 1.04) * pressureWall * (0.40 + 0.60 * web);
          // Smooth uniform vacuum glow at center (explicitly NO singularity!)
          deSitter += vec3(0.46, 0.24, 0.88) * exp(-r * r * 1.6) * 0.42;
          float grvDens = (0.34 + 0.72 * web + 0.50 * pressureWall) * stepDt * 1.25;

          // 2. BLACK HOLE: Collapsing inward tidal streaks → blazing pinpoint Singularity!
          float inwardStreak = pow(0.5 + 0.5 * sin(r * 18.0 + time * 5.6 + foam * 5.5), 4.0);
          float sing = exp(-r * r * 110.0);
          float singHalo = exp(-r * r * 16.0);
          vec3 bhCore = vec3(0.68, 0.18, 0.11) * inwardStreak * smoothstep(0.92, 0.08, r) * stepDt * 1.1
                      + vec3(0.95, 0.38, 0.18) * singHalo * stepDt * 1.6
                      + vec3(2.2, 1.35, 0.95) * sing * stepDt * 14.0;

          return mix(bhCore, deSitter * grvDens, uTwin);
        }

        void main() {
          vec2 uv = (vUv - 0.5) * vec2(aspect, 1.0);

          vec3 ro = vec3(sin(yaw) * cos(pitch), sin(pitch), -cos(yaw) * cos(pitch)) * dist;
          ro.xy += (vec2(noise2(vec2(time * 9.0, 3.7)), noise2(vec2(1.3, time * 8.0))) - 0.5) * shake * 0.28;

          vec3 fwd = normalize(-ro);
          vec3 rgt = normalize(cross(fwd, vec3(0.0, 1.0, 0.0)));
          vec3 up = cross(rgt, fwd);
          float focal = 1.65 * min(1.0, aspect / 1.32);
          vec3 rd = normalize(fwd * focal + rgt * uv.x + up * uv.y);

          // Full exact Schwarzschild lensing in Exterior; dialed softly back in Cutaway
          // anatomical inspection view so the sliced cross-section stays undistorted & legible!
          float lensWeight = mix(1.0, 0.22, smoothstep(0.0, 1.0, uCut));
          vec3 h = cross(ro, rd);
          float h2 = dot(h, h) * lensWeight;

          // Accretion disk fades gently out during Cutaway so nothing obstructs the dark-energy core
          float diskVis = uDisk * mix(1.0, 0.10, smoothstep(0.0, 1.0, uCut));

          vec3 p = ro;
          vec3 v = rd;
          vec3 col = vec3(0.0);
          float T = 1.0;
          float boost = 1.0 + flare * 0.95;
          bool stopped = false;
          bool insideCavity = false;

          for (int i = 0; i < STEPS; i++) {
            float r2 = dot(p, p);
            float r = sqrt(r2);

            if (!insideCavity && r2 > 420.0 && dot(p, v) > 0.0) break;

            // Fine crisp steps inside cutaway cavity, adaptive geodesic steps outside
            float dt = insideCavity
              ? 0.026
              : clamp(0.052 * (r - 0.55), 0.024, 0.68);

            vec3 a = insideCavity
              ? vec3(0.0)
              : -1.5 * h2 * p / (r2 * r2 * r);

            vec3 pn = p + v * dt + 0.5 * a * dt * dt;

            // Visible infalling matter probe streak
            if (probePos.w > 0.01 && !insideCavity) {
              vec3 dp = p - probePos.xyz;
              float d2 = dot(dp, dp);
              if (d2 < 0.55) {
                col += T * vec3(1.35, 1.02, 0.68) * exp(-d2 * 26.0) * probePos.w * dt * 4.2;
              }
            }

            // Optional equatorial accretion disk crossing
            if (diskVis > 0.005 && !insideCavity && p.y * pn.y < 0.0) {
              float f = p.y / (p.y - pn.y);
              vec3 q = mix(p, pn, f);
              float rr = length(q.xz);
              if (rr > R_IN * 0.92 && rr < R_OUT) {
                float alpha;
                vec3 e = diskEmit(q, normalize(v), boost, alpha);
                col += T * e * diskVis;
                T *= 1.0 - alpha * 0.82 * diskVis;
                if (T < 0.02) { stopped = true; break; }
              }
            }

            float rn = length(pn);

            // ---- EXTERIOR BOUNDARY CROSSING ----
            if (!insideCavity && rn <= R_SHELL) {
              float frac = clamp((r - R_SHELL) / max(r - rn, 1e-4), 0.0, 1.0);
              vec3 hitP = mix(p, pn, frac);

              if (!inCut(hitP)) {
                col += T * shadeOuterShell(hitP, normalize(v));
                stopped = true;
                break;
              } else {
                // Clean entry into the sliced 3D octant cavity
                insideCavity = true;
                v = normalize(v);
                p = hitP + v * 0.008;
                continue;
              }
            }

            // ---- INSIDE THE 3D CUTAWAY CAVITY ----
            if (insideCavity) {
              bool nowCut = inCut(pn);

              // Case A: Ray slices directly into the solid shell cross-section lip
              if (!nowCut && rn >= R_INNER && rn <= R_SHELL + 0.025) {
                vec3 hitLip = mix(p, pn, 0.5);
                col += T * shadeShellLip(hitLip);
                stopped = true;
                break;
              }

              // Case B: Ray strikes the concave far inner wall of the hollow shell
              if (rn >= R_INNER && r < R_INNER && !nowCut) {
                float fIn = clamp((R_INNER - r) / max(rn - r, 1e-4), 0.0, 1.0);
                vec3 hitIn = mix(p, pn, fIn);
                col += T * shadeInnerWall(hitIn, v);
                stopped = true;
                break;
              }

              // Case C: Ray exits back out through the open wedge
              if (rn > R_SHELL && nowCut) {
                insideCavity = false;
              } else if (rn < R_INNER) {
                // Volumetric interior accumulation (repulsive de Sitter dark energy vs BH singularity)
                vec3 innerE = sampleInterior(pn, dt);
                col += T * innerE;
                T *= exp(-dt * mix(0.24, 0.52, uTwin));
                if (T < 0.03) { stopped = true; break; }
              }
            }

            v += a * dt;
            p = pn;
          }

          if (!stopped && T > 0.02) {
            col += T * sky(normalize(v));
          }

          // Subtle photon-sphere echo pulse when matter rings the Gravastar crust
          if (echo > 0.01 && uTwin > 0.05 && uCut < 0.5) {
            float apparentR = (1.55 * focal) / max(dist, 2.5);
            float phHalo = exp(-pow((length(uv) - apparentR) / (apparentR * 0.16), 2.0));
            col += vec3(0.26, 0.84, 1.02) * phHalo * echo * 0.24 * uTwin * (1.0 - uCut);
          }

          // ACES filmic tonemap
          col *= 0.88 * vec3(1.02, 0.99, 0.97);
          col = (col * (2.51 * col + 0.03)) / (col * (2.43 * col + 0.59) + 0.14);

          float vig = smoothstep(1.38, 0.36, length(vUv - 0.5) * 1.54);
          col *= mix(0.46, 1.0, vig);
          col += (hash21(vUv * vec2(913.0, 717.0) + fract(time)) - 0.5) * 0.018;

          gl_FragColor = vec4(col, 1.0);
        }
      `}),this.scene.add(new A(new H(2,2),this.material)),this.buildDeck()}_bindCanvasDrag(){const e=this.renderer.domElement;this._onDown=t=>{t.button===0&&(this._drag={x:t.clientX,y:t.clientY,yaw0:this.yawTarget,pitch0:this.pitchTarget},this._didDrag=!1)},this._onMove=t=>{if(!this._drag)return;const i=t.clientX-this._drag.x,s=t.clientY-this._drag.y;Math.hypot(i,s)>5&&(this._didDrag=!0),this._didDrag&&(this.yawTarget=this._drag.yaw0-i*.0072,this.pitchTarget=w.clamp(this._drag.pitch0+s*.0062,-1.2,1.25))},this._onUp=()=>{this._drag=null},e.addEventListener("pointerdown",this._onDown),window.addEventListener("pointermove",this._onMove,{passive:!0}),window.addEventListener("pointerup",this._onUp,{passive:!0}),window.addEventListener("pointercancel",this._onUp,{passive:!0})}buildDeck(){const e=document.createElement("style");e.textContent=`
      .grv-deck {
        position: fixed;
        right: var(--margin, 28px);
        top: 50%;
        transform: translateY(-50%);
        z-index: 55;
        width: 248px;
        padding: 18px 18px 16px;
        display: flex;
        flex-direction: column;
        gap: 13px;
        background: rgba(8, 10, 14, 0.80);
        border: 1px solid var(--line, rgba(232, 230, 225, 0.14));
        border-radius: 10px;
        font-family: var(--mono, monospace);
      }
      .grv-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
      }
      .grv-head h4 {
        margin: 0;
        font-size: 9px;
        letter-spacing: 2.5px;
        text-transform: uppercase;
        color: var(--fg-faint, rgba(232, 230, 225, 0.5));
        font-weight: 500;
      }
      .grv-badge {
        font-size: 8.5px;
        letter-spacing: 1.4px;
        text-transform: uppercase;
        color: var(--accent, #32c5d4);
      }
      .grv-group {
        display: flex;
        flex-direction: column;
        gap: 6px;
      }
      .grv-label {
        font-size: 9px;
        letter-spacing: 1.8px;
        text-transform: uppercase;
        color: var(--fg-faint, rgba(232, 230, 225, 0.5));
      }
      .grv-seg {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 6px;
      }
      .grv-btn {
        font-family: var(--mono, monospace);
        font-size: 9.5px;
        letter-spacing: 1.3px;
        text-transform: uppercase;
        padding: 8px 6px;
        cursor: pointer;
        background: rgba(255, 255, 255, 0.02);
        color: var(--fg-dim, rgba(232, 230, 225, 0.68));
        border: 1px solid var(--line, rgba(232, 230, 225, 0.14));
        border-radius: 5px;
        transition: color 0.2s ease, border-color 0.2s ease, background-color 0.2s ease;
      }
      .grv-btn:hover {
        color: var(--fg, #f1efe9);
        border-color: rgba(241, 239, 233, 0.3);
      }
      .grv-btn.on {
        color: var(--accent, #32c5d4);
        border-color: var(--accent, #32c5d4);
        background: rgba(var(--accent-rgb, 50, 197, 212), 0.10);
      }
      .grv-btn.action {
        width: 100%;
        color: var(--fg, #f1efe9);
        border-color: rgba(var(--accent-rgb, 50, 197, 212), 0.45);
        background: rgba(var(--accent-rgb, 50, 197, 212), 0.08);
      }
      .grv-btn.action:hover {
        border-color: var(--accent, #32c5d4);
        background: rgba(var(--accent-rgb, 50, 197, 212), 0.16);
      }
      .grv-layers {
        border-top: 1px solid var(--line, rgba(232, 230, 225, 0.12));
        padding-top: 12px;
        display: flex;
        flex-direction: column;
        gap: 8px;
      }
      .grv-layer {
        display: flex;
        align-items: baseline;
        gap: 8px;
        font-size: 9.5px;
        line-height: 1.4;
        color: var(--fg-dim, rgba(232, 230, 225, 0.72));
      }
      .grv-dot {
        width: 6px;
        height: 6px;
        border-radius: 50%;
        flex-shrink: 0;
        transform: translateY(-1px);
      }
      .grv-layer b {
        color: var(--fg, #f1efe9);
        font-weight: 500;
        display: block;
        font-size: 9px;
        letter-spacing: 1.2px;
        text-transform: uppercase;
      }
      @media (max-width: 760px) {
        .grv-deck {
          top: auto;
          bottom: 112px;
          right: 12px;
          left: 12px;
          width: auto;
          transform: none;
          padding: 12px 14px;
          gap: 10px;
        }
        .grv-layers { display: none; }
      }
    `,document.head.appendChild(e),this._style=e;const t=document.createElement("div");t.className="grv-deck",t.innerHTML=`
      <div class="grv-head">
        <h4>Astrophysics</h4>
        <span class="grv-badge" data-grv-badge>Mazur–Mottola</span>
      </div>
      <div class="grv-group">
        <span class="grv-label">Compact Object</span>
        <div class="grv-seg">
          <button type="button" class="grv-btn on" data-twin="1">Gravastar</button>
          <button type="button" class="grv-btn" data-twin="0">Black Hole</button>
        </div>
      </div>
      <div class="grv-group">
        <span class="grv-label">Cross-Section</span>
        <div class="grv-seg">
          <button type="button" class="grv-btn on" data-cut="0">Exterior</button>
          <button type="button" class="grv-btn" data-cut="1">Cutaway</button>
        </div>
      </div>
      <div class="grv-group">
        <span class="grv-label">Accretion Disk</span>
        <div class="grv-seg">
          <button type="button" class="grv-btn on" data-disk="0">Naked</button>
          <button type="button" class="grv-btn" data-disk="1">Feeding</button>
        </div>
      </div>
      <button type="button" class="grv-btn action" data-drop>Drop Matter Probe</button>
      <div class="grv-layers">
        <div class="grv-layer">
          <span class="grv-dot" style="background:#f2a65a"></span>
          <span><b>Exterior · r &gt; r_s</b>Schwarzschild lensing (p = 0)</span>
        </div>
        <div class="grv-layer">
          <span class="grv-dot" data-dot-shell style="background:#4be8ff"></span>
          <span data-txt-shell><b>Shell · r ≈ r_s + ε</b>Stiff condensate (p = +ρ, c_s = c)</span>
        </div>
        <div class="grv-layer">
          <span class="grv-dot" data-dot-core style="background:#a964ff"></span>
          <span data-txt-core><b>Core · r &lt; r_s</b>de Sitter dark energy (p = −ρ)</span>
        </div>
      </div>
    `,document.body.appendChild(t),this._deck=t;const i=t.querySelector("[data-grv-badge]"),s=t.querySelector("[data-dot-shell]"),a=t.querySelector("[data-txt-shell]"),o=t.querySelector("[data-dot-core]"),r=t.querySelector("[data-txt-core]"),n=t.querySelectorAll("[data-twin]"),c=t.querySelectorAll("[data-cut]"),p=t.querySelectorAll("[data-disk]"),x=()=>{const l=this.mode.twin===1;i.textContent=l?"Mazur–Mottola":"Schwarzschild",s.style.background=l?"#4be8ff":"#c44638",a.innerHTML=l?"<b>Shell · r ≈ r_s + ε</b>Stiff condensate (p = +ρ, c_s = c)":"<b>Horizon · r = r_s</b>One-way causal boundary",o.style.background=l?"#a964ff":"#ffd8a8",r.innerHTML=l?"<b>Core · r &lt; r_s</b>de Sitter dark energy (p = −ρ)":"<b>Core · r → 0</b>Gravitational singularity"};n.forEach(l=>{l.addEventListener("click",()=>{this.mode.twin=parseInt(l.dataset.twin,10),n.forEach(h=>h.classList.toggle("on",parseInt(h.dataset.twin,10)===this.mode.twin)),x(),this.mode.twin===1&&this.launchProbe()})}),c.forEach(l=>{l.addEventListener("click",()=>{this.mode.cut=parseInt(l.dataset.cut,10),c.forEach(h=>h.classList.toggle("on",parseInt(h.dataset.cut,10)===this.mode.cut)),this.mode.cut===1?(this.yawTarget=V.yaw,this.pitchTarget=V.pitch,this.distTarget=V.dist):(this.distTarget=this.mode.disk?re.dist:y.dist,this.yawTarget=y.yaw,this.pitchTarget=y.pitch)})}),p.forEach(l=>{l.addEventListener("click",()=>{this.mode.disk=parseInt(l.dataset.disk,10),p.forEach(h=>h.classList.toggle("on",parseInt(h.dataset.disk,10)===this.mode.disk)),this.mode.cut===0&&(this.distTarget=this.mode.disk?re.dist:y.dist)})}),t.querySelector("[data-drop]").addEventListener("click",()=>this.launchProbe())}launchProbe(e=null,t=null){const i=this.yaw,s=this.pitch,a=new u(-Math.sin(i)*Math.cos(s),-Math.sin(s),Math.cos(i)*Math.cos(s)).normalize(),o=new u().crossVectors(a,new u(0,1,0)).normalize(),r=new u().crossVectors(o,a).normalize();let n=(Math.random()-.5)*.9,c=(Math.random()-.5)*.7;e!==null&&t!==null&&(n=w.clamp((e/innerWidth-.5)*2.2,-.85,.85),c=w.clamp(-(t/innerHeight-.5)*1.8,-.75,.75));const p=a.clone().multiplyScalar(-1).addScaledVector(o,n*.65).addScaledVector(r,c*.65).normalize();this.mode.cut===1&&e===null&&p.set(.55+Math.random()*.3,-.35-Math.random()*.3,-.65).normalize(),this.probe.active=!0,this.probe.progress=0,this.probe.dir.copy(p)}_detonateProbe(){if(this.mode.twin===1){const e=this.impacts[this._nextImpact];e.dir.copy(this.probe.dir),e.age=0,e.strength=1,this._nextImpact=(this._nextImpact+1)%G,this.echo=1,this.flare=Math.max(this.flare,.75),this.shake=.62}else this.flare=1.35,this.shake=.72}click(e,t){this._didDrag||this.launchProbe(e,t)}wheel(e){this.distTarget=w.clamp(this.distTarget+e*.006,3.6,19.5)}update(e,t,i){const s=this.mode.cut===1?.06:.24,a=(i.x/innerWidth-.5)*s,o=-(i.y/innerHeight-.5)*(s*.45),r=1-Math.exp(-e*5.2);this.hoverOffset.x+=(a-this.hoverOffset.x)*r,this.hoverOffset.y+=(o-this.hoverOffset.y)*r,this.yaw+=(this.yawTarget-this.yaw)*r,this.pitch+=(this.pitchTarget-this.pitch)*r,this.dist+=(this.distTarget-this.dist)*r,this.uTwin+=(this.mode.twin-this.uTwin)*(1-Math.exp(-e*4.5)),this.uCut+=(this.mode.cut-this.uCut)*(1-Math.exp(-e*4)),this.uDisk+=(this.mode.disk-this.uDisk)*(1-Math.exp(-e*4)),this.flare=Math.max(0,this.flare-e*.55),this.shake=Math.max(0,this.shake-e*2.5),this.echo=Math.max(0,this.echo-e*.52),!this.reduced&&this.mode.twin===1&&(this._autoCooldown-=e,this._autoCooldown<=0&&!this.probe.active&&(this.launchProbe(),this._autoCooldown=5.2+Math.random()*3.8));const n=this.material.uniforms;if(this.probe.active)if(this.probe.progress+=e*3.6,this.probe.progress>=1)this.probe.active=!1,this._detonateProbe(),n.probePos.value.w=0;else{const c=w.lerp(3.2,1.07,this.probe.progress*this.probe.progress);n.probePos.value.set(this.probe.dir.x*c,this.probe.dir.y*c,this.probe.dir.z*c,1)}else n.probePos.value.w=0;for(let c=0;c<G;c++){const p=this.impacts[c];p.age<6&&(p.age+=e,p.strength=Math.max(0,p.strength-e*.22))}n.time.value=t,n.aspect.value=innerWidth/innerHeight,n.yaw.value=this.yaw+(this._drag?0:this.hoverOffset.x),n.pitch.value=w.clamp(this.pitch+(this._drag?0:this.hoverOffset.y),-1.25,1.25),n.dist.value=this.dist,n.uTwin.value=this.uTwin,n.uCut.value=this.uCut,n.uDisk.value=this.uDisk,n.flare.value=this.flare,n.shake.value=this.shake,n.echo.value=this.echo,n.imp0.value.set(this.impacts[0].dir.x,this.impacts[0].dir.y,this.impacts[0].dir.z,this.impacts[0].age),n.imp1.value.set(this.impacts[1].dir.x,this.impacts[1].dir.y,this.impacts[1].dir.z,this.impacts[1].age),n.imp2.value.set(this.impacts[2].dir.x,this.impacts[2].dir.y,this.impacts[2].dir.z,this.impacts[2].age),n.impStr.value.set(this.impacts[0].strength,this.impacts[1].strength,this.impacts[2].strength),this.renderer.render(this.scene,this.camera)}resize(e,t){this.renderer.setSize(e,t)}dispose(){var t,i;const e=this.renderer.domElement;e.removeEventListener("pointerdown",this._onDown),window.removeEventListener("pointermove",this._onMove),window.removeEventListener("pointerup",this._onUp),window.removeEventListener("pointercancel",this._onUp),this.material.dispose(),this.renderer.dispose(),e.remove(),(t=this._deck)==null||t.remove(),(i=this._style)==null||i.remove()}}const E=3,Y=4;class ye{constructor(e,t){this.reduced=t.reducedMotion,this.isMobile=t.isMobile,this.renderer=new q({antialias:!1,powerPreference:"high-performance"}),this.renderer.setSize(innerWidth,innerHeight),this.renderer.setPixelRatio(Math.min(devicePixelRatio,t.isMobile?1:1.35)),e.appendChild(this.renderer.domElement),this.camera=new W(-1,1,1,-1,0,1),this.scene=new L,this.mag=new u(.25,.15,1.85),this.magTarget=new u(.25,.15,1.85),this.magZ=1.85,this.charge=0,this.pulse=0,this.pins=Array.from({length:E},()=>new S(0,0,0,0)),this.pinCount=0,this._nextPin=0,this.drops=Array.from({length:Y},(s,a)=>{const o=a/Y*Math.PI*2;return{pos:new u(Math.cos(o)*.55,Math.sin(o)*.55,.15),vel:new u,radius:.24+a%2*.06,phase:a*1.7+.5}}),this.params={field:.78,density:.62,visc:.3,mode:0,finish:0},this._modeSmooth=0;const i=t.isMobile?84:132;this.material=new m({uniforms:{time:{value:0},aspect:{value:innerWidth/innerHeight},uMag:{value:this.mag},uCharge:{value:0},uPulse:{value:0},uField:{value:this.params.field},uDensity:{value:this.params.density},uVisc:{value:this.params.visc},uMode:{value:0},uFinish:{value:0},uPin0:{value:this.pins[0]},uPin1:{value:this.pins[1]},uPin2:{value:this.pins[2]},uDrop0:{value:new S(0,0,0,.25)},uDrop1:{value:new S(0,0,0,.28)},uDrop2:{value:new S(0,0,0,.24)},uDrop3:{value:new S(0,0,0,.26)}},vertexShader:"varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position, 1.0); }",fragmentShader:`
        precision highp float;

        uniform float time, aspect, uCharge, uPulse;
        uniform vec3 uMag;
        uniform float uField, uDensity, uVisc;
        uniform int uMode, uFinish;
        uniform vec4 uPin0, uPin1, uPin2;
        uniform vec4 uDrop0, uDrop1, uDrop2, uDrop3;

        varying vec2 vUv;

        #define STEPS ${i}

        float hash31(vec3 p) {
          p = fract(p * 0.3183099 + 0.1);
          p *= 17.0;
          return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
        }

        // Smooth polynomial min for glossy liquid surface-tension bridges
        float smin(float a, float b, float k) {
          float h = max(k - abs(a - b), 0.0) / k;
          return min(a, b) - h * h * h * k * (1.0 / 6.0);
        }

        // Clean 3D hexagonal/icosahedral interference pattern for crisp Rosensweig cones
        float rosenPeaks(vec3 dir, float freq, float drift) {
          vec3 q = dir * freq;
          // 4 non-orthogonal wave axes -> isotropic hexagonal spike packing
          float w1 = cos(q.x + drift) * cos(q.y - drift * 0.7) * cos(q.z + drift * 0.5);
          float w2 = cos(dot(q, vec3(0.577, 0.577, 0.577)) - drift * 0.6)
                   * cos(dot(q, vec3(-0.577, 0.577, 0.577)) + drift * 0.4)
                   * cos(dot(q, vec3(0.577, -0.577, 0.577)));
          float h = 0.5 + 0.34 * w1 + 0.26 * w2;
          return clamp(h, 0.0, 1.0);
        }

        // Magnetic influence weight from a single pole at polePos
        float poleFlux(vec3 p, vec3 dir, vec3 polePos, float strength, out float prox) {
          vec3 toPole = polePos - p;
          float d = length(toPole);
          vec3 pDir = polePos / max(length(polePos), 1e-4);
          float align = dot(dir, pDir);
          prox = exp(-d * d * 0.38);
          return smoothstep(-0.18, 0.96, align) * (0.45 + 0.95 * prox) * strength;
        }

        float map(vec3 p) {
          float r = length(p);
          vec3 dir = p / max(r, 1e-4);

          float prox0;
          float fCursor = poleFlux(p, dir, uMag, 1.0 + uCharge * 1.15, prox0);

          float p1, p2, p3;
          float fPins = 0.0;
          if (uPin0.w > 0.01) fPins = max(fPins, poleFlux(p, dir, uPin0.xyz, uPin0.w * 1.15, p1));
          if (uPin1.w > 0.01) fPins = max(fPins, poleFlux(p, dir, uPin1.xyz, uPin1.w * 1.15, p2));
          if (uPin2.w > 0.01) fPins = max(fPins, poleFlux(p, dir, uPin2.xyz, uPin2.w * 1.15, p3));

          float freq = mix(5.5, 13.5, uDensity);
          float sharp = mix(2.2, 4.8, 1.0 - uVisc);
          float drift = time * (uMode == 2 ? 1.4 : 0.35);

          float peaks = pow(rosenPeaks(dir, freq, drift), sharp);

          // Main liquid body radius (leans slightly toward the strongest magnetic pole)
          float baseR = 0.96;
          float disp = 0.0;

          if (uMode == 0) {
            // ATTRACT: mirror-smooth where field is calm, razor Rosensweig crowns under magnets!
            float flux = clamp(max(fCursor, fPins), 0.0, 1.8);
            float crown = pow(clamp(flux, 0.0, 1.6), 1.35);
            disp = (0.14 * crown + 0.62 * peaks * crown) * uField;
            // Extra liquid spire pull right under the cursor magnet
            vec3 magDir = normalize(uMag);
            float spire = pow(max(dot(dir, magDir), 0.0), 8.0) * (0.16 + uCharge * 0.42) * uField;
            disp += spire;
          } else if (uMode == 1) {
            // REPEL: diamagnetic crater carved cleanly into the liquid chrome + capillary ripples
            vec3 magDir = normalize(uMag);
            float ang = acos(clamp(dot(dir, magDir), -1.0, 1.0));
            float crater = -exp(-ang * ang * 3.8) * (0.34 + uCharge * 0.24) * uField;
            float rimWave = sin(ang * 14.0 - time * 7.5) * exp(-ang * 1.6) * 0.065 * uField;
            // Pinned poles still attract cleanly while cursor carves!
            float pinSpikes = 0.55 * peaks * clamp(fPins, 0.0, 1.4) * uField;
            disp = crater + rimWave + pinSpikes;
          } else {
            // AC COIL: harmonic resonant ferrofluid blooms pulsing across the entire sculpture
            vec3 magDir = normalize(uMag);
            float align = dot(dir, magDir);
            float harmonic = 0.5 + 0.5 * sin(align * 7.5 - time * 5.2);
            float waveMask = (0.38 + 0.62 * harmonic) * (0.65 + 0.55 * clamp(max(fCursor, fPins), 0.0, 1.4));
            disp = (0.08 * harmonic + 0.64 * peaks * waveMask) * uField;
          }

          // Radial electromagnetic shockwave pulse (Space / Pulse button)
          if (uPulse > 0.005) {
            float wave = sin(r * 16.0 - (1.0 - uPulse) * 14.0) * uPulse;
            disp += (0.12 * peaks + 0.05 * wave) * uPulse;
          }

          float dMain = r - baseR - disp;

          // Smooth-minimum merge with the 4 spring-physics satellite chrome droplets!
          float k = mix(0.28, 0.52, uVisc);
          float d = dMain;
          float d0 = length(p - uDrop0.xyz) - uDrop0.w - peaks * 0.09 * uField;
          float d1 = length(p - uDrop1.xyz) - uDrop1.w - peaks * 0.09 * uField;
          float d2 = length(p - uDrop2.xyz) - uDrop2.w - peaks * 0.09 * uField;
          float d3 = length(p - uDrop3.xyz) - uDrop3.w - peaks * 0.09 * uField;
          d = smin(d, d0, k);
          d = smin(d, d1, k);
          d = smin(d, d2, k);
          d = smin(d, d3, k);

          return d * 0.52;
        }

        vec3 calcN(vec3 p) {
          vec2 e = vec2(0.0018, -0.0018);
          return normalize(
            e.xyy * map(p + e.xyy) + e.yyx * map(p + e.yyx) +
            e.yxy * map(p + e.yxy) + e.xxx * map(p + e.xxx)
          );
        }

        // Studio macro light-box reflections (clean architectural softbox strips)
        vec3 env(vec3 d) {
          float y = d.y * 0.5 + 0.5;
          vec3 col = mix(vec3(0.010, 0.012, 0.018), vec3(0.065, 0.075, 0.105), smoothstep(-0.1, 1.0, y));

          // Overhead primary studio strip light
          vec3 key = normalize(vec3(0.38, 0.84, 0.38));
          col += vec3(1.0, 0.97, 0.90) * smoothstep(0.68, 0.99, dot(d, key)) * 1.9;
          col += vec3(1.0, 0.99, 0.96) * pow(max(dot(d, key), 0.0), 72.0) * 3.4;

          // Sleek horizontal softbox horizon band (classic chrome product shot)
          col += vec3(0.74, 0.84, 0.96) * smoothstep(0.09, 0.0, abs(d.y - 0.06)) * 0.65;

          // Cool cyan-blue rim strip on back-left
          vec3 rim = normalize(vec3(-0.72, 0.22, -0.65));
          col += vec3(0.24, 0.68, 0.88) * pow(max(dot(d, rim), 0.0), 4.5) * 1.15;

          // Subtle warm bounce from bottom-right
          vec3 bounce = normalize(vec3(0.65, -0.45, 0.5));
          col += vec3(0.55, 0.36, 0.22) * pow(max(dot(d, bounce), 0.0), 5.0) * 0.45;
          return col;
        }

        // Subtle 3D glowing pole indicator ring in ray space
        vec3 poleAura(vec3 ro, vec3 rd, vec3 polePos, vec3 tint, float boost) {
          vec3 oc = polePos - ro;
          float tClose = max(0.0, dot(oc, rd));
          vec3 closest = ro + rd * tClose;
          float d = length(closest - polePos);
          float ring = exp(-pow((d - 0.11) / 0.016, 2.0)) * 0.55 + exp(-d * d * 180.0) * 0.65;
          return tint * ring * boost;
        }

        void main() {
          vec2 uv = (vUv - 0.5) * vec2(aspect, 1.0);

          // Slight dynamic camera drift following magnet for lush 3D parallax
          vec3 ro = vec3(uMag.x * 0.18, 0.28 + uMag.y * 0.14, 4.75);
          vec3 ta = vec3(0.0, 0.0, 0.0);
          vec3 f = normalize(ta - ro);
          vec3 rt = normalize(cross(f, vec3(0.0, 1.0, 0.0)));
          vec3 uu = cross(rt, f);
          float focal = 1.72 * min(1.0, aspect / 1.35);
          vec3 rd = normalize(uv.x * rt + uv.y * uu + focal * f);

          float t = 0.0;
          bool hit = false;
          vec3 p = ro;
          for (int i = 0; i < STEPS; i++) {
            p = ro + rd * t;
            float d = map(p);
            if (d < 0.0012) { hit = true; break; }
            t += d;
            if (t > 8.2) break;
          }

          vec3 col;
          if (hit) {
            vec3 n = calcN(p);
            vec3 view = -rd;
            float ndotv = max(dot(n, view), 0.0);
            float fres = pow(1.0 - ndotv, 4.2);
            vec3 refl = reflect(rd, n);
            vec3 reflC = env(refl);

            vec3 key = normalize(vec3(0.45, 0.86, 0.36));
            float spec = pow(max(dot(refl, key), 0.0), 56.0);

            if (uFinish == 0) {
              // 0: OBSIDIAN CHROME — deep liquid black mirror
              col = vec3(0.010, 0.012, 0.015) + reflC * (0.28 + 0.72 * fres);
              col += vec3(1.0, 0.98, 0.94) * spec * 1.9;
              // Subtle cyan rim kiss when charging SURGE
              col += vec3(0.20, 0.78, 0.86) * fres * uCharge * 0.45;
            } else if (uFinish == 1) {
              // 1: BISMUTH OIL — rich thin-film iridescent interference
              vec3 irid = 0.5 + 0.5 * cos(6.28318 * (fres * 2.8 + dot(n, vec3(0.4, 0.6, 0.2)) * 0.45 + vec3(0.0, 0.33, 0.67)));
              col = vec3(0.012) + reflC * 0.26 + irid * (0.26 + 0.78 * fres);
              col += vec3(1.0, 0.96, 0.92) * spec * 1.5;
            } else if (uFinish == 2) {
              // 2: LIQUID GOLD — molten 24k metallic fluid
              vec3 goldTint = vec3(1.02, 0.78, 0.34);
              col = vec3(0.04, 0.025, 0.008) + reflC * goldTint * (0.42 + 0.65 * fres);
              col += vec3(1.15, 0.96, 0.62) * spec * 2.1;
            } else {
              // 3: PLASMA COBALT — deep anodized sapphire-cyan metal
              vec3 cobalt = vec3(0.24, 0.68, 1.05);
              col = vec3(0.008, 0.018, 0.036) + reflC * cobalt * (0.34 + 0.72 * fres);
              col += vec3(0.65, 0.95, 1.15) * spec * 1.9;
            }

            // Subtle depth AO darkening in deep troughs between spikes
            float ao = smoothstep(0.86, 1.28, length(p));
            col *= mix(0.68, 1.08, ao);
          } else {
            // Calm dark obsidian studio backdrop with gentle overhead vignette
            float y = rd.y * 0.5 + 0.5;
            col = mix(vec3(0.010, 0.013, 0.020), vec3(0.042, 0.052, 0.074), smoothstep(-0.2, 1.0, y));
            col *= smoothstep(1.55, 0.22, length(vUv - 0.5) * 1.42);
          }

          // Render crisp 3D halos at pinned magnet poles (and faint cursor aura when surging!)
          vec3 poleTint = uMode == 1 ? vec3(0.92, 0.36, 0.24) : vec3(0.24, 0.82, 0.92);
          if (uCharge > 0.04) {
            col += poleAura(ro, rd, uMag, poleTint, uCharge * 0.55);
          }
          if (uPin0.w > 0.01) col += poleAura(ro, rd, uPin0.xyz, vec3(0.28, 0.86, 0.94), 0.75);
          if (uPin1.w > 0.01) col += poleAura(ro, rd, uPin1.xyz, vec3(0.28, 0.86, 0.94), 0.75);
          if (uPin2.w > 0.01) col += poleAura(ro, rd, uPin2.xyz, vec3(0.28, 0.86, 0.94), 0.75);

          // ACES filmic tonemap
          col *= 1.02;
          col = (col * (2.51 * col + 0.03)) / (col * (2.43 * col + 0.59) + 0.14);

          float vig = smoothstep(1.38, 0.36, length(vUv - 0.5) * 1.54);
          col *= mix(0.50, 1.0, vig);
          col += (hash31(vec3(vUv * vec2(913.0, 717.0), fract(time))) - 0.5) * 0.018;

          gl_FragColor = vec4(col, 1.0);
        }
      `}),this.scene.add(new A(new H(2,2),this.material)),this._bindShortcuts(),this.buildDeck()}_bindShortcuts(){this._canvasDown=!1,this._onDown=e=>{e.button===0&&(this._canvasDown=!0)},this._onUp=()=>{this._canvasDown=!1},this.renderer.domElement.addEventListener("pointerdown",this._onDown),window.addEventListener("pointerup",this._onUp,{passive:!0}),window.addEventListener("pointercancel",this._onUp,{passive:!0}),this._onContext=e=>{e.target.closest(".ferro-deck, #lab-tabs, .frame-nav")||(e.preventDefault(),this.setMode((this.params.mode+1)%3))},this._onKey=e=>{var i,s;if((s=(i=e.target).closest)!=null&&s.call(i,"input, textarea, select"))return;const t=e.key.toLowerCase();t==="p"?this.pinCurrentMagnet():t==="c"?this.clearPins():t==="r"?this.setMode((this.params.mode+1)%3):e.code==="Space"&&(e.preventDefault(),this.triggerPulse())},this.renderer.domElement.addEventListener("contextmenu",this._onContext),window.addEventListener("keydown",this._onKey)}pinCurrentMagnet(){const e=this.mag.clone(),t=e.length();t<1.35?e.normalize().multiplyScalar(1.55):t>2.45&&e.normalize().multiplyScalar(2.25),this.pins[this._nextPin].set(e.x,e.y,e.z,1),this._nextPin=(this._nextPin+1)%E,this.pinCount=Math.min(E,this.pinCount+1),this.pulse=Math.max(this.pulse,.55),this._syncPinLabel()}clearPins(){for(let e=0;e<E;e++)this.pins[e].set(0,0,0,0);this.pinCount=0,this._nextPin=0,this._syncPinLabel()}triggerPulse(){this.pulse=1;for(const e of this.drops){const t=e.pos.clone().normalize();e.vel.addScaledVector(t,2.4)}}setMode(e){var t;this.params.mode=e,(t=this._modeBtns)==null||t.forEach(i=>i.classList.toggle("on",parseInt(i.dataset.mode,10)===e))}setFinish(e){var t;this.params.finish=e,(t=this._finishBtns)==null||t.forEach(i=>i.classList.toggle("on",parseInt(i.dataset.finish,10)===e))}_syncPinLabel(){this._clearBtn&&(this._clearBtn.textContent=`Clear (${this.pinCount}/${E})`,this._clearBtn.disabled=this.pinCount===0)}buildDeck(){const e=document.createElement("style");e.textContent=`
      .ferro-deck {
        position: fixed;
        right: var(--margin, 28px);
        top: 50%;
        transform: translateY(-50%);
        z-index: 60;
        width: 248px;
        padding: 18px 18px 16px;
        display: flex;
        flex-direction: column;
        gap: 13px;
        background: rgba(8, 10, 14, 0.80);
        border: 1px solid var(--line, rgba(232, 230, 225, 0.14));
        border-radius: 10px;
        font-family: var(--mono, monospace);
        transition: opacity 0.35s ease, transform 0.35s cubic-bezier(0.2, 0.8, 0.2, 1);
      }
      .ferro-deck.collapsed {
        opacity: 0;
        pointer-events: none;
        transform: translate(20px, -50%);
      }
      .ferro-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
      }
      .ferro-head h4 {
        margin: 0;
        font-size: 9px;
        letter-spacing: 2.5px;
        text-transform: uppercase;
        color: var(--fg-faint, rgba(232, 230, 225, 0.5));
        font-weight: 500;
      }
      .ferro-toggle {
        font-family: var(--mono, monospace);
        font-size: 9px;
        letter-spacing: 1.5px;
        text-transform: uppercase;
        background: none;
        border: none;
        color: var(--fg-faint);
        cursor: pointer;
        padding: 2px 4px;
      }
      .ferro-toggle:hover { color: var(--fg); }
      .ferro-pill {
        position: fixed;
        right: var(--margin, 28px);
        top: 50%;
        transform: translateY(-50%);
        z-index: 59;
        font-family: var(--mono, monospace);
        font-size: 9.5px;
        letter-spacing: 2px;
        text-transform: uppercase;
        padding: 9px 12px;
        background: rgba(8, 10, 14, 0.82);
        border: 1px solid var(--line, rgba(232, 230, 225, 0.16));
        border-radius: 6px;
        color: var(--fg-dim);
        cursor: pointer;
        opacity: 0;
        pointer-events: none;
        transition: opacity 0.3s ease, color 0.2s ease, border-color 0.2s ease;
      }
      .ferro-pill.show { opacity: 1; pointer-events: auto; }
      .ferro-pill:hover { color: var(--accent); border-color: var(--accent); }
      .ferro-row { display: flex; flex-direction: column; gap: 6px; }
      .ferro-row label {
        display: flex;
        justify-content: space-between;
        font-size: 9.5px;
        letter-spacing: 1.8px;
        text-transform: uppercase;
        color: var(--fg-dim, rgba(232, 230, 225, 0.65));
      }
      .ferro-row label span { color: var(--accent); font-variant-numeric: tabular-nums; }
      .ferro-deck input[type=range] {
        -webkit-appearance: none;
        appearance: none;
        width: 100%;
        height: 2px;
        background: rgba(232, 230, 225, 0.18);
        outline: none;
        border-radius: 2px;
        margin: 2px 0;
      }
      .ferro-deck input[type=range]::-webkit-slider-thumb {
        -webkit-appearance: none;
        width: 12px;
        height: 12px;
        border-radius: 50%;
        background: var(--accent);
        cursor: pointer;
        border: 2px solid #080a0e;
      }
      .ferro-deck input[type=range]::-moz-range-thumb {
        width: 12px;
        height: 12px;
        border-radius: 50%;
        background: var(--accent);
        cursor: pointer;
        border: 2px solid #080a0e;
      }
      .ferro-grid3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 5px; }
      .ferro-grid2 { display: grid; grid-template-columns: repeat(2, 1fr); gap: 5px; }
      .ferro-btn {
        font-family: var(--mono, monospace);
        font-size: 9px;
        letter-spacing: 1.2px;
        text-transform: uppercase;
        padding: 7px 4px;
        cursor: pointer;
        background: rgba(255, 255, 255, 0.02);
        color: var(--fg-dim, rgba(232, 230, 225, 0.62));
        border: 1px solid var(--line, rgba(232, 230, 225, 0.14));
        border-radius: 4px;
        transition: color 0.2s, border-color 0.2s, background-color 0.2s, opacity 0.2s;
      }
      .ferro-btn:hover:not(:disabled) {
        color: var(--fg);
        border-color: rgba(241, 239, 233, 0.3);
      }
      .ferro-btn.on {
        color: var(--accent);
        border-color: var(--accent);
        background: rgba(var(--accent-rgb, 50, 197, 212), 0.10);
      }
      .ferro-btn:disabled { opacity: 0.35; cursor: default; }
      @media (max-width: 760px) {
        .ferro-deck {
          top: auto;
          bottom: 112px;
          right: 12px;
          left: 12px;
          width: auto;
          transform: none;
          padding: 12px 14px;
          gap: 10px;
        }
        .ferro-deck.collapsed { transform: translateY(16px); }
        .ferro-pill { top: auto; bottom: 116px; right: 14px; transform: none; }
      }
    `,document.head.appendChild(e),this._style=e;const t=document.createElement("div");t.className="ferro-deck",this.isMobile&&t.classList.add("collapsed"),t.innerHTML=`
      <div class="ferro-head">
        <h4>Magnetic Deck</h4>
        <button type="button" class="ferro-toggle" data-hide>Hide</button>
      </div>
      <div class="ferro-row">
        <label>Field Mode</label>
        <div class="ferro-grid3">
          <button type="button" class="ferro-btn on" data-mode="0">Attract</button>
          <button type="button" class="ferro-btn" data-mode="1">Repel</button>
          <button type="button" class="ferro-btn" data-mode="2">AC Coil</button>
        </div>
      </div>
      <div class="ferro-row">
        <label>Magnetic Poles</label>
        <div class="ferro-grid3">
          <button type="button" class="ferro-btn" data-pin>Pin (P)</button>
          <button type="button" class="ferro-btn" data-clear disabled>Clear (0/3)</button>
          <button type="button" class="ferro-btn" data-pulse>Pulse</button>
        </div>
      </div>
      <div class="ferro-row"><label>Field <span data-v="field"></span></label>
        <input type="range" min="0.1" max="1.2" step="0.01" data-k="field"></div>
      <div class="ferro-row"><label>Spikes <span data-v="density"></span></label>
        <input type="range" min="0" max="1" step="0.01" data-k="density"></div>
      <div class="ferro-row"><label>Viscosity <span data-v="visc"></span></label>
        <input type="range" min="0.05" max="0.95" step="0.01" data-k="visc"></div>
      <div class="ferro-row">
        <label>Finish</label>
        <div class="ferro-grid2">
          <button type="button" class="ferro-btn on" data-finish="0">Chrome</button>
          <button type="button" class="ferro-btn" data-finish="1">Bismuth</button>
          <button type="button" class="ferro-btn" data-finish="2">Gold</button>
          <button type="button" class="ferro-btn" data-finish="3">Cobalt</button>
        </div>
      </div>
    `,document.body.appendChild(t),this._deck=t;const i=document.createElement("button");i.type="button",i.className="ferro-pill"+(this.isMobile?" show":""),i.textContent="Deck",document.body.appendChild(i),this._pill=i,t.querySelector("[data-hide]").addEventListener("click",()=>{t.classList.add("collapsed"),i.classList.add("show")}),i.addEventListener("click",()=>{t.classList.remove("collapsed"),i.classList.remove("show")});const s=(a,o)=>a==="field"?`${Math.round(o/1.2*100)}%`:`${Math.round(o*100)}%`;t.querySelectorAll("input[type=range]").forEach(a=>{const o=a.dataset.k;a.value=this.params[o],t.querySelector(`[data-v="${o}"]`).textContent=s(o,this.params[o]),a.addEventListener("input",()=>{this.params[o]=parseFloat(a.value),t.querySelector(`[data-v="${o}"]`).textContent=s(o,this.params[o])})}),this._modeBtns=t.querySelectorAll("[data-mode]"),this._modeBtns.forEach(a=>a.addEventListener("click",()=>this.setMode(parseInt(a.dataset.mode,10)))),this._finishBtns=t.querySelectorAll("[data-finish]"),this._finishBtns.forEach(a=>a.addEventListener("click",()=>this.setFinish(parseInt(a.dataset.finish,10)))),this._clearBtn=t.querySelector("[data-clear]"),t.querySelector("[data-pin]").addEventListener("click",()=>this.pinCurrentMagnet()),this._clearBtn.addEventListener("click",()=>this.clearPins()),t.querySelector("[data-pulse]").addEventListener("click",()=>this.triggerPulse())}_updateDroplets(e,t){const i=this.params.mode,s=Math.exp(-e*(2.6+this.params.visc*5.2)),a=(2.8+this.charge*5.2)*this.params.field;for(let o=0;o<Y;o++){const r=this.drops[o],n=t*.45+r.phase,c=Math.cos(n)*.42,p=Math.sin(n*1.15)*.42,x=Math.sin(n*.8)*.25;r.vel.x+=(c-r.pos.x)*4.4*e,r.vel.y+=(p-r.pos.y)*4.4*e,r.vel.z+=(x-r.pos.z)*4.4*e;const l=this.mag.x-r.pos.x,h=this.mag.y-r.pos.y,d=this.mag.z-r.pos.z,k=1/(l*l+h*h+d*d+.55);if(i===1){const v=a*1.15*k;r.vel.x-=l*v*e,r.vel.y-=h*v*e,r.vel.z-=d*v*e}else{const v=a*(o===0?1.05:.72)*k;r.vel.x+=l*v*e,r.vel.y+=h*v*e,r.vel.z+=d*v*e}for(let v=0;v<E;v++){const T=this.pins[v];if(T.w<.01)continue;const M=T.x-r.pos.x,b=T.y-r.pos.y,C=T.z-r.pos.z,N=1/(M*M+b*b+C*C+.6),_=3.2*this.params.field*N;r.vel.x+=M*_*e,r.vel.y+=b*_*e,r.vel.z+=C*_*e}r.vel.multiplyScalar(s),r.pos.addScaledVector(r.vel,e);const R=r.pos.length();R>1.75&&(r.pos.multiplyScalar(1.75/R),r.vel.multiplyScalar(.6))}}click(){this.pulse=Math.max(this.pulse,.55)}wheel(e){this.magZ=w.clamp(this.magZ+e*.0014,1.15,3.1)}update(e,t,i){const s=innerWidth/innerHeight;this.magTarget.set(w.clamp((i.x/innerWidth-.5)*s*2.5,-2.3,2.3),w.clamp(-(i.y/innerHeight-.5)*2.5,-1.9,1.9),this.magZ);const a=1-Math.exp(-e/(.045+this.params.visc*.24));this.mag.lerp(this.magTarget,a);const o=this._canvasDown;this.charge+=((o?1:0)-this.charge)*(1-Math.exp(-e*(o?7:4.5))),this.pulse=Math.max(0,this.pulse-e*1.45),this._updateDroplets(e,t);const r=this.material.uniforms;r.time.value=t,r.aspect.value=s,r.uCharge.value=this.charge,r.uPulse.value=this.pulse,r.uField.value=this.params.field,r.uDensity.value=this.params.density,r.uVisc.value=this.params.visc,r.uMode.value=this.params.mode,r.uFinish.value=this.params.finish,r.uDrop0.value.set(this.drops[0].pos.x,this.drops[0].pos.y,this.drops[0].pos.z,this.drops[0].radius),r.uDrop1.value.set(this.drops[1].pos.x,this.drops[1].pos.y,this.drops[1].pos.z,this.drops[1].radius),r.uDrop2.value.set(this.drops[2].pos.x,this.drops[2].pos.y,this.drops[2].pos.z,this.drops[2].radius),r.uDrop3.value.set(this.drops[3].pos.x,this.drops[3].pos.y,this.drops[3].pos.z,this.drops[3].radius),this.renderer.render(this.scene,this.camera)}resize(e,t){this.renderer.setSize(e,t)}dispose(){var e,t,i;this.renderer.domElement.removeEventListener("pointerdown",this._onDown),window.removeEventListener("pointerup",this._onUp),window.removeEventListener("pointercancel",this._onUp),this.renderer.domElement.removeEventListener("contextmenu",this._onContext),window.removeEventListener("keydown",this._onKey),this.material.dispose(),this.renderer.dispose(),this.renderer.domElement.remove(),(e=this._deck)==null||e.remove(),(t=this._pill)==null||t.remove(),(i=this._style)==null||i.remove()}}const F=[{id:"embers",label:"01 · Embers",Cls:fe,hint:"Move to scatter the embers: they remember the words"},{id:"ink",label:"02 · Ink",Cls:ge,hint:"Drag luminous ink through black water: click for a pulse"},{id:"lattice",label:"03 · Lattice",Cls:xe,hint:"The wall bends around your cursor: scroll to change the phrase"},{id:"gravastar",label:"04 · Gravastar",Cls:be,hint:"Drag to orbit 360° · Scroll to zoom in · Click to drop matter onto the stiff shell · Open Cutaway for the dark-energy core"},{id:"ferrofluid",label:"05 · Ferrofluid",Cls:ye,hint:"Hold to surge & pull tendrils · Press P to pin magnets · Right-click to switch Attract / Repel / AC Coil · Scroll for depth"}];class we{constructor(){this.host=document.getElementById("stage"),this.hintEl=document.getElementById("lab-hint"),this.current=null,this.index=-1,this.pointer={x:innerWidth/2,y:innerHeight/2,px:innerWidth/2,py:innerHeight/2,down:!1},this.lastTime=performance.now(),new he,this.buildTabs(),this.bindInput(),this.select(0),requestAnimationFrame(this.loop.bind(this))}buildTabs(){const e=document.getElementById("lab-tabs");this.tabs=F.map((t,i)=>{const s=document.createElement("button");return s.textContent=t.label,s.setAttribute("role","tab"),s.setAttribute("aria-selected","false"),s.tabIndex=-1,s.addEventListener("click",()=>this.select(i)),e.appendChild(s),s})}bindInput(){const e=(i,s)=>{this.pointer.x=i,this.pointer.y=s};window.addEventListener("mousemove",i=>e(i.clientX,i.clientY),{passive:!0}),window.addEventListener("mousedown",()=>{this.pointer.down=!0}),window.addEventListener("mouseup",()=>{this.pointer.down=!1}),window.addEventListener("touchstart",i=>{this.pointer.down=!0,e(i.touches[0].clientX,i.touches[0].clientY),this.pointer.px=this.pointer.x,this.pointer.py=this.pointer.y},{passive:!0}),window.addEventListener("touchmove",i=>e(i.touches[0].clientX,i.touches[0].clientY),{passive:!0}),window.addEventListener("touchend",()=>{this.pointer.down=!1});let t=null;this.host.addEventListener("touchstart",i=>{const s=i.touches[0];t=i.touches.length===1?{x:s.clientX,y:s.clientY,at:performance.now()}:null},{passive:!0}),this.host.addEventListener("touchend",i=>{if(!t)return;const s=i.changedTouches[0],a=s.clientX-t.x,o=s.clientY-t.y,r=performance.now()-t.at<450;t=null,r&&Math.abs(a)>70&&Math.abs(a)>Math.abs(o)*1.5&&this.step(a<0?1:-1)},{passive:!0}),window.addEventListener("keydown",i=>{var s,a;i.key!=="ArrowRight"&&i.key!=="ArrowLeft"||(a=(s=i.target).closest)!=null&&a.call(s,"input, select, textarea, [contenteditable]")||(this.step(i.key==="ArrowRight"?1:-1),this.tabs.includes(document.activeElement)&&this.tabs[this.index].focus({preventScroll:!0}))}),window.addEventListener("resize",()=>{var i;(i=this.current)==null||i.resize(innerWidth,innerHeight)}),window.addEventListener("wheel",i=>{var s,a;(a=(s=this.current)==null?void 0:s.wheel)==null||a.call(s,i.deltaY)},{passive:!0}),window.addEventListener("click",i=>{var s,a;i.target.closest("#lab-tabs, .frame-nav, .ferro-deck, .grv-deck, button, a, input, select, textarea, label")||(a=(s=this.current)==null?void 0:s.click)==null||a.call(s,i.clientX,i.clientY)})}step(e){this.select((this.index+e+F.length)%F.length)}revealTab(e){const t=e.parentElement;if(t.scrollWidth<=t.clientWidth)return;const i=t.getBoundingClientRect(),s=e.getBoundingClientRect();t.scrollTo({left:t.scrollLeft+s.left-i.left-(i.width-s.width)/2,behavior:j.reducedMotion?"auto":"smooth"})}select(e){if(e===this.index)return;this.index=e,this.tabs.forEach((i,s)=>{const a=s===e;i.classList.toggle("active",a),i.setAttribute("aria-selected",String(a)),i.tabIndex=a?0:-1}),this.revealTab(this.tabs[e]),this.current&&(this.current.dispose(),this.current=null),this.host.innerHTML="";const t=F[e];this.hintEl.textContent=t.hint,this.current=new t.Cls(this.host,j)}loop(e){requestAnimationFrame(this.loop.bind(this));const t=Math.min(.05,(e-this.lastTime)/1e3);this.lastTime=e,this.current&&this.current.update(t,e/1e3,this.pointer),this.pointer.px=this.pointer.x,this.pointer.py=this.pointer.y}}function ae(){var f;if(!de()){(f=document.getElementById("webgl-fallback"))==null||f.classList.add("visible");return}new we}document.readyState==="loading"?document.addEventListener("DOMContentLoaded",ae):ae();
