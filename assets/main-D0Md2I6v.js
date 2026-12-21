var Dt=Object.defineProperty;var Nt=(h,t,e)=>t in h?Dt(h,t,{enumerable:!0,configurable:!0,writable:!0,value:e}):h[t]=e;var ht=(h,t,e)=>Nt(h,typeof t!="symbol"?t+"":t,e);import"./modulepreload-polyfill-B5Qt9EMX.js";/* empty css            *//* empty css            *//* empty css            */import{L as Q,C as _t,T as Ht}from"./Cursor-5vYlY7pF.js";import{C,V as u,G as R,I as st,B as J,a as D,S as B,U as $t,M as b,L as I,E as U,b as q,c as dt,d as Et,e as kt,P as ct,f as Ut,g as qt,A as L,h as Lt,F as zt,i as Kt,D as Ot,j as mt,k as G,l as Rt,m as Yt,n as O,T as at,o as jt,p as ut,q as ft,r as pt,R as tt,s as et,t as ot,Q as Zt,O as gt,u as Xt,v as Qt,W as Jt,w as te,x as ee}from"./three-core-Dd_aXLBX.js";import{g as N}from"./gsap-core-C8pce-KX.js";import{S as oe,T as ie}from"./TextScramble-DloupxSv.js";import{A as y,a as se}from"./AudioManager-mQFo0rjB.js";import{q as x,i as ae}from"./Quality-TTk3dsl2.js";import{P as ne}from"./PostProcessing-BoOXD-Zc.js";const nt={uniforms:{time:{value:0},decay:{value:.3},highlight:{value:0},scar:{value:0},seed:{value:0},scanY:{value:-10},scanIntensity:{value:0},lightPosition:{value:new u(3,5,2)},baseColor:{value:new C(921620)},veinColor:{value:new C(12859951)},rimColor:{value:new C(12109012)},scarTint:{value:new C(.13,.05,.045)}},vertexShader:`
    varying vec3 vNormal;
    varying vec3 vViewPosition;
    varying vec3 vLocalPos;
    varying vec3 vWorldPos;

    void main() {
      vLocalPos = position;
      vNormal = normalize(normalMatrix * normal);
      vWorldPos = (modelMatrix * vec4(position, 1.0)).xyz;

      vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
      vViewPosition = -mvPosition.xyz;

      gl_Position = projectionMatrix * mvPosition;
    }
  `,fragmentShader:`
    uniform float time;
    uniform float decay;
    uniform float highlight;
    uniform float scar;
    uniform float seed;
    uniform float scanY;
    uniform float scanIntensity;
    uniform vec3 lightPosition;
    uniform vec3 baseColor;
    uniform vec3 veinColor;
    uniform vec3 rimColor;
    uniform vec3 scarTint;

    varying vec3 vNormal;
    varying vec3 vViewPosition;
    varying vec3 vLocalPos;
    varying vec3 vWorldPos;

    float hash3(vec3 p) {
      return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453123);
    }

    float vnoise3(vec3 p) {
      vec3 i = floor(p);
      vec3 f = fract(p);
      f = f * f * (3.0 - 2.0 * f);
      float n000 = hash3(i);
      float n100 = hash3(i + vec3(1.0, 0.0, 0.0));
      float n010 = hash3(i + vec3(0.0, 1.0, 0.0));
      float n110 = hash3(i + vec3(1.0, 1.0, 0.0));
      float n001 = hash3(i + vec3(0.0, 0.0, 1.0));
      float n101 = hash3(i + vec3(1.0, 0.0, 1.0));
      float n011 = hash3(i + vec3(0.0, 1.0, 1.0));
      float n111 = hash3(i + vec3(1.0, 1.0, 1.0));
      return mix(
        mix(mix(n000, n100, f.x), mix(n010, n110, f.x), f.y),
        mix(mix(n001, n101, f.x), mix(n011, n111, f.x), f.y),
        f.z
      );
    }

    float fbm3(vec3 p) {
      float value = 0.0;
      float amplitude = 0.5;
      for (int i = 0; i < 4; i++) {
        value += amplitude * vnoise3(p);
        p *= 2.07;
        amplitude *= 0.5;
      }
      return value;
    }

    void main() {
      vec3 N = normalize(vNormal);
      vec3 V = normalize(vViewPosition);

      // Key light in view space
      vec3 fragViewPos = -vViewPosition;
      vec3 lightView = (viewMatrix * vec4(lightPosition, 1.0)).xyz;
      vec3 L = normalize(lightView - fragViewPos);

      // Obsidian base, slightly modulated so facets are not uniform
      float grain = fbm3(vLocalPos * 5.0 + seed);
      vec3 base = baseColor * (0.85 + grain * 0.3);

      // Scarred fragments dry out toward the lens's scar tint
      base = mix(base, scarTint, scar * 0.55);

      // Faceted specular: tight highlight per face (flat normals)
      vec3 H = normalize(L + V);
      float spec = pow(max(dot(N, H), 0.0), 60.0) * 0.7;

      // Fresnel rim — cool bone light catching edges
      float fresnel = pow(1.0 - abs(dot(N, V)), 2.6);
      vec3 rim = rimColor * fresnel * mix(0.18, 0.45, highlight);

      // Soft diffuse so the form reads
      float diffuse = max(dot(N, L), 0.0) * 0.25 + 0.12;

      // Intrusion veins: thin filaments where the noise field crosses
      // the decay threshold — coverage spreads as the specimen rots
      float field = fbm3(vLocalPos * 3.2 + seed * 1.7);
      float threshold = 0.8 - decay * 0.42;
      float vein = smoothstep(threshold, threshold - 0.03, field)
                 - smoothstep(threshold - 0.055, threshold - 0.11, field);
      vein = clamp(vein, 0.0, 1.0);

      // Veins cluster in infected regions rather than covering evenly
      float region = smoothstep(0.38, 0.68, fbm3(vLocalPos * 1.1 + seed * 0.9 + 5.0));
      vein *= mix(region, 1.0, decay * 0.55);

      float pulse = 0.75 + 0.25 * sin(time * 1.6 + seed * 3.1);
      vec3 veins = veinColor * vein * pulse * (1.3 + highlight * 1.6);

      // Hover ignition floods the whole fragment faintly
      vec3 ignite = veinColor * highlight * 0.22;

      // Forensic scan sweep: a thin bright band crossing the specimen,
      // exposing the vein lattice as it passes
      float scanBand = smoothstep(0.22, 0.0, abs(vWorldPos.y - scanY)) * scanIntensity;
      vec3 scanGlow = vec3(0.9, 0.95, 1.0) * scanBand * 0.35;
      float scanVeinExpose = scanBand * 2.0;
      float wideExpose = smoothstep(0.9, 0.0, abs(vWorldPos.y - scanY)) * scanIntensity;

      // Veins below the passed scan line stay lit while scanning
      float passed = smoothstep(0.0, 0.15, scanY - vWorldPos.y) * scanIntensity;

      vec3 color = base * (diffuse + 0.55)
                 + vec3(spec)
                 + rim
                 + veins * (1.0 + scanVeinExpose + passed * 0.8 + wideExpose * 0.5)
                 + scanGlow
                 + ignite;

      gl_FragColor = vec4(color, 1.0);
    }
  `};class H{constructor(t=5,e=null){this.group=new R,this.fragments=[],this.core=null,this.payload=null,this.explode=0,this.payloadGlow=0,this.agitation=0,this.time=0,this.palette=e,this._seamHot=new C(1,.4,.33),this.build(t),this.buildPayload(),e&&this.applyPalette(e)}static toColor(t){return Array.isArray(t)?new C(t[0],t[1],t[2]):new C(t)}applyPalette(t){this.palette=t;const e={baseColor:t.baseColor,veinColor:t.veinColor,rimColor:t.rimColor,scarTint:t.scarTint};if(this.group.traverse(o=>{if(!(!o.isMesh||!o.material.uniforms))for(const[i,s]of Object.entries(e))s!==void 0&&o.material.uniforms[i]&&o.material.uniforms[i].value.copy(H.toColor(s))}),this.payload){const o=this.payload.material.uniforms;t.payloadHot&&o.hot.value.copy(H.toColor(t.payloadHot)),t.payloadDeep&&o.deep.value.copy(H.toColor(t.payloadDeep))}this.payloadWire&&t.payloadHot&&this.payloadWire.material.color.copy(H.toColor(t.payloadHot)),t.payloadHot&&this._seamHot.copy(H.toColor(t.payloadHot))}build(t){const e=new st(1.15,1),o=e.getAttribute("position"),i=o.count/3,s=[];for(let m=0;m<t;m++){const f=Math.acos(1-2*(m+.5)/t),p=Math.PI*(1+Math.sqrt(5))*m;s.push(new u(Math.sin(f)*Math.cos(p),Math.cos(f),Math.sin(f)*Math.sin(p)))}const n=Array.from({length:t+1},()=>[]),r=new u,a=new u,l=new u,g=new u;for(let m=0;m<i;m++){a.fromBufferAttribute(o,m*3),l.fromBufferAttribute(o,m*3+1),g.fromBufferAttribute(o,m*3+2),r.copy(a).add(l).add(g).divideScalar(3).normalize();let f=-1,p=.62;for(let v=0;v<s.length;v++){const d=r.dot(s[v]);d>p&&(p=d,f=v)}n[f===-1?t:f].push(m)}e.computeVertexNormals(),n.forEach((m,f)=>{if(m.length===0)return;const p=f===t,v=this.buildFragmentMesh(e,m,f,p);p?this.core=v:this.fragments[f]=v,this.group.add(v)}),e.dispose()}buildFragmentMesh(t,e,o,i){const s=t.getAttribute("position"),n=new Float32Array(e.length*9),r=new u,a=new u;for(let p=0;p<e.length;p++)for(let v=0;v<3;v++)a.fromBufferAttribute(s,e[p]*3+v),r.add(a),n.set([a.x,a.y,a.z],(p*3+v)*3);r.divideScalar(e.length*3);for(let p=0;p<n.length;p+=3)n[p]-=r.x,n[p+1]-=r.y,n[p+2]-=r.z;const l=new J;l.setAttribute("position",new D(n,3)),l.computeVertexNormals();const g=new B({uniforms:$t.clone(nt.uniforms),vertexShader:nt.vertexShader,fragmentShader:nt.fragmentShader});g.uniforms.seed.value=o*7.31+1.7;const m=new b(l,g);m.position.copy(r);const f=new I(new U(l,8),new q({color:15263457,transparent:!0,opacity:i?.08:.14}));return m.add(f),m.userData={basePos:r.clone(),dir:r.lengthSq()>1e-4?r.clone().normalize():new u(0,1,0),spread:i?.12:.55+Math.random()*.6,spinAxis:new u().randomDirection(),spinAmount:i?.05:(Math.random()-.5)*1.1,driftPhase:Math.random()*Math.PI*2,driftAxis:new u().randomDirection(),edges:f,highlightLift:{value:0}},m}buildPayload(){const t=new B({transparent:!0,uniforms:{time:{value:0},glow:{value:0},hot:{value:new C(1,.42,.3)},deep:{value:new C(.55,.06,.05)}},vertexShader:`
        varying vec3 vNormal;
        varying vec3 vViewPosition;
        void main() {
          vNormal = normalize(normalMatrix * normal);
          vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
          vViewPosition = -mvPosition.xyz;
          gl_Position = projectionMatrix * mvPosition;
        }
      `,fragmentShader:`
        uniform float time;
        uniform float glow;
        uniform vec3 hot;
        uniform vec3 deep;
        varying vec3 vNormal;
        varying vec3 vViewPosition;
        void main() {
          vec3 N = normalize(vNormal);
          vec3 V = normalize(vViewPosition);
          float fresnel = pow(1.0 - abs(dot(N, V)), 1.6);
          float pulse = 0.82 + 0.18 * sin(time * 2.4);
          vec3 color = mix(deep, hot, fresnel) * (0.6 + glow * 2.2) * pulse;
          gl_FragColor = vec4(color, glow * (0.55 + fresnel * 0.45));
        }
      `});this.payload=new b(new st(.34,1),t),this.payloadWire=new I(new U(new st(.46,0)),new q({color:16734788,transparent:!0,opacity:0})),this.payload.add(this.payloadWire),this.group.add(this.payload)}setExplode(t){this.explode=t}setPayloadGlow(t){this.payloadGlow=t}setAgitation(t){this.agitation=t}setScan(t,e){this.group.traverse(o=>{o.isMesh&&o.material.uniforms&&o.material.uniforms.scanY&&(o.material.uniforms.scanY.value=t,o.material.uniforms.scanIntensity.value=e)})}setHighlight(t,e){const o=this.fragments[t];o&&(N.to(o.material.uniforms.highlight,{value:e?1:0,duration:.45,ease:"power2.out"}),N.to(o.userData.highlightLift,{value:e?1:0,duration:.45,ease:"power2.out"}))}setScar(t,e=!1){const o=this.fragments[t];o&&(e?o.material.uniforms.scar.value=1:N.to(o.material.uniforms.scar,{value:1,duration:1.4}))}setDecay(t){this.group.traverse(e=>{e.isMesh&&e.material.uniforms&&e.material.uniforms.decay&&(e.material.uniforms.decay.value=t)})}update(t){this.time+=t,this.group.rotation.y+=t*.08,this.group.position.y=Math.sin(this.time*.45)*.05;const e=this.explode,o=this.core?[...this.fragments,this.core]:this.fragments;for(const i of o){if(!i)continue;const s=i.userData,n=e*s.spread+s.highlightLift.value*.14;if(i.position.copy(s.basePos).addScaledVector(s.dir,n),e>.03){const r=this.time*.6+s.driftPhase,a=.07*e;if(i.position.x+=Math.sin(r)*a*s.driftAxis.x,i.position.y+=Math.sin(r*1.31+1.7)*a*s.driftAxis.y,i.position.z+=Math.cos(r*.83)*a*s.driftAxis.z,this.agitation>.02){const l=this.agitation*.04*e;i.position.x+=(Math.random()-.5)*l,i.position.y+=(Math.random()-.5)*l}i.quaternion.setFromAxisAngle(s.spinAxis,e*s.spinAmount+this.time*.1*e*Math.sign(s.spinAmount))}else i.quaternion.setFromAxisAngle(s.spinAxis,e*s.spinAmount);if(i.material.uniforms&&(i.material.uniforms.time.value=this.time),s.edges){const r=i===this.core?.08:.14;s.edges.material.opacity=r+this.payloadGlow*.25;const a=this._seamHot;s.edges.material.color.setRGB(.91+(a.r-.91)*this.payloadGlow,.9+(a.g-.9)*this.payloadGlow,.88+(a.b-.88)*this.payloadGlow)}}if(this.payload){const i=this.payload.material.uniforms;i.time.value=this.time,i.glow.value=this.payloadGlow,this.payload.visible=this.payloadGlow>.01,this.payload.rotation.y=-this.time*.4,this.payload.rotation.x=Math.sin(this.time*.3)*.4;const s=1+Math.sin(this.time*2.4)*.06*this.payloadGlow;this.payload.scale.setScalar(s),this.payloadWire.material.opacity=this.payloadGlow*.5,this.payloadWire.rotation.y=this.time*.7}}getGroup(){return this.group}dispose(){this.group.traverse(t=>{t.geometry&&t.geometry.dispose(),t.material&&t.material.dispose()})}}const rt=new kt,vt=new u(0,1,0),wt=new u,yt=new u,Z=new u;function K(h,t){const e=Math.min(h.length-2,Math.floor(t*(h.length-1))),o=t*(h.length-1)-e;return h[e]+(h[e+1]-h[e])*o}class Gt{constructor(t,e,o=.16){this.camera=t,this.keyCount=e.length,this.posCurve=new dt(e.map(i=>i.pos),!1,"centripetal"),this.lookCurve=new dt(e.map(i=>i.look),!1,"centripetal"),this.smoothedPos=e[0].pos.clone(),this.smoothedLook=e[0].look.clone(),this.targetPos=new u,this.targetLook=new u,this.parallax=new Et,this.parallaxStrength=o,this.sectionAnchors=e.map((i,s)=>s/(e.length-1)),t.position.copy(this.smoothedPos),t.lookAt(this.smoothedLook)}setSectionAnchors(t){t.length===this.keyCount&&(this.sectionAnchors=t)}progressToCurveT(t){const e=this.sectionAnchors,o=e.length-1;if(t<=e[0])return 0;if(t>=e[o])return 1;for(let i=0;i<o;i++)if(t<=e[i+1]){const s=(t-e[i])/Math.max(1e-6,e[i+1]-e[i]);return(i+s)/o}return 1}update(t,e,o=0,i=1/60){const s=this.progressToCurveT(t),n=1-Math.exp(-i*3.8),r=1-Math.exp(-i*2.6);return this.posCurve.getPoint(s,this.targetPos),this.lookCurve.getPoint(s,this.targetLook),this.smoothedPos.lerp(this.targetPos,n),this.smoothedLook.lerp(this.targetLook,n),Z.copy(this.smoothedPos).sub(this.smoothedLook),o&&Z.applyAxisAngle(vt,o),Z.add(this.smoothedLook),this.parallax.lerp(e,r),rt.lookAt(Z,this.smoothedLook,vt),wt.setFromMatrixColumn(rt,0),yt.setFromMatrixColumn(rt,1),this.camera.position.copy(Z).addScaledVector(wt,this.parallax.x*this.parallaxStrength).addScaledVector(yt,this.parallax.y*this.parallaxStrength*.6),this.camera.lookAt(this.smoothedLook),s}}function It(h,{baseColor:t=657931,lineColor:e=15263457,y:o=-1.85}={}){const i=new ct(44,44),s=new B({uniforms:{baseColor:{value:new C(t)},lineColor:{value:new C(e)}},vertexShader:`
      varying vec3 vWorldPos;
      void main() {
        vWorldPos = (modelMatrix * vec4(position, 1.0)).xyz;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,fragmentShader:`
      uniform vec3 baseColor;
      uniform vec3 lineColor;
      varying vec3 vWorldPos;

      float gridLine(float coord) {
        float f = abs(fract(coord) - 0.5);
        return 1.0 - smoothstep(0.47, 0.5, 0.5 - f);
      }

      void main() {
        float gx = gridLine(vWorldPos.x * 0.8);
        float gz = gridLine(vWorldPos.z * 0.8);
        float grid = max(gx, gz);

        float dist = length(vWorldPos.xz);
        float fade = 1.0 - smoothstep(2.5, 13.0, dist);

        vec3 color = baseColor + lineColor * grid * 0.07 * fade;
        gl_FragColor = vec4(color, 1.0);
      }
    `}),n=new b(i,s);return n.rotation.x=-Math.PI/2,n.position.y=o,h.add(n),n}function Bt(h,{color:t=16777215,opacity:e=.28}={}){const o=Math.floor(220*x.particleMultiplier),i=new J,s=new Float32Array(o*3),n=new Float32Array(o*3);for(let a=0;a<o;a++)s[a*3]=(Math.random()-.5)*9,s[a*3+1]=Math.random()*6-1.8,s[a*3+2]=(Math.random()-.5)*9,n[a*3]=(Math.random()-.5)*.0012,n[a*3+1]=Math.random()*.002,n[a*3+2]=(Math.random()-.5)*.0012;i.setAttribute("position",new D(s,3));const r=new Ut(i,new qt({color:t,size:.018,sizeAttenuation:!0,transparent:!0,opacity:e,blending:L,depthWrite:!1,fog:!0}));return h.add(r),{points:r,update(){const a=i.attributes.position.array;for(let l=0;l<o;l++)a[l*3]+=n[l*3],a[l*3+1]+=n[l*3+1],a[l*3+2]+=n[l*3+2],a[l*3+1]>4.5&&(a[l*3+1]=-1.8),Math.abs(a[l*3])>4.5&&(a[l*3]*=-.92),Math.abs(a[l*3+2])>4.5&&(a[l*3+2]*=-.92);i.attributes.position.needsUpdate=!0}}}const xt=[{pos:new u(-2.4,.6,4.6),look:new u(-1.3,.15,0)},{pos:new u(2.6,.9,4.2),look:new u(1.55,.1,0)},{pos:new u(0,1.9,8),look:new u(0,.3,0)},{pos:new u(-2.3,-.5,3.9),look:new u(-1.25,.35,0)},{pos:new u(-1.8,.5,6.2),look:new u(-1.15,.1,0)}],re={explodeKeys:[.02,.15,.8,.45,.05],payloadKeys:[0,.12,1,.7,.22]};class le{constructor(t,e=Q.active){this.lens=e,this.palette=e.palette;const o=e.physics||re;this.explodeKeys=o.explodeKeys,this.payloadKeys=o.payloadKeys,this.scene=new Lt,this.scene.background=new C(this.palette.background),this.scene.fog=new zt(this.palette.fog[0],this.palette.fog[1],this.palette.fog[2]),this.rig=new Gt(t,xt,x.reducedMotion?0:.16),this.artifact=new H(5,this.palette),this.scene.add(this.artifact.getGroup()),this.agitation=0,this.setupLights(),this.floor=It(this.scene,{baseColor:this.palette.background,lineColor:15263457,y:-1.85}),this.createShadowBlob(),this.dust=Bt(this.scene),this.createLightShaft(),this.createScanRing()}setupLights(){this.scene.add(new Kt(16777215,.35));const t=new Ot(16777215,1.1);t.position.set(3,5,2),this.scene.add(t);const e=new mt(6719743,8,12);e.position.set(-3,1.5,-2.5),this.scene.add(e);const o=new mt(this.palette.lightWarm,4,9);o.position.set(2.5,-1.5,2),this.scene.add(o)}createShadowBlob(){const e=document.createElement("canvas");e.width=256,e.height=256;const o=e.getContext("2d"),i=o.createRadialGradient(256/2,256/2,0,256/2,256/2,256/2);i.addColorStop(0,"rgba(0, 0, 0, 0.55)"),i.addColorStop(.6,"rgba(0, 0, 0, 0.25)"),i.addColorStop(1,"rgba(0, 0, 0, 0)"),o.fillStyle=i,o.fillRect(0,0,256,256),this.shadowBlob=new b(new ct(4.4,4.4),new G({map:new Rt(e),transparent:!0,depthWrite:!1})),this.shadowBlob.rotation.x=-Math.PI/2,this.shadowBlob.position.y=-1.84,this.scene.add(this.shadowBlob)}createLightShaft(){const t=new Yt(1.7,6.2,32,1,!0),e=new B({transparent:!0,depthWrite:!1,blending:L,side:O,uniforms:{time:{value:0},intensity:{value:.07}},vertexShader:`
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,fragmentShader:`
        uniform float time;
        uniform float intensity;
        varying vec2 vUv;
        void main() {
          float fade = pow(vUv.y, 2.2);
          float flicker = 0.9 + 0.1 * sin(time * 0.7) * sin(time * 0.23 + 1.7);
          gl_FragColor = vec4(vec3(0.8, 0.86, 1.0), fade * intensity * flicker);
        }
      `});this.shaft=new b(t,e),this.shaft.position.set(0,4.6-3.1,0),this.scene.add(this.shaft)}createScanRing(){this.scanRing=new R;const t=new b(new at(1.85,.008,8,96),new G({color:14477045,transparent:!0,opacity:0,blending:L,depthWrite:!1}));t.rotation.x=Math.PI/2,this.scanRing.add(t);const e=new b(new jt(1.85,64),new G({color:9545928,transparent:!0,opacity:0,blending:L,depthWrite:!1,side:O}));e.rotation.x=-Math.PI/2,this.scanRing.add(e),this.scanRingMat=t.material,this.scanDiscMat=e.material,this.scanRing.visible=!1,this.scene.add(this.scanRing)}setAgitation(t){this.agitation=t,this.artifact.setAgitation(t)}setSectionAnchors(t){this.rig.setSectionAnchors(t)}setHighlight(t,e){this.artifact.setHighlight(t,e)}setMark(t,e=!1){this.artifact.setScar(t,e)}update(t,e,o){const s=this.rig.progressToCurveT(e)*(xt.length-1),r=Math.max(0,1-Math.abs(s-2))*Math.sin(this.artifact.time*.07)*.5,a=this.rig.update(e,o,r),l=K(this.explodeKeys,a);this.artifact.setExplode(l),this.artifact.setPayloadGlow(K(this.payloadKeys,a));const g=Math.min(1,Math.max(0,s-.45)/1),f=s>.45&&s<1.55?Math.min(1,Math.min((s-.45)/.15,(1.55-s)/.15)):0,p=-1.5+g*3.1+Math.sin(this.artifact.time*.8)*.04;if(this.artifact.setScan(p,f),this.scanRing&&(this.scanRing.visible=f>.01,this.scanRing.position.y=p+this.artifact.group.position.y,this.scanRingMat.opacity=f*.55,this.scanDiscMat.opacity=f*.05,this.scanRing.rotation.y=this.artifact.time*.3),this.shadowBlob){this.shadowBlob.material.opacity=1-l*.55;const v=1+l*.5;this.shadowBlob.scale.set(v,v,1)}this.artifact.setDecay(y.getDecayLevel()),this.artifact.update(t),this.shaft&&(this.shaft.material.uniforms.time.value+=t),this.dust.update()}getScene(){return this.scene}dispose(){this.artifact.dispose(),this.scene.traverse(t=>{t.geometry&&t.geometry.dispose(),t.material&&t.material.dispose&&t.material.dispose()})}}const P=(h,t)=>new C(h!==void 0?h:t);function X(h,t={}){const e=h.fog||[461067,8.5,22];return new B({uniforms:{time:{value:0},baseColor:{value:P(t.baseColor??h.metalBase,790807)},rimColor:{value:P(h.metalRim,7311264)},accentColor:{value:P(h.ringColor,3327444)},coreColor:{value:P(h.coreColor,14258754)},faultColor:{value:P(h.faultColor,14833208)},fogColor:{value:P(e[0],461067)},fogNear:{value:e[1]??8.5},fogFar:{value:e[2]??22},highlight:{value:0},mark:{value:0},coreExposure:{value:.25},flareAngle:{value:0},flareAmt:{value:0},metalShade:{value:t.metalShade??1}},vertexShader:`
      varying vec3 vNormalW;
      varying vec3 vWorldPos;
      varying vec3 vLocalPos;
      varying float vViewDepth;

      void main() {
        vec4 localPos = vec4(position, 1.0);
        vec3 localNorm = normal;
        #ifdef USE_INSTANCING
          localPos = instanceMatrix * localPos;
          localNorm = mat3(instanceMatrix) * localNorm;
        #endif

        vLocalPos = localPos.xyz;
        vec4 worldPos = modelMatrix * localPos;
        vWorldPos = worldPos.xyz;
        vNormalW = normalize(mat3(modelMatrix) * localNorm);

        vec4 mvPos = viewMatrix * worldPos;
        vViewDepth = -mvPos.z;
        gl_Position = projectionMatrix * mvPos;
      }
    `,fragmentShader:`
      #define TAU 6.28318530718

      uniform float time;
      uniform vec3 baseColor;
      uniform vec3 rimColor;
      uniform vec3 accentColor;
      uniform vec3 coreColor;
      uniform vec3 faultColor;
      uniform vec3 fogColor;
      uniform float fogNear;
      uniform float fogFar;
      uniform float highlight;
      uniform float mark;
      uniform float coreExposure;
      uniform float flareAngle;
      uniform float flareAmt;
      uniform float metalShade;

      varying vec3 vNormalW;
      varying vec3 vWorldPos;
      varying vec3 vLocalPos;
      varying float vViewDepth;

      float angDist(float a, float b) {
        return abs(mod(a - b + 3.14159265, TAU) - 3.14159265);
      }

      void main() {
        vec3 N = normalize(vNormalW);
        vec3 V = normalize(cameraPosition - vWorldPos);

        // Dual studio macro lights: cold top-right key + quiet slate fill
        vec3 Lkey = normalize(vec3(3.4, 5.2, 4.4));
        vec3 Lfill = normalize(vec3(-4.2, -2.6, 3.2));

        float diffKey = max(dot(N, Lkey), 0.0);
        float diffFill = max(dot(N, Lfill), 0.0);

        // Anisotropic lathe-brushed titanium micro-grain
        float rLocal = length(vLocalPos.xy);
        float lathe = sin(rLocal * 135.0 + vLocalPos.z * 28.0) * 0.5 + 0.5;
        float grain = 0.90 + 0.16 * lathe;

        // Sharp knife-edge bevel specular
        vec3 Hkey = normalize(Lkey + V);
        vec3 Hfill = normalize(Lfill + V);
        float specKey = pow(max(dot(N, Hkey), 0.0), 64.0) * (0.58 + lathe * 0.16);
        float specFill = pow(max(dot(N, Hfill), 0.0), 28.0) * 0.16;

        // Grazing Fresnel catches cold steel & calibration cyan on hover/seal
        float ndotv = abs(dot(N, V));
        float fres = pow(1.0 - ndotv, 2.7);
        float tightFres = pow(1.0 - ndotv, 5.0);

        // Restrained internal amber light from the prism heart (inward faces only)
        vec3 toCore = -vWorldPos;
        float distSq = dot(toCore, toCore);
        float coreBounce = max(dot(N, normalize(toCore + vec3(0.0, 0.0, 1e-4))), 0.0)
                         / (distSq * 1.15 + 0.65);

        // Base brushed obsidian metal
        vec3 col = baseColor * metalShade * grain * (0.68 + 0.78 * diffKey + 0.30 * diffFill);
        col += mix(rimColor, vec3(0.90, 0.94, 0.97), 0.35) * specKey;
        col += rimColor * specFill * 0.6;
        col += rimColor * fres * (0.24 + metalShade * 0.08);

        // Precision optical highlight (hovering a discipline row) & permanent seal tint
        col += accentColor * fres * (0.05 + highlight * 0.72 + mark * 0.18);
        col += accentColor * tightFres * (highlight * 0.45 + mark * 0.12);
        col += accentColor * highlight * 0.045;

        // Subtle warm-amber core bounce on inner aperture bevels
        col += coreColor * coreBounce * (0.14 + coreExposure * 0.34);

        // Surgical vermilion rim glint when a flawed strand is severed nearby
        if (flareAmt > 0.005) {
          float th = atan(vWorldPos.y, vWorldPos.x);
          float nearRim = smoothstep(0.55, 0.04, angDist(th, flareAngle))
                        * smoothstep(1.15, 1.55, length(vWorldPos.xy));
          col += faultColor * nearRim * flareAmt * (0.35 + fres * 0.85);
        }

        // Smooth obsidian distance fog
        float fogF = smoothstep(fogNear, fogFar, vViewDepth);
        col = mix(col, fogColor, fogF);

        gl_FragColor = vec4(col, 1.0);
      }
    `})}function Mt(h,t=!1){const e=h.fog||[461067,8.5,22];return new B({transparent:!0,depthWrite:!1,blending:L,uniforms:{time:{value:0},iris:{value:.25},fracture:{value:0},cov:{value:.2},agitation:{value:0},motionAmp:{value:1},highlight:{value:[0,0,0,0,0]},markArr:{value:[0,0,0,0,0]},fault0:{value:new ut(0,0,0,0)},fault1:{value:new ut(0,0,0,0)},strandColor:{value:P(h.strandColor,1928318)},braidColor:{value:P(h.braidColor,5689305)},coreColor:{value:P(h.coreColor,14258754)},faultColor:{value:P(h.faultColor,14833208)},fogNear:{value:e[1]??8.5},fogFar:{value:(e[2]??22)+2}},vertexShader:`
      #define TAU 6.28318530718
      #define IS_BRAID ${t?1:0}

      attribute float aSector;
      attribute float aSeed;

      uniform float time;
      uniform float iris;
      uniform float fracture;
      uniform float cov;
      uniform float agitation;
      uniform float motionAmp;
      uniform float highlight[5];
      uniform float markArr[5];
      uniform vec4 fault0;
      uniform vec4 fault1;

      varying float vAlpha;
      varying float vPacket;
      varying float vFault;
      varying float vHeat;
      varying float vHighlight;
      varying float vDepthFade;

      float angDist(float a, float b) {
        return abs(mod(a - b + 3.14159265, TAU) - 3.14159265);
      }

      void main() {
        // position.x = normalized longitudinal t [0..1]
        // position.y = base angle [0..TAU]
        // position.z = concentric radial factor [0.75..1.20]
        float t = position.x;
        float baseAngle = position.y;
        float rFactor = position.z;

        float hl = 0.0;
        float mk = 0.0;
        for (int i = 0; i < 5; i++) {
          if (abs(float(i) - aSector) < 0.1) {
            hl = highlight[i];
            mk = markArr[i];
          }
        }

        vec3 pos = vec3(0.0);
        float faultAmt = 0.0;
        float cutKill = 1.0;

        #if IS_BRAID == 0
          // ---- INCOMING CHAOTIC STRANDS (z: -13.5 -> -0.05) ----
          float z = mix(-13.5, -0.05, t);
          float Rf = mix(3.15, 0.34 + iris * 0.24, pow(t, 0.82)) * rFactor;
          float chaos = pow(1.0 - t, 1.3) * (0.48 + agitation * 0.22);

          float ang = baseAngle
            + sin(z * 0.62 - time * 0.85 * motionAmp + aSeed * 6.283) * chaos * 0.62
            + sin(z * 1.35 + time * 0.45 * motionAmp + aSeed * 13.7) * chaos * 0.24;
          float rad = Rf
            + cos(z * 0.78 - time * 1.05 * motionAmp + aSeed * 9.4) * chaos * 0.48;

          // Fault interception: isolate one angular filament, jitter, deflect at rim
          float m0 = smoothstep(0.24, 0.06, angDist(baseAngle, fault0.x));
          float m1 = smoothstep(0.24, 0.06, angDist(baseAngle, fault1.x));
          float f0 = m0 * fault0.y;
          float f1 = m1 * fault1.y;
          faultAmt = clamp(max(f0, f1), 0.0, 1.0);

          if (faultAmt > 0.005 || m0 * fault0.z + m1 * fault1.z > 0.005) {
            float cut = max(m0 * fault0.z, m1 * fault1.z);
            float vib = sin(time * 26.0 + z * 9.5 + aSeed * 11.0);
            rad += faultAmt * vib * 0.16 * smoothstep(0.25, 0.85, t);
            // Sharp deflection away from the titanium gate rim — never enters
            float nearRim = smoothstep(0.66, 0.96, t);
            rad += cut * nearRim * 1.45;
            ang += cut * nearRim * 0.28 * (aSeed > 0.5 ? 1.0 : -1.0);
            cutKill = 1.0 - smoothstep(0.74, 0.92, t) * cut;
            faultAmt = max(faultAmt, cut * (1.0 - cut * 0.5));
          }

          pos = vec3(cos(ang) * rad, sin(ang) * rad, z);
          // Slight drift into deep right-rear void so left text column stays pitch-calm
          pos.x += (1.0 - t) * 0.55;

          float endFade = smoothstep(0.0, 0.22, t) * smoothstep(1.0, 0.90, t);
          vPacket = pow(0.5 + 0.5 * sin(t * 15.0 - time * 2.6 * motionAmp + aSeed * 21.0), 7.0);
          vHeat = smoothstep(0.76, 0.98, t) * (0.35 + iris * 0.45);
          vAlpha = endFade * cutKill * (0.24 + hl * 0.32 + mk * 0.07 + faultAmt * 0.55 + cov * 0.05);
        #else
          // ---- OUTGOING DISCIPLINED HELICAL BRAID (z: +0.08 -> +6.4) ----
          float z = mix(0.08, 6.4, t);
          float dir = aSeed > 0.5 ? 1.0 : -1.0;
          float ang = baseAngle + dir * (z * 2.35 - time * 1.55 * motionAmp);
          float rad = (0.12 + 0.14 * iris * (1.0 - t * 0.55)) * rFactor + t * 0.04;

          pos = vec3(cos(ang) * rad, sin(ang) * rad, z);
          // Sweep gracefully down-right, completely away from left typography
          pos.x += 0.24 * z + 0.055 * z * z;
          pos.y -= 0.17 * z + 0.032 * z * z;

          float endFade = smoothstep(0.0, 0.12, t) * smoothstep(1.0, 0.52, t);
          vPacket = pow(0.5 + 0.5 * sin(t * 12.0 - time * 3.1 * motionAmp + aSeed * 17.0), 6.0);
          vHeat = smoothstep(0.32, 0.0, t) * (0.35 + iris * 0.35);
          vAlpha = endFade * (0.28 + hl * 0.20 + cov * 0.08) * (0.50 + iris * 0.50);
        #endif

        vFault = faultAmt;
        vHighlight = hl;

        vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
        float depth = -mvPos.z;
        vDepthFade = 1.0 - smoothstep(11.0, 23.0, depth);
        gl_Position = projectionMatrix * mvPos;
      }
    `,fragmentShader:`
      #define IS_BRAID ${t?1:0}

      uniform vec3 strandColor;
      uniform vec3 braidColor;
      uniform vec3 coreColor;
      uniform vec3 faultColor;

      varying float vAlpha;
      varying float vPacket;
      varying float vFault;
      varying float vHeat;
      varying float vHighlight;
      varying float vDepthFade;

      void main() {
        #if IS_BRAID == 0
          vec3 col = mix(strandColor, braidColor, vPacket * 0.65 + vHighlight * 0.45);
        #else
          vec3 col = mix(braidColor * 0.85, vec3(0.76, 0.93, 0.96), vPacket * 0.55);
        #endif

        // Subtle warm-amber kiss right at the optical throat
        col = mix(col, coreColor, vHeat * 0.52);
        // Surgical vermilion override on rejected fault strand
        col = mix(col, faultColor * 1.18, clamp(vFault, 0.0, 1.0));

        float a = vAlpha * (0.42 + vPacket * 0.95) * vDepthFade;
        // Strict ceiling so overlapping additive strands never wash out white text
        a = min(a, 0.62);
        if (a < 0.005) discard;

        gl_FragColor = vec4(col * a, a);
      }
    `})}function ce(h){return new B({transparent:!0,depthWrite:!0,uniforms:{time:{value:0},exposure:{value:.3},accentColor:{value:P(h.ringColor,3327444)},coreColor:{value:P(h.coreColor,14258754)}},vertexShader:`
      varying vec3 vNormalW;
      varying vec3 vWorldPos;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        vNormalW = normalize(mat3(modelMatrix) * normal);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,fragmentShader:`
      uniform float time;
      uniform float exposure;
      uniform vec3 accentColor;
      uniform vec3 coreColor;

      varying vec3 vNormalW;
      varying vec3 vWorldPos;

      void main() {
        vec3 N = normalize(vNormalW);
        vec3 V = normalize(cameraPosition - vWorldPos);
        float ndotv = abs(dot(N, V));
        float fres = pow(1.0 - ndotv, 2.3);
        float pulse = 0.88 + 0.12 * sin(time * 1.4);

        // Deep smoked obsidian center + crisp warm-amber optical edge
        vec3 deep = vec3(0.012, 0.02, 0.028);
        vec3 amber = coreColor * (0.55 + exposure * 0.72) * pulse;
        vec3 col = mix(deep, amber, 0.26 + fres * 0.74);
        col += accentColor * pow(1.0 - ndotv, 4.2) * 0.32;

        float alpha = clamp(0.45 + exposure * 0.55, 0.0, 0.96);
        gl_FragColor = vec4(col, alpha);
      }
    `})}function he(h){return new B({transparent:!0,depthWrite:!1,blending:L,side:O,uniforms:{flareAngle:{value:0},flareAmt:{value:0},faultColor:{value:P(h.faultColor,14833208)}},vertexShader:`
      varying vec2 vPos;
      void main() {
        vPos = position.xy;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,fragmentShader:`
      #define TAU 6.28318530718
      uniform float flareAngle;
      uniform float flareAmt;
      uniform vec3 faultColor;
      varying vec2 vPos;

      float angDist(float a, float b) {
        return abs(mod(a - b + 3.14159265, TAU) - 3.14159265);
      }

      void main() {
        if (flareAmt < 0.005) discard;
        float th = atan(vPos.y, vPos.x);
        float arc = smoothstep(0.42, 0.02, angDist(th, flareAngle));
        float a = arc * flareAmt * 0.85;
        if (a < 0.005) discard;
        gl_FragColor = vec4(faultColor * 1.25 * a, a);
      }
    `})}function de(h){return new B({transparent:!0,depthWrite:!1,blending:L,uniforms:{opacity:{value:0},color:{value:P(h.ringColor,3327444)}},vertexShader:`
      varying float vZ;
      void main() {
        vZ = position.z;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,fragmentShader:`
      uniform float opacity;
      uniform vec3 color;
      varying float vZ;
      void main() {
        if (opacity < 0.005) discard;
        float dash = step(0.42, fract(vZ * 3.8));
        float endFade = smoothstep(1.9, 1.2, abs(vZ));
        float a = dash * endFade * opacity;
        if (a < 0.005) discard;
        gl_FragColor = vec4(color * a, a);
      }
    `})}const $=Math.PI*2,z=5,T=$/z,lt=12,it=24,me=[{pos:new u(-3.2,.55,6.2),look:new u(-1.45,0,0)},{pos:new u(3.15,.65,5.4),look:new u(1.55,.05,-.2)},{pos:new u(-2.1,.2,8.2),look:new u(-1.3,.05,0)},{pos:new u(-3.35,-1.2,5.8),look:new u(-1.55,.1,-.2)},{pos:new u(-3.5,1.35,11.4),look:new u(-1.6,0,-.5)}],ue=[.14,.9,.72,1,.26],fe=[.06,.92,.16,.52,.05],pe=[0,0,.24,1,0],bt=[.2,.55,.5,.92,.12],k=new kt,_=new u,V=new Zt,W=new u,St=new C(4679028),ge=new C(3327444);class Ft{constructor(t,e){this.lens=e,this.palette=e.palette,this.camera=t,this.scene=new Lt,this.scene.background=new C(this.palette.background??461067);const o=this.palette.fog||[461067,8.5,22];this.scene.fog=new zt(o[0],o[1],o[2]),this.rig=new Gt(t,me,x.reducedMotion?0:.14),this.time=0,this.agitation=0,this.drama=bt[0],this.onImpact=null,this.onRejection=null,this.rejectedCount=0,this.highlightValues=[0,0,0,0,0],this.markValues=[0,0,0,0,0],this.faults=[],this.faultCooldown=3.2,this.flareTheta=0,this.flareAmt=0,this.covSmooth=Math.min(1,Math.max(0,(y.getDecayLevel()-.3)/.55)),this.root=new R,this.scene.add(this.root),this.metalMaterials=[],this.sectorAssemblies=[],this.irisBlades=[],this.sparks=[],this.buildStage(),this.buildSectors(),this.buildIris(),this.buildRings(),this.buildCore(),this.buildGuideRails(),this.buildSignalStreams(),this.buildRejectionFX()}buildStage(){this.floor=It(this.scene,{baseColor:this.palette.background??461067,lineColor:3889512,y:-2.45});const t=256,e=document.createElement("canvas");e.width=t,e.height=t;const o=e.getContext("2d"),i=o.createRadialGradient(t/2,t/2,0,t/2,t/2,t/2);i.addColorStop(0,"rgba(0, 0, 0, 0.72)"),i.addColorStop(.55,"rgba(0, 0, 0, 0.28)"),i.addColorStop(1,"rgba(0, 0, 0, 0)"),o.fillStyle=i,o.fillRect(0,0,t,t),this.shadowBlob=new b(new ct(5.6,5.6),new G({map:new Rt(e),transparent:!0,depthWrite:!1})),this.shadowBlob.rotation.x=-Math.PI/2,this.shadowBlob.position.y=-2.44,this.scene.add(this.shadowBlob),this.dust=Bt(this.scene,{color:this.palette.starColor??8165030,opacity:.16})}buildSectors(){this.sectorGroup=new R,this.root.add(this.sectorGroup);const t=1.44,e=1.86,o=1.98,i=T*.44,s=T*.15;for(let n=0;n<z;n++){const r=(n+.5)*T,a=r-i,l=r-s,g=r+s,m=r+i,f=new ft;f.moveTo(Math.cos(a)*t,Math.sin(a)*t),f.lineTo(Math.cos(a)*e,Math.sin(a)*e),f.absarc(0,0,e,a,l,!1),f.lineTo(Math.cos(l)*o,Math.sin(l)*o),f.absarc(0,0,o,l,g,!1),f.lineTo(Math.cos(g)*e,Math.sin(g)*e),f.absarc(0,0,e,g,m,!1),f.lineTo(Math.cos(m)*t,Math.sin(m)*t),f.absarc(0,0,t,m,a,!0);const p=new pt(f,{depth:.24,bevelEnabled:!0,bevelThickness:.024,bevelSize:.018,bevelSegments:2,curveSegments:18});p.translate(0,0,-.12);const v=X(this.palette,{metalShade:1.05});this.metalMaterials.push(v);const d=new R,c=new b(p,v);d.add(c);const w=new q({color:St.clone(),transparent:!0,opacity:.22}),M=new I(new U(p,20),w);d.add(M);const S=new tt(1.56,1.595,22,1,r-i*.8,i*1.6),A=new G({color:this.palette.ringColor??3327444,transparent:!0,opacity:0,blending:L,depthWrite:!1,side:O}),E=new b(S,A);E.position.z=.148,d.add(E);const F=new et(.46,.08,.085),Y=X(this.palette,{metalShade:.92});this.metalMaterials.push(Y);const j=new b(F,Y);j.position.set(Math.cos(r)*1.66,Math.sin(r)*1.66,-.24),j.rotation.z=r;const Tt=new I(new U(F,15),new q({color:3822947,transparent:!0,opacity:.25}));j.add(Tt),this.sectorGroup.add(j),this.sectorGroup.add(d);const Vt=new u(Math.cos(r),Math.sin(r),0),Wt=(n%2===0?1:-1)*.16+(n-2)*.04;this.sectorAssemblies.push({holder:d,mat:v,edgeMat:w,sealMat:A,strut:j,strutMat:Y,dir:Vt,mid:r,zBias:Wt})}}buildIris(){this.irisGroup=new R,this.irisGroup.position.z=.03,this.root.add(this.irisGroup);const t=new ft;t.moveTo(.05,-.05),t.quadraticCurveTo(-.48,-.14,-1.18,.02),t.quadraticCurveTo(-.82,.28,-.22,.3),t.quadraticCurveTo(.04,.24,.08,.05),t.closePath();const e=new pt(t,{depth:.016,bevelEnabled:!0,bevelThickness:.004,bevelSize:.004,bevelSegments:1,curveSegments:12});e.translate(0,0,-.008);const o=X(this.palette,{baseColor:527376,metalShade:.85});this.metalMaterials.push(o);const i=new U(e,22),s=new q({color:3888740,transparent:!0,opacity:.28}),n=1.34;for(let r=0;r<lt;r++){const a=r/lt*$,l=new R,g=r%2*.008-.004;l.position.set(Math.cos(a)*n,Math.sin(a)*n,g);const m=new b(e,o);m.add(new I(i,s)),l.add(m),this.irisGroup.add(l),this.irisBlades.push({pivot:l,angle:a,baseZ:g,zFan:(r%3-1)*.075})}}buildRings(){this.frontRingGroup=new R,this.root.add(this.frontRingGroup);const t=X(this.palette,{metalShade:1.15});this.metalMaterials.push(t);const e=new b(new at(1.31,.026,12,96),t);this.frontRingGroup.add(e);const o=new b(new tt(1.258,1.268,96),new G({color:this.palette.ringColor??3327444,transparent:!0,opacity:.22,blending:L,depthWrite:!1,side:O}));o.position.z=.02,this.frontRingGroup.add(o);const i=new et(.055,.007,.01),s=new G({color:7048348,transparent:!0,opacity:.42}),n=new ot(i,s,72);for(let c=0;c<72;c++){const w=c/72*$,M=c%6===0,S=1.38+(M?.015:0);_.set(Math.cos(w)*S,Math.sin(w)*S,0),V.setFromAxisAngle(new u(0,0,1),w),W.set(M?1.55:.85,M?1.3:.85,1),k.compose(_,V,W),n.setMatrixAt(c,k)}n.instanceMatrix.needsUpdate=!0,this.frontRingGroup.add(n),this.vernierGroup=new R,this.root.add(this.vernierGroup);const r=new b(new tt(2.14,2.154,128),new G({color:4942458,transparent:!0,opacity:.24,depthWrite:!1,side:O}));this.vernierGroup.add(r);const a=new et(.065,.006,.006),l=new G({color:6128276,transparent:!0,opacity:.36}),g=new ot(a,l,120),m=new u(0,0,1);for(let c=0;c<120;c++){const w=c/120*$,M=c%24===0,S=c%6===0,A=2.21+(M?.03:S?.012:0);_.set(Math.cos(w)*A,Math.sin(w)*A,0),V.setFromAxisAngle(m,w),W.set(M?1.85:S?1.15:.65,M?1.45:.9,1),k.compose(_,V,W),g.setMatrixAt(c,k)}g.instanceMatrix.needsUpdate=!0,this.vernierGroup.add(g),this.rearRingGroup=new R,this.root.add(this.rearRingGroup);const f=X(this.palette,{baseColor:658964,metalShade:.95});this.metalMaterials.push(f);const p=new b(new at(1.9,.078,12,80),f);this.rearRingGroup.add(p);const v=new et(.14,.16,.19),d=new ot(v,f,20);for(let c=0;c<20;c++){const w=c/20*$;_.set(Math.cos(w)*1.92,Math.sin(w)*1.92,0),V.setFromAxisAngle(m,w),W.set(1,1,1),k.compose(_,V,W),d.setMatrixAt(c,k)}d.instanceMatrix.needsUpdate=!0,this.rearRingGroup.add(d)}buildCore(){this.coreGroup=new R,this.coreGroup.position.z=-.14,this.root.add(this.coreGroup);const t=new st(.28,0);this.coreMat=ce(this.palette),this.coreMesh=new b(t,this.coreMat),this.coreGroup.add(this.coreMesh);const e=new U(new gt(.39,0));this.coreCage=new I(e,new q({color:this.palette.coreColor??14258754,transparent:!0,opacity:.24,blending:L,depthWrite:!1})),this.coreGroup.add(this.coreCage);const o=new at(.46,.004,6,64);this.coreReticle=new b(o,new G({color:this.palette.ringColor??3327444,transparent:!0,opacity:.22,blending:L,depthWrite:!1})),this.coreGroup.add(this.coreReticle)}buildGuideRails(){const t=[];for(let o=0;o<z;o++){const i=(o+.5)*T,s=Math.cos(i)*1.66,n=Math.sin(i)*1.66;t.push(s,n,-1.85,s,n,1.65)}const e=new J;e.setAttribute("position",new Xt(t,3)),this.guideMat=de(this.palette),this.guideRails=new I(e,this.guideMat),this.root.add(this.guideRails)}buildSignalStreams(){const t=x.low?20:30,e=x.low?28:42,o=new Float32Array(t*e*2*3),i=new Float32Array(t*e*2),s=new Float32Array(t*e*2);let n=0,r=0;for(let d=0;d<t;d++){const c=d%z,w=Math.floor(d/z)/Math.ceil(t/z),M=c*T+(.14+w*.72)*T,S=.78+d*37%100/100*.42,A=(d*73+17)%97/97;for(let E=0;E<e;E++){const F=E/e,Y=(E+1)/e;o[n++]=F,o[n++]=M,o[n++]=S,o[n++]=Y,o[n++]=M,o[n++]=S,i[r]=c,s[r]=A,r++,i[r]=c,s[r]=A,r++}}const a=new J;a.setAttribute("position",new D(o,3)),a.setAttribute("aSector",new D(i,1)),a.setAttribute("aSeed",new D(s,1)),this.incomingMat=Mt(this.palette,!1),this.incomingMat.uniforms.highlight.value=this.highlightValues,this.incomingMat.uniforms.markArr.value=this.markValues,this.incomingMat.uniforms.motionAmp.value=x.reducedMotion?.2:1,this.incomingLines=new I(a,this.incomingMat),this.incomingLines.frustumCulled=!1,this.root.add(this.incomingLines);const l=x.low?8:12,g=x.low?24:34,m=new Float32Array(l*g*2*3),f=new Float32Array(l*g*2),p=new Float32Array(l*g*2);n=0,r=0;for(let d=0;d<l;d++){const c=d/l*$,w=.72+d%3*.22,M=(d+.5)/l,S=d%z;for(let A=0;A<g;A++){const E=A/g,F=(A+1)/g;m[n++]=E,m[n++]=c,m[n++]=w,m[n++]=F,m[n++]=c,m[n++]=w,f[r]=S,p[r]=M,r++,f[r]=S,p[r]=M,r++}}const v=new J;v.setAttribute("position",new D(m,3)),v.setAttribute("aSector",new D(f,1)),v.setAttribute("aSeed",new D(p,1)),this.braidMat=Mt(this.palette,!0),this.braidMat.uniforms.highlight.value=this.highlightValues,this.braidMat.uniforms.markArr.value=this.markValues,this.braidMat.uniforms.motionAmp.value=x.reducedMotion?.2:1,this.braidLines=new I(v,this.braidMat),this.braidLines.frustumCulled=!1,this.root.add(this.braidLines)}buildRejectionFX(){this.arcMat=he(this.palette),this.arcMesh=new b(new tt(1.88,1.98,96),this.arcMat),this.arcMesh.position.z=-.02,this.root.add(this.arcMesh);const t=new gt(.024,0);this.sparkMat=new G({color:this.palette.faultColor??14833208,transparent:!0,opacity:.9,blending:L,depthWrite:!1}),this.sparkMesh=new ot(t,this.sparkMat,it),this.sparkMesh.frustumCulled=!1;for(let e=0;e<it;e++)this.sparks.push({pos:new u,vel:new u,life:0,maxLife:1}),k.makeScale(0,0,0),this.sparkMesh.setMatrixAt(e,k);this.sparkMesh.instanceMatrix.needsUpdate=!0,this.root.add(this.sparkMesh)}triggerSparkBurst(t){const e=Math.cos(t)*1.88,o=Math.sin(t)*1.88,i=Math.cos(t),s=Math.sin(t);for(let n=0;n<it;n++){const r=this.sparks[n];r.pos.set(e+(Math.random()-.5)*.08,o+(Math.random()-.5)*.08,-.05);const a=t+(Math.random()-.5)*1.35,l=1.4+Math.random()*2.4;r.vel.set(Math.cos(a)*l+i*.6,Math.sin(a)*l+s*.6,(Math.random()-.65)*1.6),r.maxLife=.45+Math.random()*.45,r.life=r.maxLife}}updateSparks(t){let e=!1;for(let o=0;o<it;o++){const i=this.sparks[o];if(i.life>0){e=!0,i.life=Math.max(0,i.life-t),i.pos.addScaledVector(i.vel,t),i.vel.multiplyScalar(Math.exp(-t*2.8));const s=i.life/i.maxLife*1.15;V.setFromAxisAngle(_.set(.4,.7,.5).normalize(),i.life*8+o),W.set(s*1.6,s*.7,s*.7),k.compose(i.pos,V,W),this.sparkMesh.setMatrixAt(o,k)}else k.makeScale(0,0,0),this.sparkMesh.setMatrixAt(o,k)}this.sparkMesh.visible=e,e&&(this.sparkMesh.instanceMatrix.needsUpdate=!0)}spawnFault(){if(this.faults.length>=2)return;const e=Math.floor(Math.random()*z)*T+(.2+Math.random()*.6)*T;this.faults.push({theta:e,level:0,phase:"flicker",hold:.45+Math.random()*.4,cut:0,seed:Math.random()})}updateFaults(t){var r;this.faultCooldown-=t;const e=(.045+this.drama*this.drama*.28)*(x.reducedMotion?.35:1);this.faultCooldown<=0&&Math.random()<e*t&&(this.spawnFault(),this.faultCooldown=3.2+(1-this.drama)*6.5);for(let a=this.faults.length-1;a>=0;a--){const l=this.faults[a];l.phase==="flicker"?(l.level=Math.min(1,l.level+t*1.5),l.level>=1&&(l.hold-=t,l.hold<=0&&(l.phase="cut",this.flareTheta=l.theta,this.flareAmt=1,this.rejectedCount+=1,this.triggerSparkBurst(l.theta),(r=this.onRejection)==null||r.call(this,this.rejectedCount),!x.reducedMotion&&this.drama>.65&&this.onImpact&&this.onImpact(.08)))):(l.cut=Math.min(1,l.cut+t*1.6),l.level=Math.max(0,1-l.cut*1.25),l.cut>=1&&this.faults.splice(a,1))}const o=this.faults[0],i=this.faults[1],s=this.incomingMat.uniforms.fault0.value,n=this.incomingMat.uniforms.fault1.value;o?s.set(o.theta,o.level,o.cut,o.seed):s.set(0,0,0,0),i?n.set(i.theta,i.level,i.cut,i.seed):n.set(0,0,0,0)}setSectionAnchors(t){this.rig.setSectionAnchors(t)}setAgitation(t){this.agitation=t}setHighlight(t,e){t<0||t>=z||N.to(this.highlightValues,{[t]:e?1:0,duration:.42,ease:"power2.out"})}setMark(t,e=!1){t<0||t>=z||(e?this.markValues[t]=1:N.to(this.markValues,{[t]:1,duration:1.2,ease:"power2.out"}))}update(t,e,o){this.time+=t;const i=x.reducedMotion?.15:1,s=this.rig.update(e,o,0,t);this.drama=K(bt,s);const n=K(ue,s),r=K(fe,s),a=K(pe,s),l=Math.min(1,Math.max(0,(y.getDecayLevel()-.3)/.55));this.covSmooth+=(l-this.covSmooth)*Math.min(1,t*.08),this.flareAmt=Math.max(0,this.flareAmt-t*2.4),this.updateFaults(t),this.updateSparks(t),this.root.position.y=Math.sin(this.time*.42*i)*.045,this.root.rotation.z=Math.sin(this.time*.16*i)*.025;const g=Math.min(1,n*.65+a*.45);for(let d=0;d<z;d++){const c=this.sectorAssemblies[d],w=this.highlightValues[d],M=this.markValues[d],S=a*.44+w*.17,A=a*c.zBias+w*.09+a*Math.sin(this.time*.5*i+d*1.4)*.03;c.holder.position.set(c.dir.x*S,c.dir.y*S,A),c.mat.uniforms.highlight.value=w,c.mat.uniforms.mark.value=M,c.edgeMat.color.copy(St).lerp(ge,Math.min(1,w*.92+M*.35)),c.edgeMat.opacity=.2+w*.62+M*.16,c.sealMat.opacity=M*.62+w*.34;const E=1.66+a*.72+w*.12,F=-.24-r*.34-a*(.48+d%2*.18);c.strut.position.set(Math.cos(c.mid)*E,Math.sin(c.mid)*E,F),c.strutMat.uniforms.highlight.value=w*.7,c.strutMat.uniforms.mark.value=M*.5}const m=.16+n*.94;this.irisGroup.position.z=.03+a*.46;for(let d=0;d<lt;d++){const c=this.irisBlades[d],w=1.34+a*.28;c.pivot.position.set(Math.cos(c.angle)*w,Math.sin(c.angle)*w,c.baseZ+a*c.zFan),c.pivot.rotation.z=c.angle-m}this.frontRingGroup.position.z=.24+r*.78+a*1.12,this.frontRingGroup.rotation.z=this.time*.065*i,this.frontRingGroup.rotation.x=-a*.08,this.vernierGroup.position.z=-.05+a*.18,this.vernierGroup.rotation.z=-this.time*.042*i-this.agitation*.12,this.vernierGroup.rotation.y=a*.1,this.rearRingGroup.position.z=-.32-r*.85-a*1.24,this.rearRingGroup.rotation.z=-this.time*.032*i,this.rearRingGroup.rotation.x=a*.12,this.coreMat.uniforms.time.value=this.time,this.coreMat.uniforms.exposure.value=g,this.coreMesh.rotation.y=this.time*.24*i,this.coreMesh.rotation.x=Math.sin(this.time*.18*i)*.35,this.coreCage.rotation.y=-this.time*.32*i,this.coreCage.rotation.z=this.time*.14*i,this.coreCage.material.opacity=.12+g*.26,this.coreReticle.rotation.x=Math.PI*.5+Math.sin(this.time*.3*i)*.25,this.coreReticle.rotation.y=this.time*.28*i,this.coreReticle.material.opacity=.1+g*.24;for(let d=0;d<this.metalMaterials.length;d++){const c=this.metalMaterials[d].uniforms;c.time.value=this.time,c.coreExposure.value=g,c.flareAngle.value=this.flareTheta,c.flareAmt.value=this.flareAmt}const f=Math.max(0,Math.min(1,(a-.15)/.65));this.guideMat.uniforms.opacity.value=f*.24;const p=this.incomingMat.uniforms;p.time.value=this.time,p.iris.value=n,p.fracture.value=a,p.cov.value=this.covSmooth,p.agitation.value=this.agitation;const v=this.braidMat.uniforms;if(v.time.value=this.time,v.iris.value=n,v.fracture.value=a,v.cov.value=this.covSmooth,v.agitation.value=this.agitation,this.arcMat.uniforms.flareAngle.value=this.flareTheta,this.arcMat.uniforms.flareAmt.value=this.flareAmt,this.shadowBlob){this.shadowBlob.material.opacity=.85-a*.35;const d=1+a*.28+r*.12;this.shadowBlob.scale.set(d,d,1)}this.dust.update()}getScene(){return this.scene}dispose(){this.scene.traverse(t=>{t.geometry&&t.geometry.dispose(),t.material&&(Array.isArray(t.material)?t.material.forEach(e=>e.dispose()):t.material.dispose())})}}ht(Ft,"renderProfile",{maxPixelRatio:x.low?1.25:1.5,adaptive:x.low?null:{budgetMs:18,ladder:[1.25,1]}});const Ct={specimen:le,loom:Ft},ve=.05,At=2,we=1.5;class ye{constructor(t,e,o,{budgetMs:i,ladder:s}){this.renderer=t,this.post=e,this.budgetMs=i,this.ladder=s.filter(n=>n<o),this.ema=0,this.warmup=At,this.overBudgetFor=0}reset(){this.ema=0,this.warmup=At,this.overBudgetFor=0}update(t){if(this.ladder.length===0)return;const e=t*1e3;if(this.ema=this.ema===0?e:this.ema+(e-this.ema)*ve,this.warmup>0){this.warmup-=t;return}if(this.ema>this.budgetMs){if(this.overBudgetFor+=t,this.overBudgetFor>=we){const o=this.ladder.shift();this.renderer.setPixelRatio(o),this.post.setPixelRatio(o),this.reset()}}else this.overBudgetFor=0}}class xe{constructor(){this.decayRate=.003,this.lastDecayTime=Date.now()}update(t){if(y.idleTime>0){const e=this.decayRate*t;y.incrementDecay(e)}}forceDecay(t){y.incrementDecay(t)}getDecayLevel(){return y.getDecayLevel()}reset(){y.decayLevel=.3}}class Me{constructor(){this.root=document.getElementById("telemetry"),this.decayEl=document.getElementById("t-decay"),this.sessionEl=document.getElementById("t-session"),this.woundsEl=document.getElementById("t-wounds"),this.statusEl=document.getElementById("t-status"),this.accum=0,this.flashUntil=0,this.flashText="",this.scalar=Q.active.persistScalar}flash(t,e=4){this.flashText=t,this.flashUntil=performance.now()+e*1e3}update(t){if(!this.root||(this.accum+=t,this.accum<.25))return;this.accum=0;const e=y.getDecayLevel();if(this.decayEl&&(this.decayEl.textContent=`${(e*100).toFixed(1)}%`,this.decayEl.classList.toggle("critical",!this.scalar.inverse&&e>.55)),this.sessionEl){const o=Math.floor(y.getSessionDuration()),i=String(Math.floor(o/60)).padStart(2,"0"),s=String(o%60).padStart(2,"0");this.sessionEl.textContent=`${i}:${s}`}if(this.woundsEl){const o=y.totalWounds||"··";this.woundsEl.textContent=`${y.visitedWounds.size}/${o}`}this.statusEl&&(performance.now()<this.flashUntil?(this.statusEl.textContent=this.flashText,this.statusEl.className="degrading"):y.idleTime>3?(this.statusEl.textContent=this.scalar.statusActive,this.statusEl.className="degrading"):(this.statusEl.textContent=this.scalar.statusStable,this.statusEl.className=""))}}N.registerPlugin(oe);class Pt{constructor(){this.lens=Q.active,this.renderer=null,this.camera=null,this.scene=null,this.post=null,this.audioManager=null,this.decaySystem=null,this.cursor=null,this.telemetry=null,this.panelTitleScramble=null,this.clock=new Qt,this.isRunning=!1,this.smoothedScroll=0,this.lastRawScroll=0,this.scrollVelocity=0,this.mouse=new Et,this.currentSection=-1,this.hiddenAt=0,this.sections=[],this.projects=[],this.scrollProgressEl=null,this.init()}async init(){var i,s,n;if(Q.applyCopy(this.lens),this.applyLensChrome(),this.setupLensSwitch(),this.contacts=this.loadIdentity(),!ae()){(i=document.getElementById("loading-screen"))==null||i.classList.add("hidden"),(s=document.getElementById("webgl-fallback"))==null||s.classList.add("visible");return}const t=this.runBootSequence();this.SceneClass=Ct[this.lens.scene]||Ct.specimen,this.setupRenderer(),this.setupCamera(),this.decaySystem=new xe,this.audioManager=new se,this.cursor=new _t,this.telemetry=new Me,this.scene=new this.SceneClass(this.camera,this.lens),x.postProcessing&&(this.post=new ne(this.renderer,this.camera,this.lens));const e=(n=this.SceneClass.renderProfile)==null?void 0:n.adaptive;e&&this.post&&(this.adaptiveRes=new ye(this.renderer,this.post,this.basePixelRatio,e)),this.scene.onImpact=r=>{var a;return(a=this.post)==null?void 0:a.triggerGlitch(r)};const o=document.getElementById("gate-intercepts");this.scene.onRejection=r=>{o&&(o.textContent=String(r).padStart(2,"0"),o.classList.remove("ping"),o.offsetWidth,o.classList.add("ping"))},this.scrollProgressEl=document.getElementById("scroll-progress"),await this.loadContent(),this.restoreScars(),this.sections=Array.from(document.querySelectorAll("main section")),this.buildSectionNav(),this.setupReveals(),this.setupPanel(),this.setupUI(),this.refreshSectionAnchors(),window.addEventListener("mousemove",r=>{this.mouse.x=r.clientX/window.innerWidth*2-1,this.mouse.y=-(r.clientY/window.innerHeight)*2+1,y.recordInteraction()},{passive:!0}),window.addEventListener("scroll",()=>y.recordInteraction(),{passive:!0}),this._onResize=this.onResize.bind(this),window.addEventListener("resize",this._onResize),this.setupVisibilityHandling(),await t,this.hideLoadingScreen(),this.isRunning=!0,this.animate()}runBootSequence(){const t=document.getElementById("boot-log"),e=document.getElementById("boot-progress-fill");if(!t||!e)return Promise.resolve();const o=this.lens.bootLines,i=x.reducedMotion?45:115;return new Promise(s=>{o.forEach((n,r)=>{setTimeout(()=>{const a=document.createElement("div");a.innerHTML=n,t.appendChild(a),e.style.width=`${(r+1)/o.length*100}%`,r===o.length-1&&setTimeout(s,220)},i*(r+1))})})}applyLensChrome(){const t=document.querySelector(".boot-header");t&&(t.textContent=this.lens.bootHeader);const e=document.querySelector("#webgl-fallback h1");e&&this.lens.copy.fallbackTitle&&(e.textContent=this.lens.copy.fallbackTitle),document.title=this._baseTitle()}_baseTitle(){const t=this.lens.copy.heroTitle.replace(/<[^>]+>/g," ").replace(/\s+/g," ").trim();return`${this.lens.label} · ${t}`}setupLensSwitch(){Ht.setSwitchHandler(t=>this.switchLens(t))}switchLens(t){var o,i,s,n;Q.setActive(t),(o=this.telemetry)==null||o.flash("RECONFIGURING LENS",3),(i=this.post)==null||i.triggerGlitch(.7),(n=(s=this.audioManager)==null?void 0:s.glitchBurst)==null||n.call(s);const e=document.createElement("div");e.style.cssText="position:fixed;inset:0;z-index:9999;background:#050506;opacity:0;transition:opacity 0.55s ease;pointer-events:none",document.body.appendChild(e),requestAnimationFrame(()=>{e.style.opacity="1"}),y.save(),setTimeout(()=>window.location.reload(),620)}hideLoadingScreen(){const t=document.getElementById("loading-screen");t&&setTimeout(()=>t.classList.add("hidden"),250)}setupRenderer(){const t=document.getElementById("canvas-container");this.renderer=new Jt({antialias:!x.postProcessing,alpha:!1,powerPreference:"high-performance"}),this.renderer.setSize(window.innerWidth,window.innerHeight);const e=this.SceneClass.renderProfile;this.basePixelRatio=Math.min(window.devicePixelRatio,(e==null?void 0:e.maxPixelRatio)??x.maxPixelRatio),this.renderer.setPixelRatio(this.basePixelRatio),this.renderer.toneMapping=te,this.renderer.toneMappingExposure=this.lens.id==="devsecops"?1:1.15,t.appendChild(this.renderer.domElement)}setupCamera(){this.camera=new ee(45,window.innerWidth/window.innerHeight,.1,100)}loadIdentity(){return fetch("/portfolio/data/cv.json").then(t=>t.json()).then(t=>{var i;const e={email:`mailto:${t.contact.email}`,linkedin:t.contact.linkedin};document.querySelectorAll("[data-contact]").forEach(s=>{e[s.dataset.contact]&&(s.href=e[s.dataset.contact])});const o=document.getElementById("portfolio-name");return o&&((i=t.identity)!=null&&i.name)&&(o.textContent=`Engineer: ${t.identity.name}`),e}).catch(()=>({}))}async loadContent(){const t="/portfolio/",[e,o,i,s]=await Promise.all([fetch(`${t}data/projects.json`).then(n=>n.json()).catch(()=>[]),fetch(`${t}data/philosophy.json`).then(n=>n.json()).catch(()=>[]),fetch(`${t}data/socials.json`).then(n=>n.json()).catch(()=>[]),this.contacts]);this.projects=e,y.totalWounds=e.length,this.renderCaseRows(e),this.renderQuotes(o),this.renderSocials(i,s)}renderCaseRows(t){const e=document.getElementById("case-list");e&&t.forEach((o,i)=>{const s=document.createElement("button");s.className="case-row",s.dataset.index=i,s.dataset.reveal="",y.hasVisitedWound(o.id)&&s.classList.add("examined"),s.innerHTML=`
        <span class="c-idx">${String(i+1).padStart(3,"0")}</span>
        <span class="c-main">
          <span class="c-title">${o.title}</span>
          ${o.impact?`<span class="c-impact">${o.impact}</span>`:""}
        </span>
        <span class="c-class">${o.type||""}</span>
        <span class="c-year">${o.year||""}</span>
        <span class="c-arrow">→</span>
      `,s.addEventListener("mouseenter",()=>{var n;this.scene.setHighlight(i,!0),(n=this.audioManager)==null||n.hoverTick()}),s.addEventListener("mouseleave",()=>{this.scene.setHighlight(i,!1)}),s.addEventListener("click",()=>this.openCase(i)),e.appendChild(s)})}renderQuotes(t){const e=document.getElementById("quote-list");e&&t.forEach((o,i)=>{const s=document.createElement("blockquote");s.className="quote",s.dataset.reveal="",s.innerHTML=`
        <span class="q-idx">0${i+1}</span>
        <span>${o.text}</span>
      `,e.appendChild(s)})}renderSocials(t,e={}){const o=document.getElementById("socials");o&&t.forEach(i=>{const s=document.createElement("a");s.href=e[i.id]||i.url,s.target="_blank",s.rel="noopener",s.textContent=i.label||i.id,o.appendChild(s)})}restoreScars(){this.projects.forEach((t,e)=>{y.hasVisitedWound(t.id)&&this.scene.setMark(e,!0)})}setupPanel(){var t,e;(t=document.getElementById("panel-close"))==null||t.addEventListener("click",()=>this.closeCase()),(e=document.getElementById("panel-scrim"))==null||e.addEventListener("click",()=>this.closeCase()),window.addEventListener("keydown",o=>{o.key==="Escape"&&this.closeCase()})}openCase(t){var n,r,a,l;const e=this.projects[t];if(!e)return;const o=document.getElementById("panel-meta");o&&(o.textContent=`Case ${e.id.toUpperCase()} // Class: ${(e.type||"unknown").toUpperCase()}${e.year?` // ${e.year}`:""}`);const i=document.getElementById("panel-title");this.panelTitleScramble||(this.panelTitleScramble=new ie(i)),this.panelTitleScramble.setText(e.title);const s=document.getElementById("panel-impact");s&&(s.textContent=e.impact||"",s.style.display=e.impact?"":"none"),document.getElementById("panel-context").textContent=e.context,document.getElementById("panel-threat").textContent=e.threat,document.getElementById("panel-action").textContent=e.action,document.getElementById("panel-tradeoff").textContent=e.tradeoff,document.body.classList.add("panel-open"),(n=document.getElementById("project-panel"))==null||n.setAttribute("aria-hidden","false"),y.markWoundVisited(e.id,{examined:!0}),this.scene.setMark(t),(r=document.querySelector(`.case-row[data-index="${t}"]`))==null||r.classList.add("examined"),(a=this.audioManager)==null||a.click(),(l=this.post)==null||l.triggerGlitch(this.lens.id==="devsecops"?.12:.45)}closeCase(){var t;document.body.classList.remove("panel-open"),(t=document.getElementById("project-panel"))==null||t.setAttribute("aria-hidden","true")}buildSectionNav(){const t=document.getElementById("section-nav");if(!t)return;const e=this.lens.id==="devsecops"?["Index","System","Disciplines","Doctrine","Contact"]:["Index","Specimen","Incidents","Doctrine","Contact"];this.sections.forEach((o,i)=>{const s=document.createElement("button");s.innerHTML=`
        <span class="nav-label">${e[i]||o.dataset.name||""}</span>
        <span class="nav-idx">0${i}</span>
        <span class="nav-tick" aria-hidden="true"></span>
      `,s.addEventListener("click",()=>{o.scrollIntoView({behavior:x.reducedMotion?"auto":"smooth"})}),t.appendChild(s)}),this.navButtons=Array.from(t.children)}setupReveals(){x.reducedMotion||N.utils.toArray("[data-reveal]").forEach(t=>{N.from(t,{y:22,opacity:0,duration:.85,ease:"power3.out",clearProps:"transform",scrollTrigger:{trigger:t,start:"top 90%",once:!0}})})}refreshSectionAnchors(){const t=window.innerHeight,e=Math.max(1,document.documentElement.scrollHeight-t),o=this.sections.map(i=>{const s=i.offsetTop+i.offsetHeight/2-t/2;return Math.min(1,Math.max(0,s/e))});this.scene.setSectionAnchors(o)}updateCurrentSection(){var o,i,s,n,r;const t=window.scrollY+window.innerHeight*.5;let e=0;for(let a=0;a<this.sections.length;a++)t>=this.sections[a].offsetTop&&(e=a);if(e!==this.currentSection&&(this.currentSection=e,document.body.dataset.section=String(e),(o=this.post)==null||o.setSection(e),this.lens.id!=="devsecops"&&((i=this.post)==null||i.triggerGlitch(.5),(s=this.audioManager)==null||s.glitchBurst()),(n=this.audioManager)==null||n.setSection(e),(r=this.navButtons)==null||r.forEach((a,l)=>{a.classList.toggle("active",l===e)}),e===this.sections.length-1)){const a=document.getElementById("footer-decay");if(a){const l=(y.getDecayLevel()*100).toFixed(1);a.textContent=this.lens.footerClose(l,y.visitedWounds.size,y.totalWounds)}}}setupUI(){var e;const t=document.getElementById("sound-toggle");t&&(t.addEventListener("click",async()=>{const o=!t.classList.contains("on");t.classList.toggle("on",o),t.textContent=o?"Sound: On":"Sound: Off",await this.audioManager.setMuted(!o),o&&this.audioManager.setSection(Math.max(0,this.currentSection))}),this.magnetize(t)),this.lens.flashReturn&&y.decayedWhileAway>.002&&((e=this.telemetry)==null||e.flash(this.lens.flashReturn,6)),console.log(`%c${this.lens.console.title}`,`color:${this.lens.theme.accent}; font-family:monospace; font-size:13px; font-weight:bold;`),console.log(`%c${this.lens.console.body}`,"color:#8a8a8a; font-family:monospace; font-size:11px;")}magnetize(t,e=80,o=.35){x.reducedMotion||x.isMobile||window.addEventListener("mousemove",i=>{const s=t.getBoundingClientRect(),n=s.left+s.width/2,r=s.top+s.height/2,a=i.clientX-n,l=i.clientY-r,g=Math.hypot(a,l);if(g<e){const m=1-g/e;t.style.transform=`translate(${a*m*o}px, ${l*m*o}px)`}else t.style.transform&&(t.style.transform="")},{passive:!0})}setupVisibilityHandling(){this._onVisibility=()=>{var t,e,o;if(document.visibilityState==="hidden")y.save(),this.hiddenAt=performance.now(),this._savedTitle=document.title,document.title=this.lens.titleAway;else{if(document.title=this._savedTitle||this._baseTitle(),(t=this.adaptiveRes)==null||t.reset(),this.hiddenAt&&this.lens.persistScalar.decayWhileAway){const i=(performance.now()-this.hiddenAt)/1e3,s=Math.min(.02,i*2e-4);s>5e-4&&(this.decaySystem.forceDecay(s),this.lens.flashAway&&((e=this.telemetry)==null||e.flash(this.lens.flashAway)),(o=this.post)==null||o.triggerGlitch(.5))}this.hiddenAt=0}},document.addEventListener("visibilitychange",this._onVisibility),window.addEventListener("beforeunload",()=>y.save())}onResize(){var o;const t=window.innerWidth,e=window.innerHeight;this.camera.aspect=t/e,this.camera.updateProjectionMatrix(),this.renderer.setSize(t,e),(o=this.post)==null||o.resize(t,e),this.refreshSectionAnchors()}animate(){var s,n,r,a;if(!this.isRunning)return;requestAnimationFrame(this.animate.bind(this));const t=Math.min(this.clock.getDelta(),.05),e=Math.max(1,document.documentElement.scrollHeight-window.innerHeight),o=Math.min(1,window.scrollY/e),i=1-Math.exp(-t*5.2);if(this.smoothedScroll+=(o-this.smoothedScroll)*i,this.scrollProgressEl&&(this.scrollProgressEl.style.transform=`scaleX(${this.smoothedScroll.toFixed(4)})`),t>0){const l=Math.abs(o-this.lastRawScroll)/t,g=1-Math.exp(-t*6);this.scrollVelocity+=(Math.min(1,l*2.5)-this.scrollVelocity)*g}this.lastRawScroll=o,(s=this.post)==null||s.setScrollVelocity(this.scrollVelocity),(n=this.audioManager)==null||n.setScrollVelocity(this.scrollVelocity),this.scene.setAgitation(this.scrollVelocity),this.updateCurrentSection(),this.decaySystem.update(t),this.scene.update(t,this.smoothedScroll,this.mouse),(r=this.telemetry)==null||r.update(t),this.post?this.post.render(t,this.scene.getScene()):this.renderer.render(this.scene.getScene(),this.camera),(a=this.adaptiveRes)==null||a.update(t)}dispose(){var t,e,o;this.isRunning=!1,y.save(),(t=this.scene)==null||t.dispose(),(e=this.post)==null||e.dispose(),(o=this.cursor)==null||o.dispose(),window.removeEventListener("resize",this._onResize),document.removeEventListener("visibilitychange",this._onVisibility)}}document.readyState==="loading"?document.addEventListener("DOMContentLoaded",()=>{new Pt}):new Pt;
