try{
(()=>{var Un=Object.defineProperty;var k=(e,t,o)=>()=>{if(o)throw o[0];try{return e&&(t=e(e=0)),t}catch(r){throw o=[r],r}};var Xo=(e,t)=>{for(var o in t)Un(e,o,{get:t[o],enumerable:!0})};var d=k(()=>{});var _,f=k(()=>{_={NODE_ENV:"production",NODE_PATH:[],STORYBOOK:"true",PUBLIC_URL:".",STORYBOOK_CLI:"true"}});var g=k(()=>{});var dt={};Xo(dt,{Children:()=>Yn,Component:()=>$t,Fragment:()=>O,Profiler:()=>jn,PureComponent:()=>Kn,StrictMode:()=>Xn,Suspense:()=>Jt,__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED:()=>Zn,act:()=>qn,cloneElement:()=>$n,createContext:()=>Jn,createElement:()=>Qn,createFactory:()=>ei,createRef:()=>ti,default:()=>Be,forwardRef:()=>oi,isValidElement:()=>ri,lazy:()=>Qt,memo:()=>ni,startTransition:()=>ii,unstable_act:()=>ai,useCallback:()=>J,useContext:()=>si,useDebugValue:()=>ci,useDeferredValue:()=>li,useEffect:()=>Z,useId:()=>pi,useImperativeHandle:()=>ui,useInsertionEffect:()=>di,useLayoutEffect:()=>fi,useMemo:()=>he,useReducer:()=>gi,useRef:()=>hi,useState:()=>K,useSyncExternalStore:()=>mi,useTransition:()=>vi,version:()=>bi});var Be,Yn,$t,O,jn,Kn,Xn,Jt,Zn,qn,$n,Jn,Qn,ei,ti,oi,ri,Qt,ni,ii,ai,J,si,ci,li,Z,pi,ui,di,fi,he,gi,hi,K,mi,vi,bi,De=k(()=>{d();f();g();Be=__REACT__,{Children:Yn,Component:$t,Fragment:O,Profiler:jn,PureComponent:Kn,StrictMode:Xn,Suspense:Jt,__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED:Zn,act:qn,cloneElement:$n,createContext:Jn,createElement:Qn,createFactory:ei,createRef:ti,forwardRef:oi,isValidElement:ri,lazy:Qt,memo:ni,startTransition:ii,unstable_act:ai,useCallback:J,useContext:si,useDebugValue:ci,useDeferredValue:li,useEffect:Z,useId:pi,useImperativeHandle:ui,useInsertionEffect:di,useLayoutEffect:fi,useMemo:he,useReducer:gi,useRef:hi,useState:K,useSyncExternalStore:mi,useTransition:vi,version:bi}=__REACT__});var Va,Ya,ja,Ka,Xa,Za,qa,$a,Ja,Qa,es,ts,Y,os,rs,ns,is,as,v,ss,cs,ls,ps,us,ds,fs,gs,hs,ms,ft=k(()=>{d();f();g();Va=__STORYBOOK_THEMING__,{CacheProvider:Ya,ClassNames:ja,Global:Ka,ThemeProvider:Xa,background:Za,color:qa,convert:$a,create:Ja,createCache:Qa,createGlobal:es,createReset:ts,css:Y,darken:os,ensure:rs,getPreferredColorScheme:ns,ignoreSsrWarning:is,isPropValid:as,jsx:v,keyframes:ss,lighten:cs,srOnlyStyles:ls,srOnlyUnsetStyles:ps,styled:us,themes:ds,tokens:fs,typography:gs,useTheme:hs,withTheme:ms}=__STORYBOOK_THEMING__});var xs,_s,Is,Cs,ks,Zo,Ss,qo,Ps,gt,Es,Fs,Ts,Ns,Rs,Ms,As,Ls,Bs,Ds,Os,zs,Hs,Ws,Gs,Us,Vs,Ys,js,Oe,Ks,Xs,Zs,qs,$s,te,Js,Qs,ec,tc,oc,rc,nc,$o,ic,ac,sc,cc,lc,pc,uc,dc,fc,gc,hc,mc,vc,Jo,bc,yc,wc,xc,_c,Ic,Cc,kc,Sc,Pc,Ec,Fc,Tc,Nc,Rc,Mc,Ac,Lc,ht=k(()=>{d();f();g();xs=__STORYBOOK_COMPONENTS__,{A:_s,AbstractToolbar:Is,ActionBar:Cs,ActionList:ks,AddonPanel:Zo,Badge:Ss,Bar:qo,Blockquote:Ps,Button:gt,Card:Es,ClipboardCode:Fs,Code:Ts,Collapsible:Ns,DL:Rs,Div:Ms,DocumentWrapper:As,EmptyTabContent:Ls,ErrorFormatter:Bs,Form:Ds,H1:Os,H2:zs,H3:Hs,H4:Ws,H5:Gs,H6:Us,HR:Vs,Img:Ys,LI:js,Link:Oe,Loader:Ks,Modal:Xs,ModalDecorator:Zs,OL:qs,P:$s,Placeholder:te,Popover:Js,PopoverProvider:Qs,Pre:ec,ProgressSpinner:tc,ResetWrapper:oc,ScrollArea:rc,Select:nc,Separator:$o,Spaced:ic,Span:ac,StatelessTab:sc,StatelessTabList:cc,StatelessTabPanel:lc,StatelessTabsView:pc,StorybookIcon:uc,StorybookLogo:dc,SyntaxHighlighter:fc,TT:gc,TabList:hc,TabPanel:mc,Table:vc,TabsView:Jo,ToggleButton:bc,Toolbar:yc,Tooltip:wc,TooltipNote:xc,TooltipProvider:_c,UL:Ic,Zoom:Cc,codeCommon:kc,components:Sc,convertToReactAriaPlacement:Pc,createCopyToClipboardFunction:Ec,getStoryHref:Fc,interleaveSeparators:Tc,nameSpaceClassNames:Nc,resetComponents:Rc,useCopyButton:Mc,useTabsState:Ac,withReset:Lc}=__STORYBOOK_COMPONENTS__});function Ii(e,t){let o=new URL(e);o.hostname=o.hostname.replace(/^www\./,"embed."),o.searchParams.delete("embed_origin"),o.searchParams.set("embed-host",t);for(let[r,n]of o.searchParams)o.searchParams.delete(r),o.searchParams.set(r.replace(/_/g,"-"),n);return o.href}var mt,yi,wi,xi,eo,_i,Qo,vt=k(()=>{d();f();g();De();ft();ht();mt=({config:e,defer:t=!1})=>{let[o,r]=K(t?void 0:e.url),[n,i]=K(!1);return Z(()=>{if(!t)return;let c=requestAnimationFrame(()=>{r(e.url)});return()=>cancelAnimationFrame(c)},[t,e.url]),Z(()=>{i(!1)},[o]),v("div",{css:yi},!n&&v(te,{css:wi},"Loading..."),v("iframe",{css:xi,src:o,allowFullScreen:e.allowFullscreen,onLoad:()=>i(!0)}))},yi=Y`
  position: absolute;
  top: 0;
  right: 0;
  bottom: 0;
  left: 0;

  overflow: hidden;
`,wi=Y`
  position: absolute;
  top: 50%;
  left: 50%;

  transform: translate(-50%, -50%);
`,xi=Y`
  position: relative;
  width: 100%;
  height: 100%;
  border: none;

  z-index: 1;
`,eo=/https:\/\/[\w.-]+\.?figma.com\/([\w-]+)\/([0-9a-zA-Z]{22,128})(?:\/.*)?$/,_i=e=>eo.test(e),Qo=({config:e})=>{let t=he(()=>_i(e.url)?{url:Ii(e.url,e.embedHost||location.hostname),allowFullscreen:e.allowFullscreen}:(console.warn(`[storybook-addon-designs] The URL you specified is not valid Figma URL.
The addon fallbacks to normal iframe mode.For more detail, please check <https://www.figma.com/developers/embed>.`),e),[e.url,e.allowFullscreen,e.embedHost]);return v(mt,{defer:!0,config:t})}});function E(e){let t=new T(void 0);return R(()=>{t.set(e())}),t}function R(e){new ro(e).run()}var ir,le,ze,T,ro,X=k(()=>{d();f();g();le=[],ze=Symbol(),T=class{constructor(t){this.value=t,this[ir]=new Set}set(t){if(t===this.value)return;for(let r of this[ze])r.runCleanup();this.value=t;let o=Array.from(this[ze]);this[ze].clear();for(let r of o)r.isDestroyed||r.run(!0)}get(){return le.length>0&&this[ze].add(le[le.length-1]),this.value}once(){return this.value}};ir=ze;ro=class{constructor(t){this.fn=t,this.isDestroyed=!1,this.childComputations=new Set,this.cleanup=null}run(t=!1){var o;this.runCleanup(),this.destroyChildren(),le.length>0&&!t&&le[le.length-1].childComputations.add(this),le.push(this);try{this.cleanup=(o=this.fn())!==null&&o!==void 0?o:null}finally{le.pop()}}runCleanup(){for(let t of this.childComputations)t.runCleanup();this.cleanup&&(this.cleanup(),this.cleanup=null)}destroy(){this.runCleanup(),this.isDestroyed=!0,this.destroyChildren()}destroyChildren(){for(let t of this.childComputations)t.destroy();this.childComputations.clear()}}});function p(e,t){return o=>{t instanceof T?R(()=>{let r=t.get();typeof r=="string"?o.setAttribute(e,r):r===!0?o.setAttribute(e,""):o.removeAttribute(e)}):typeof t=="string"?o.setAttribute(e,t):t===!0&&o.setAttribute(e,"")}}function bt(e,t){return o=>{t instanceof T?R(()=>{o[e]=t.get()}):o[e]=t}}function ar(e){return t=>{requestAnimationFrame(()=>{e instanceof T?R(()=>{e.get()(t)}):e(t)})}}function ne(e){return t=>{for(let o in e){let r=e[o];typeof r=="string"?t.style.setProperty(o,r):r instanceof T?R(()=>{let n=r.get();typeof n=="string"?t.style.setProperty(o,n):n===null&&t.style.removeProperty(o)}):r===null&&t.style.removeProperty(o)}}}function l(...e){return t=>{t.classList.add(...e)}}function L(e,t,o){return r=>{r.addEventListener(e,t,o)}}function Ci(e,t){t===null||typeof t>"u"||(typeof t=="string"?e.appendChild(document.createTextNode(t)):e.appendChild(t))}function sr(e,t,o){for(let r of t)r(e);for(let r of o)if(r instanceof T){let n=document.createTextNode(""),i=document.createTextNode("");e.appendChild(n),e.appendChild(i),R(()=>{let c=r.get(),u=!n.nextSibling||n.nextSibling===i?null:n.nextSibling;if(c===null||typeof c>"u"){u&&u.remove();return}let h=typeof c=="string"?document.createTextNode(c):c;u?u.replaceWith(h):e.insertBefore(h,i)})}else Ci(e,r);return e}function a(e,t=[],o=[]){return sr(document.createElement(e),t,o)}function N(e,t=[],o=[]){return sr(document.createElementNS("http://www.w3.org/2000/svg",e),t,o)}var B=k(()=>{d();f();g();X()});function yt(e){return!!e&&typeof e=="object"&&"r"in e&&Number.isFinite(e.r)&&"g"in e&&Number.isFinite(e.g)&&"b"in e&&Number.isFinite(e.b)&&"a"in e&&Number.isFinite(e.a)}function lr(e){switch(e){case"PASS_THROUGH":case"NORMAL":case"DARKEN":case"MULTIPLY":case"LINEAR_BURN":case"COLOR_BURN":case"LIGHTEN":case"SCREEN":case"LINEAR_DODGE":case"COLOR_DODGE":case"OVERLAY":case"SOFT_LIGHT":case"HARD_LIGHT":case"DIFFERENCE":case"EXCLUSION":case"HUE":case"SATURATION":case"COLOR":case"LUMINOSITY":return!0;default:return!1}}function pr(e){return!!e&&typeof e=="object"&&"x"in e&&Number.isFinite(e.x)&&"y"in e&&Number.isFinite(e.y)}function ki(e){return!!e&&typeof e=="object"&&"type"in e&&typeof e.type=="string"&&"visible"in e&&typeof e.visible=="boolean"&&"radius"in e&&typeof e.radius=="number"}function wt(e){return e.type!=="INNER_SHADOW"&&e.type!=="DROP_SHADOW"?!1:"color"in e&&yt(e.color)&&"blendMode"in e&&lr(e.blendMode)&&"offset"in e&&pr(e.offset)&&(!("spread"in e)||Number.isFinite(e.spread))&&(!("showShadowBehindNode"in e)||typeof e.showShadowBehindNode=="boolean")}function cr(e){return!!e&&typeof e=="object"&&"x"in e&&typeof e.x=="number"&&"y"in e&&typeof e.y=="number"&&"width"in e&&typeof e.width=="number"&&"height"in e&&typeof e.height=="number"}function Si(e){return!!e&&typeof e=="object"&&"position"in e&&typeof e.position=="number"&&"color"in e&&yt(e.color)}function Pi(e){return!!e&&typeof e=="object"&&"type"in e&&typeof e.type=="string"&&(!("visible"in e)||typeof e.visible=="boolean")&&(!("opacity"in e)||typeof e.opacity=="number")&&"blendMode"in e&&lr(e.blendMode)}function Ei(e){return e.type==="SOLID"&&"color"in e&&yt(e.color)}function Ti(e){return Fi.test(e.type)&&"gradientHandlePositions"in e&&Array.isArray(e.gradientHandlePositions)&&e.gradientHandlePositions.every(pr)&&"gradientStops"in e&&Array.isArray(e.gradientStops)&&e.gradientStops.every(Si)}function Ni(e){if(!("scaleMode"in e))return!1;switch(e.scaleMode){case"FILL":case"FIT":case"TILE":case"STRETCH":return!0;default:return!1}}function Ri(e){switch(e.type){case"VIDEO":case"EMOJI":return!0;default:return!1}}function ur(e){return Pi(e)?Ei(e)||Ti(e)||Ni(e)||Ri(e):!1}function Mi(e){return"backgroundColor"in e&&yt(e.backgroundColor)}function no(e){return"fills"in e&&Array.isArray(e.fills)&&e.fills.every(ur)}function dr(e){if(!("strokeAlign"in e))return!1;switch(e.strokeAlign){case"INSIDE":case"OUTSIDE":case"CENTER":break;default:return!1}return"strokes"in e&&Array.isArray(e.strokes)&&e.strokes.every(ur)&&"strokeWeight"in e&&Number.isFinite(e.strokeWeight)&&(!("strokeDashes"in e)||Array.isArray(e.strokeDashes)&&e.strokeDashes.every(Number.isFinite))}function xt(e){return"effects"in e&&Array.isArray(e.effects)&&e.effects.every(ki)}function fr(e){return"characters"in e&&typeof e.characters=="string"}function _t(e){return"style"in e&&typeof e.style=="object"&&!!e.style&&"fontFamily"in e.style&&typeof e.style.fontFamily=="string"}function q(e){return"absoluteBoundingBox"in e&&cr(e.absoluteBoundingBox)&&(!("absoluteRenderBounds"in e)||cr(e.absoluteRenderBounds))}function It(e){return"paddingTop"in e&&Number.isFinite(e.paddingTop)&&"paddingRight"in e&&Number.isFinite(e.paddingRight)&&"paddingBottom"in e&&Number.isFinite(e.paddingBottom)&&"paddingLeft"in e&&Number.isFinite(e.paddingLeft)}function Ct(e){return"horizontalPadding"in e&&Number.isFinite(e.horizontalPadding)&&"verticalPadding"in e&&Number.isFinite(e.verticalPadding)}function io(e){return"children"in e&&Array.isArray(e.children)&&e.children.every(Ai)}function He(e){return"cornerRadius"in e&&typeof e.cornerRadius=="number"}function We(e){return"rectangleCornerRadii"in e&&Array.isArray(e.rectangleCornerRadii)&&e.rectangleCornerRadii.length===4}function Ai(e){return typeof e=="object"&&!!e&&"id"in e&&typeof e.id=="string"&&"name"in e&&typeof e.name=="string"&&(!("visible"in e)||typeof e.visible=="boolean")&&"type"in e&&typeof e.type=="string"}function*Ge(e){if(yield e,io(e))for(let t of e.children)for(let o of Ge(t))yield o}function Li(e){return e.type==="CANVAS"&&io(e)&&Mi(e)}function*ao(e){if(Li(e)){yield e;return}if(io(e))for(let t of e.children)for(let o of ao(t))yield o}var Fi,ke=k(()=>{d();f();g();Fi=/^GRADIENT_(LINEAR|RADIAL|ANGULAR|DIAMOND)$/});function U(e,t=0){if(t===0)return Math.round(e);let o=Math.pow(10,t);return Math.round(e*o)/o}function gr(e,t){let o=so(e,t);return Math.min(t.max,o>e?o:o*2)}function hr(e,t){let o=so(e,t);return Math.max(t.min,o<e?o:o/2)}function so(e,t){return e<t.min?t.min:e>t.max?t.max:e<1?1/so(1/e,t):2**Math.round(Math.log(e)/Math.log(2))}var Se=k(()=>{d();f();g()});var G,kt,pe,Pe,ue,Ee,St,mr=k(()=>{d();f();g();G=function(e,t,o,r){if(o==="a"&&!r)throw new TypeError("Private accessor was defined without a getter");if(typeof t=="function"?e!==t||!r:!t.has(e))throw new TypeError("Cannot read private member from an object whose class did not declare it");return o==="m"?r:o==="a"?r.call(e):r?r.value:t.get(e)},kt=function(e,t,o,r,n){if(r==="m")throw new TypeError("Private method is not writable");if(r==="a"&&!n)throw new TypeError("Private accessor was defined without a setter");if(typeof t=="function"?e!==t||!n:!t.has(e))throw new TypeError("Cannot write private member to an object whose class did not declare it");return r==="a"?n.call(e,o):n?n.value=o:t.set(e,o),o},St=class{constructor(){pe.set(this,1/0),Pe.set(this,-1/0),ue.set(this,1/0),Ee.set(this,-1/0)}addNode(t){if(t.visible===!1)return;let o=t.absoluteRenderBounds||t.absoluteBoundingBox;kt(this,pe,Math.min(G(this,pe,"f"),o.x),"f"),kt(this,Pe,Math.max(G(this,Pe,"f"),o.x+o.width),"f"),kt(this,ue,Math.min(G(this,ue,"f"),o.y),"f"),kt(this,Ee,Math.max(G(this,Ee,"f"),o.y+o.height),"f")}measure(){return{x:Number.isFinite(G(this,pe,"f"))?G(this,pe,"f"):NaN,y:Number.isFinite(G(this,ue,"f"))?G(this,ue,"f"):NaN,width:Number.isFinite(G(this,Pe,"f"))&&Number.isFinite(G(this,pe,"f"))?G(this,Pe,"f")-G(this,pe,"f"):NaN,height:Number.isFinite(G(this,Ee,"f"))&&Number.isFinite(G(this,ue,"f"))?G(this,Ee,"f")-G(this,ue,"f"):NaN}}};pe=new WeakMap,Pe=new WeakMap,ue=new WeakMap,Ee=new WeakMap});function vr(e){return{top:e.y,right:e.x+e.width,bottom:e.y+e.height,left:e.x}}function br(e,t){let o=vr(e),r=vr(t),n=!(o.top>r.bottom||o.bottom<r.top),i=!(o.left>r.right||o.right<r.left);if(i&&n){let b={x:(Math.max(o.left,r.left)+Math.min(o.right,r.right))/2,y:(Math.max(o.top,r.top)+Math.min(o.bottom,r.bottom))/2};return[{points:[{x:o.left,y:b.y},{x:r.left,y:b.y}]},{points:[{x:o.right,y:b.y},{x:r.right,y:b.y}]},{points:[{y:o.top,x:b.x},{y:r.top,x:b.x}]},{points:[{y:o.bottom,x:b.x},{y:r.bottom,x:b.x}]}]}let c=o.left>r.right,u=o.top>r.bottom,h={x:e.x+e.width/2,y:e.y+e.height/2};return[i?null:{points:[{x:c?o.left:o.right,y:h.y},{x:c?r.right:r.left,y:h.y}],bisector:n?void 0:[{x:c?r.right:r.left,y:h.y},{x:c?r.right:r.left,y:u?r.bottom:r.top}]},n?null:{points:[{y:u?o.top:o.bottom,x:h.x},{y:u?r.bottom:r.top,x:h.x}],bisector:i?void 0:[{y:u?r.bottom:r.top,x:h.x},{y:u?r.bottom:r.top,x:c?r.right:r.left}]}].filter(b=>!!b)}var yr=k(()=>{d();f();g()});function wr(e){if(e.absoluteRenderBounds)return e.absoluteRenderBounds;let t=null;for(let o of Ge(e)){if(o.visible===!1||!q(o))continue;let r=Bi(o);if(!t){t=r;continue}t.minX=Math.min(t.minX,r.minX),t.minY=Math.min(t.minY,r.minY),t.maxX=Math.max(t.maxX,r.maxX),t.maxY=Math.max(t.maxY,r.maxY)}return t?{x:t.minX,y:t.minY,width:t.maxX-t.minX,height:t.maxY-t.minY}:e.absoluteBoundingBox}function Bi(e){if(!xt(e))return{minX:e.absoluteBoundingBox.x,maxX:e.absoluteBoundingBox.x+e.absoluteBoundingBox.width,minY:e.absoluteBoundingBox.y,maxY:e.absoluteBoundingBox.y+e.absoluteBoundingBox.height};let t={top:0,right:0,bottom:0,left:0};for(let o of e.effects)if(o.visible!==!1){if(wt(o)&&o.type==="DROP_SHADOW"){t.left=Math.max(t.left,o.radius-o.offset.x),t.top=Math.max(t.top,o.radius-o.offset.y),t.right=Math.max(t.right,o.radius+o.offset.x),t.bottom=Math.max(t.bottom,o.radius+o.offset.y);continue}if(o.type==="LAYER_BLUR"){t.top=Math.max(t.top,o.radius),t.right=Math.max(t.right,o.radius),t.bottom=Math.max(t.bottom,o.radius),t.left=Math.max(t.left,o.radius);continue}}return{minX:e.absoluteBoundingBox.x-t.left,maxX:e.absoluteBoundingBox.x+e.absoluteBoundingBox.width+t.right,minY:e.absoluteBoundingBox.y-t.top,maxY:e.absoluteBoundingBox.y+e.absoluteBoundingBox.height+t.bottom}}var xr=k(()=>{d();f();g();ke()});var co,Di,Fe,_r,lo,Ir,Ve,Cr=k(()=>{d();f();g();B();co=function(e,t,o,r){if(o==="a"&&!r)throw new TypeError("Private accessor was defined without a getter");if(typeof t=="function"?e!==t||!r:!t.has(e))throw new TypeError("Cannot read private member from an object whose class did not declare it");return o==="m"?r:o==="a"?r.call(e):r?r.value:t.get(e)},Di=function(e,t,o,r,n){if(r==="m")throw new TypeError("Private method is not writable");if(r==="a"&&!n)throw new TypeError("Private accessor was defined without a setter");if(typeof t=="function"?e!==t||!n:!t.has(e))throw new TypeError("Cannot write private member to an object whose class did not declare it");return r==="a"?n.call(e,o):n?n.value=o:t.set(e,o),o},_r=2,lo=32,Ir=`
  .tl-bg {
    stroke: none;
    fill: var(--tooltip-bg);
  }

  .tl-text {
    font-size: var(--tooltip-font-size);
    stroke: none;
    fill: var(--tooltip-fg);
  }
`,Ve=class{get container(){return co(this,Fe,"f")}constructor(t=N("g")){Fe.set(this,void 0),Di(this,Fe,t,"f")}show(t,o,r,n){let i=n&15,c=(n&240)>>4,u=N("g");co(this,Fe,"f").appendChild(u);let h=N("rect",[p("rx","2"),l("tl-bg")]);u.appendChild(h);let y=N("text",[p("text-anchor","middle"),p("dominant-baseline","central"),l("tl-text")],[t]);u.appendChild(y);let b=y.getBBox(),x=b.height*.25,w=b.height*.15,S=b.height*.25,F=i===1?o-b.width*.5-(x+S):i===2?o+b.width*.5+(x+S):o,j=c===1?r-b.height*.5-(x+w):c===2?r+b.height*.5+(x+w):r;y.setAttribute("x",F.toString()),y.setAttribute("y",j.toString()),h.setAttribute("x",(F-b.width*.5-S).toString()),h.setAttribute("y",(j-b.height*.5-w).toString()),h.setAttribute("width",(b.width+S*2).toString()),h.setAttribute("height",(b.height+w*2).toString()),u.style.transform="scale(calc(1 / var(--_scale)))";let Le=i===1?o-x:i===2?o+x:o,re=c===1?r-x:c===2?r+x:r;u.style.transformOrigin=`${Le}px ${re}px`}clear(){co(this,Fe,"f").replaceChildren()}};Fe=new WeakMap});function fo(e){let t=null,o=null,r=0,n=0;for(let h=0,y;y=e.item(h);h++)(t===null||o===null)&&(t=y.clientX,o=y.clientY),r+=y.clientX,n+=y.clientY;let i=e.length;if(t===null||o===null||!i)return null;let c=r/i,u=n/i;return Math.sqrt(Math.pow(t-c,2)+Math.pow(o-u,2))}var s,P,V,se,Q,me,Ye,z,H,A,je,Ke,Xe,ae,Te,Ze,qe,$,$e,Je,de,fe,oe,ve,ie,go,kr,ho,mo,vo,bo,yo,wo,xo,Sr,Pr,Pt,Et,_o,Io,Co,ko,po,uo,ce,So=k(()=>{d();f();g();B();ke();Se();X();mr();yr();xr();Cr();s=function(e,t,o,r){if(o==="a"&&!r)throw new TypeError("Private accessor was defined without a getter");if(typeof t=="function"?e!==t||!r:!t.has(e))throw new TypeError("Cannot read private member from an object whose class did not declare it");return o==="m"?r:o==="a"?r.call(e):r?r.value:t.get(e)},P=function(e,t,o,r,n){if(r==="m")throw new TypeError("Private method is not writable");if(r==="a"&&!n)throw new TypeError("Private accessor was defined without a setter");if(typeof t=="function"?e!==t||!n:!t.has(e))throw new TypeError("Cannot write private member to an object whose class did not declare it");return r==="a"?n.call(e,o):n?n.value=o:t.set(e,o),o},po=2**-6,uo=2**8,ce=class e{static get styles(){return`
      .fc-root {
        border-radius: inherit;
      }

      .fc-viewport {
        --tooltip-font-size: var(--guide-tooltip-font-size);

        position: absolute;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        display: flex;
        flex-direction: column-reverse;

        background-color: var(--canvas-bg);
        border-radius: var(--border-radius);
        touch-action: none;

        overflow: hidden;
      }

      .fc-viewport:focus-visible {
        outline: none;
      }

      .fc-focus-overlay {
        position: absolute;
        top: 0;
        right: 0;
        bottom: 0;
        left: 0;

        border-radius: inherit;
        pointer-events: none;
        z-index: calc(var(--z-index) + 3);
      }

      .fc-viewport:focus-visible + .fc-focus-overlay {
        outline: 2px solid SelectedItem;
        outline-offset: -2px;
      }

      .fc-canvas {
        position: absolute;
        top: 50%;
        left: 50%;
        flex: 1;

        overflow: visible;
      }

      .fc-rendered-image {
        position: absolute;
        top: 0;
        left: 0;

        overflow: hidden;
        pointer-events: none;
      }

      .fc-guide-canvas {
        position: absolute;

        overflow: visible;
        fill: none;
        stroke-width: calc(var(--guide-thickness) / var(--_scale, 1));
        pointer-events: none;
        z-index: calc(var(--z-index) + 3);
      }

      .fc-guide-selection-layer {
        stroke: var(--guide-selected-color);
      }

      .fc-tooltip-selection-layer {
        --tooltip-bg: var(--guide-selected-tooltip-bg);
        --tooltip-fg: var(--guide-selected-tooltip-fg);
      }

      .fc-guide-hover-layer {
        stroke: var(--guide-color);
      }

      .fc-tooltip-hover-layer {
        --tooltip-bg: var(--guide-tooltip-bg);
        --tooltip-fg: var(--guide-tooltip-fg);
      }

      .fc-hitbox-layer, .fc-hitbox {
        position: absolute;
      }

      .fc-hitbox-layer {
        top: 0;
        left: 0;
      }

      .fc-hitbox[data-select-mute] {
        pointer-events: none;
      }
    `+Ir}get container(){return s(this,se,"f")}constructor(t,o,r){V.add(this),se.set(this,void 0),Q.set(this,a("div",[l("fc-canvas")])),me.set(this,void 0),Ye.set(this,new WeakMap),z.set(this,0),H.set(this,0),A.set(this,1),je.set(this,0),Ke.set(this,0),Xe.set(this,1),ae.set(this,void 0),Te.set(this,void 0),Ze.set(this,new T(null)),qe.set(this,!1),$.set(this,new T(0)),$e.set(this,!1),Je.set(this,void 0),de.set(this,new T(0)),fe.set(this,new T(null)),oe.set(this,0),ve.set(this,null),ho.set(this,n=>{s(this,$,"f").once()===1&&(n.preventDefault(),n.stopPropagation(),s(this,$,"f").set(2))}),mo.set(this,n=>{var i;if(s(this,oe,"f")>0){P(this,oe,(i=s(this,oe,"f"),i--,i),"f");return}if(n.preventDefault(),n.stopPropagation(),s(this,$,"f").once()!==2){let c=n.target&&n.target instanceof Element&&s(this,Ye,"f").get(n.target)||null;this.select(c);return}s(this,$,"f").set(1)}),vo.set(this,n=>{(n.buttons&4||s(this,$,"f").once()===2)&&(n.preventDefault(),P(this,z,s(this,z,"f")+n.movementX/s(this,A,"f"),"f"),P(this,H,s(this,H,"f")+n.movementY/s(this,A,"f"),"f"),s(this,V,"m",ie).call(this))}),bo.set(this,n=>{if(!n.target||!(n.target instanceof Element))return;P(this,qe,!0,"f");let i=s(this,Ye,"f").get(n.target);i&&(n.stopPropagation(),s(this,Ze,"f").set(i))}),yo.set(this,n=>{P(this,qe,!1,"f"),s(this,Ze,"f").set(null)}),wo.set(this,n=>{if(s(this,$e,"f")){if(n.preventDefault(),n.ctrlKey){let{deltaY:i}=n;switch(n.deltaMode){case 1:{i*=15;break}case 2:{i*=100;break}}let c=s(this,A,"f");P(this,A,Math.max(po,Math.min(uo,s(this,A,"f")*(1-i/((1e3-s(this,ae,"f").viewportZoomSpeed)*.5)))),"f");let u=s(this,me,"f").getBoundingClientRect(),[h,y]=!n.target||n.target===n.currentTarget?[n.offsetX,n.offsetY]:[n.clientX-u.x,n.clientY-u.y],b=h-u.width*.5,x=y-u.height*.5;P(this,z,s(this,z,"f")+(b/s(this,A,"f")-b/c),"f"),P(this,H,s(this,H,"f")+(x/s(this,A,"f")-x/c),"f")}else{let i=s(this,ae,"f").viewportPanSpeed*.002;P(this,z,s(this,z,"f")-n.deltaX*i/s(this,A,"f"),"f"),P(this,H,s(this,H,"f")-n.deltaY*i/s(this,A,"f"),"f")}s(this,V,"m",ie).call(this)}}),xo.set(this,n=>{if(!s(this,V,"m",Pr).call(this)||n.ctrlKey||n.metaKey)return;let i=s(this,ae,"f").viewportPanSpeed*.13;switch(n.key){case"ArrowUp":P(this,H,s(this,H,"f")+i,"f");break;case"ArrowDown":P(this,H,s(this,H,"f")-i,"f");break;case"ArrowLeft":P(this,z,s(this,z,"f")+i,"f");break;case"ArrowRight":P(this,z,s(this,z,"f")-i,"f");break;case"=":P(this,A,gr(s(this,A,"f"),{min:po,max:uo}),"f");break;case"-":P(this,A,hr(s(this,A,"f"),{min:po,max:uo}),"f");break;case"!":P(this,A,s(this,Xe,"f"),"f"),P(this,z,s(this,je,"f"),"f"),P(this,H,s(this,Ke,"f"),"f"),s(this,Je,"f").set(["Zoomed to fit"]);break;case"0":P(this,A,1,"f"),s(this,Je,"f").set(["Zoomed to 100%"]);break;default:return}n.preventDefault(),n.stopPropagation(),s(this,V,"m",ie).call(this)}),Pt.set(this,n=>{if(s(this,xo,"f").call(this,n),n.key===e.DRAG_MODE_KEY){if(s(this,$,"f").once()!==0){n.preventDefault(),n.stopPropagation();return}!s(this,qe,"f")||!s(this,V,"m",Sr).call(this)&&document.activeElement!==document.body||(n.preventDefault(),n.stopPropagation(),s(this,$,"f").set(1))}}),Et.set(this,n=>{n.key!==e.DRAG_MODE_KEY||s(this,$,"f").once()===0||(n.preventDefault(),n.stopPropagation(),s(this,$,"f").set(0))}),_o.set(this,n=>{let i=n.touches.item(0);if(i){if(s(this,de,"f").once()===0&&s(this,de,"f").set(1),n.touches.length>=2){P(this,oe,s(this,oe,"f")+n.touches.length,"f");let c=fo(n.touches);if(c===null)return;s(this,fe,"f").set({mode:1,initialScale:s(this,A,"f"),initialDist:c});return}s(this,fe,"f").set({mode:0,initialTouch:i,initialX:s(this,z,"f"),initialY:s(this,H,"f")})}}),Io.set(this,n=>{if(s(this,de,"f").once()!==0)switch(n.touches.length){case 0:{s(this,de,"f").set(0),s(this,fe,"f").set(null);return}case 1:{s(this,fe,"f").set({mode:0,initialTouch:n.touches.item(0),initialX:s(this,z,"f"),initialY:s(this,H,"f")});return}case 2:{let i=fo(n.touches);if(i===null)return;s(this,fe,"f").set({mode:1,initialDist:i,initialScale:s(this,A,"f")})}}}),Co.set(this,()=>{s(this,de,"f").set(0)}),ko.set(this,n=>{var i;if(s(this,oe,"f")===0&&P(this,oe,(i=s(this,oe,"f"),i++,i),"f"),s(this,de,"f").once()===0)return;let c=s(this,fe,"f").once();if(!c)return;if(c.mode===0){P(this,z,c.initialX+(n.touches[0].clientX-c.initialTouch.clientX),"f"),P(this,H,c.initialY+(n.touches[0].clientY-c.initialTouch.clientY),"f"),s(this,V,"m",ie).call(this);return}let u=fo(n.touches);u!==null&&(P(this,A,c.initialScale*(u/c.initialDist),"f"),s(this,V,"m",ie).call(this))}),R(()=>{P(this,ae,t.get(),"f")}),P(this,se,a("div",[l("fc-root")]),"f"),P(this,Te,o,"f"),P(this,Je,r,"f"),P(this,me,a("div",[l("fc-viewport"),p("tabindex","0"),L("wheel",s(this,wo,"f"),{passive:!1}),L("pointerdown",s(this,ho,"f")),L("pointerup",s(this,mo,"f")),L("pointermove",s(this,vo,"f")),L("pointerover",s(this,bo,"f")),L("pointerout",s(this,yo,"f")),L("touchstart",s(this,_o,"f")),L("touchend",s(this,Io,"f")),L("touchcancel",s(this,Co,"f")),L("touchmove",s(this,ko,"f"))],[s(this,Q,"f")]),"f"),s(this,se,"f").appendChild(s(this,me,"f")),s(this,se,"f").appendChild(a("div",[l("fc-focus-overlay")]))}render(t,o,r){this.clear();let n=new St,i=a("div",[l("fc-hitbox-layer")],[]);for(let x of t)for(let w of Ge(x)){if(!q(w))continue;n.addNode(w);let S=o.get(w.id);if(S){let ut=wr(w),Gn=a("img",[p("src",S),p("alt",`Figma frame: ${w.name}`),l("fc-rendered-image"),ne({left:ut.x+"px",top:ut.y+"px",width:ut.width+"px",height:ut.height+"px"})]);s(this,Q,"f").appendChild(Gn)}let{x:F,y:j,width:Le,height:re}=w.absoluteBoundingBox,pt=He(w)?{topLeft:w.cornerRadius,topRight:w.cornerRadius,bottomRight:w.cornerRadius,bottomLeft:w.cornerRadius}:We(w)?{topLeft:w.rectangleCornerRadii[0],topRight:w.rectangleCornerRadii[1],bottomRight:w.rectangleCornerRadii[2],bottomLeft:w.rectangleCornerRadii[3]}:{topLeft:0,topRight:0,bottomRight:0,bottomLeft:0},Ko=a("div",[l("fc-hitbox"),p("data-node-id",w.id),ne({top:j+"px",left:F+"px",width:Le+"px",height:re+"px","border-top-left-radius":pt.topLeft+"px","border-top-right-radius":pt.topRight+"px","border-bottom-right-radius":pt.bottomRight+"px","border-bottom-left-radius":pt.bottomLeft+"px"})],[]);s(this,Ye,"f").set(Ko,w),i.appendChild(Ko)}let c=n.measure();if(requestAnimationFrame(()=>{let x=s(this,me,"f").getBoundingClientRect();P(this,Xe,Math.min(x.width/c.width,x.height/c.height)*.75,"f"),P(this,A,s(this,Xe,"f"),"f"),s(this,V,"m",ie).call(this)}),r){let{r:x,g:w,b:S,a:F}=r;s(this,me,"f").style.backgroundColor=`rgb(${x*255|0} ${w*255|0} ${S*255|0} / ${F})`}s(this,Q,"f").style.width=c.width+"px",s(this,Q,"f").style.height=c.height+"px",i.style.width=c.width+"px",i.style.height=c.height+"px",s(this,Q,"f").appendChild(i),P(this,je,-c.x,"f"),P(this,Ke,-c.y,"f"),P(this,z,s(this,je,"f"),"f"),P(this,H,s(this,Ke,"f"),"f");let u=N("g",[l("fc-guide-hover-layer")]),h=new Ve(N("g",[l("fc-tooltip-hover-layer")])),y=N("g",[l("fc-guide-selection-layer")]),b=new Ve(N("g",[l("fc-tooltip-selection-layer")]));s(this,Q,"f").appendChild(N("svg",[l("fc-guide-canvas"),p("viewBox",[c.x,c.y,c.width,c.height].join(" ")),ne({left:c.x+"px",top:c.y+"px",width:c.width+"px",height:c.height+"px"})],[u,y,b.container,h.container])),R(()=>{let x=s(this,Te,"f").get();if(y.replaceChildren(),s(this,V,"m",go).call(this,x,y),b.clear(),x&&q(x)){let{absoluteBoundingBox:{x:w,y:S,width:F,height:j}}=x;b.show(`${U(F,s(this,ae,"f").decimalPlaces)} \xD7 ${U(j,s(this,ae,"f").decimalPlaces)}`,w+F*.5,S+j,lo)}if(x){let w=i.querySelector(`[data-node-id="${x.id}"]`);if(w)return w.setAttribute("data-select-mute",""),()=>{w.removeAttribute("data-select-mute")}}}),R(()=>{let x=s(this,Te,"f").get(),w=s(this,Ze,"f").get();if(w)return u.replaceChildren(),s(this,V,"m",go).call(this,w,u),x&&(h.clear(),s(this,V,"m",kr).call(this,x,w,u,h)),()=>{u.replaceChildren(),h.clear()}}),R(()=>{switch(s(this,$,"f").get()){case 2:return document.body.style.cursor="grabbing",()=>{document.body.style.cursor="auto"};case 1:return document.body.style.cursor="grab",()=>{document.body.style.cursor="auto"}}}),P(this,$e,!0,"f"),s(this,V,"m",ie).call(this)}clear(){s(this,Q,"f").replaceChildren(),P(this,$e,!1,"f")}reset(){P(this,z,0,"f"),P(this,H,0,"f"),P(this,A,1,"f"),s(this,V,"m",ie).call(this)}select(t){s(this,Te,"f").set(t)}connectedCallback(){document.addEventListener("keydown",s(this,Pt,"f")),document.addEventListener("keyup",s(this,Et,"f"))}disconnectedCallback(){document.removeEventListener("keydown",s(this,Pt,"f")),document.removeEventListener("keyup",s(this,Et,"f"))}};se=new WeakMap,Q=new WeakMap,me=new WeakMap,Ye=new WeakMap,z=new WeakMap,H=new WeakMap,A=new WeakMap,je=new WeakMap,Ke=new WeakMap,Xe=new WeakMap,ae=new WeakMap,Te=new WeakMap,Ze=new WeakMap,qe=new WeakMap,$=new WeakMap,$e=new WeakMap,Je=new WeakMap,de=new WeakMap,fe=new WeakMap,oe=new WeakMap,ve=new WeakMap,ho=new WeakMap,mo=new WeakMap,vo=new WeakMap,bo=new WeakMap,yo=new WeakMap,wo=new WeakMap,xo=new WeakMap,Pt=new WeakMap,Et=new WeakMap,_o=new WeakMap,Io=new WeakMap,Co=new WeakMap,ko=new WeakMap,V=new WeakSet,ie=function(){s(this,ve,"f")||requestAnimationFrame(()=>{s(this,ve,"f")&&(s(this,Q,"f").style.transform=s(this,ve,"f"),s(this,Q,"f").style.setProperty("--_scale",s(this,A,"f").toPrecision(5)),P(this,ve,null,"f"))}),P(this,ve,`translate(-50%, -50%) scale(${s(this,A,"f")}) translate(${s(this,z,"f")}px, ${s(this,H,"f")}px)`,"f")},go=function(t,o){if(!t||!q(t))return;let{x:r,y:n,width:i,height:c}=t.absoluteBoundingBox,u=He(t)?{topLeft:t.cornerRadius,topRight:t.cornerRadius,bottomRight:t.cornerRadius,bottomLeft:t.cornerRadius}:We(t)?{topLeft:t.rectangleCornerRadii[0],topRight:t.rectangleCornerRadii[1],bottomRight:t.rectangleCornerRadii[2],bottomLeft:t.rectangleCornerRadii[3]}:{topLeft:0,topRight:0,bottomRight:0,bottomLeft:0},h=(S,F)=>`M${r+S},${n+F}`,y=(S,F)=>`L${r+S},${n+F}`,b=(S,F,j)=>`A${S},${S} 0 0 1 ${r+F},${n+j}`,x=[h(u.topLeft,0),y(i-u.topRight,0),b(u.topRight,i,u.topRight),y(i,c-u.bottomRight),b(u.bottomRight,i-u.bottomRight,c),y(u.bottomLeft,c),b(u.bottomLeft,0,c-u.bottomLeft),y(0,u.topLeft),b(u.topLeft,u.topLeft,0),"Z"].join(" "),w=N("path",[p("d",x)],[]);o.appendChild(w)},kr=function(t,o,r,n){if(!q(t)||!q(o))return;br(t.absoluteBoundingBox,o.absoluteBoundingBox).forEach(({points:c,bisector:u})=>{let h=Math.abs(c[0].x-c[1].x),y=Math.abs(c[0].y-c[1].y);if(h===0&&y===0)return null;r.appendChild(N("line",[p("x1",c[0].x.toString()),p("y1",c[0].y.toString()),p("x2",c[1].x.toString()),p("y2",c[1].y.toString())],[])),n?.show(U(Math.max(h,y),s(this,ae,"f").decimalPlaces).toString(10),h>y?(c[0].x+c[1].x)*.5:c[0].x,y>h?(c[0].y+c[1].y)*.5:c[0].y,h>y?lo:_r),u&&r.appendChild(N("line",[p("x1",u[0].x.toString()),p("y1",u[0].y.toString()),p("x2",u[1].x.toString()),p("y2",u[1].y.toString()),ne({"stroke-dasharray":"calc(4px / var(--_scale))"}),p("shape-rendering","geometricPrecision")],[]))})},Sr=function(){let t=s(this,se,"f").getRootNode();if(!(t instanceof ShadowRoot))return!1;let o=t.activeElement;return o?s(this,se,"f").contains(o):!1},Pr=function(){let t=s(this,se,"f").getRootNode();return t instanceof ShadowRoot?!!t.activeElement:!1};ce.DRAG_MODE_KEY=" "});function Tt(e,t){if(e.version!==t.version)return!1;for(let[o,r]of Object.entries(e))if(t[o]!==r)return!1;return!0}var Ft,Po=k(()=>{d();f();g();Ft=Object.freeze({version:1,decimalPlaces:2,viewportPanSpeed:500,viewportZoomSpeed:500,cssColorNotation:"hex",lengthUnit:"px",rootFontSizeInPx:16,enableColorPreview:!0})});function be({title:e,icon:t,onClick:o}){return a("button",[l("ib-button"),p("title",e),L("click",o)],[t])}var Er,Qe=k(()=>{d();f();g();B();Er=`
  .ib-button {
    appearance: none;
    display: inline-flex;
    border: none;
    padding: var(--action-vertical-padding) var(--action-horizontal-padding);
    margin: 0;
    font-size: calc(var(--font-size) * 0.9);

    background: transparent;
    border-radius: var(--action-radius);
    color: inherit;
    cursor: pointer;
    outline: none;
  }
  .ib-button:hover {
    background: var(--action-overlay);
  }
  .ib-button:focus {
    outline: none;
  }
  .ib-button:focus-visible {
    outline: 2px solid SelectedItem;
  }

  .ib-button > svg {
    width: auto;
    height: 1em;
  }
`});function et({body:e,onClose:t}){return R(()=>{if(!t)return;let o=r=>{r.key==="Escape"&&(r.preventDefault(),r.stopPropagation(),t())};return document.addEventListener("keydown",o),()=>{document.removeEventListener("keydown",o)}}),a("div",[l("fp-root")],[t?a("div",[l("fp-close")],[be({title:"Close",icon:N("svg",[l("fp-close-icon"),p("viewBox","0 0 10 10"),p("fill","none"),p("stroke","currentColor")],[N("path",[p("d","M2,2 L8,8 M8,2 L2,8")])]),onClick(){t()}})]):null,a("div",[l("fp-body")],e)])}var Fr,Nt=k(()=>{d();f();g();B();X();Qe();Fr=`
  .fp-root {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;

    background-color: var(--bg);
    color: var(--fg);
  }

  .fp-close {
    position: absolute;
    right: var(--spacing_-1);
    top: var(--spacing_-1);

    background-color: inherit;
    border-radius: var(--panel-radii);
    z-index: calc(var(--z-index) + 5);

    opacity: 0.5;
  }
  .fp-close:hover, .fp-close:focus-within {
    opacity: 1;
  }

  .fp-close-icon {
    font-size: calc(var(--font-size) * 1.1);
  }

  .fp-body {
    max-width: 100%;
    max-height: 100%;
    padding: var(--spacing_1);
    box-sizing: border-box;

    overflow-y: auto;
  }
`});function Rt({title:e,body:t}){return et({body:[a("div",[l("em-container")],[a("p",[l("em-title")],e),a("div",[l("em-body")],t)])]})}var Tr,Eo=k(()=>{d();f();g();B();Nt();Tr=`
  .em-container {
    margin: 0 auto;
    max-width: calc(var(--font-size) * 30);
    margin-top: var(--spacing_3);
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: var(--spacing_2);

    user-select: text;
  }

  .em-title {
    margin: 0;
    font-size: calc(var(--font-size) * 1.2);
    font-weight: bold;

    color: var(--fg);
  }

  .em-body {
    margin: 0;
    width: 100%;
  }
  .em-body p {
    margin: 0;
    margin-bottom: var(--spacing_1);
    font-size: calc(var(--font-size) * 1);

    color: var(--subtle-fg);
  }
  .em-body pre {
    align-self: stretch;
    display: block;
    width: 100%;
    font-family: var(--font-family-mono);
    font-size: calc(var(--font-size) * 0.9);
    padding: var(--spacing_0);
    tab-size: 2;

    background-color: var(--code-bg);
    border-radius: var(--panel-radii);
    color: var(--code-fg);
    overflow: auto;
  }
`});function Mt(e){return a("dl",[l("ii-list")],e.map(t=>t?t instanceof T?[Nr(Rr,t),Nr(Mr,t)]:[Rr(t),Mr(t)]:[]).flat())}function Nr(e,t){return E(()=>{let o=t.get();return o===null?null:e(o)})}function Rr(e){return a("dt",[l("ii-label")],[e.label,a("span",[p("aria-hidden","true")],[":"])])}function Mr(e){return a("dd",[l("ii-content")],e.content)}var Ar,At=k(()=>{d();f();g();B();X();Ar=`
  .ii-list {
    padding: 0;
    margin: 0;
    user-select: text;
  }

  .ii-label {
    padding: 0;
    margin: 0;
    margin-bottom: var(--spacing_-5);
    font-size: calc(var(--font-size) * 0.8);
    font-weight: bold;

    color: var(--subtle-fg);
  }

  .ii-content {
    padding: 0;
    margin: 0;
    margin-bottom: var(--spacing_3);
    font-size: var(--font-size);
    font-weight: normal;

    color: var(--fg);
  }
`});var m,Lt=k(()=>{d();f();g();(function(e){e[e.Color=0]="Color",e[e.Number=1]="Number",e[e.String=2]="String",e[e.List=3]="List",e[e.Keyword=4]="Keyword",e[e.Comment=5]="Comment",e[e.Literal=6]="Literal",e[e.FunctionCall=7]="FunctionCall",e[e.Unknown=8]="Unknown"})(m||(m={}))});function Lr({r:e,g:t,b:o,a:r}){return!e&&!t&&!o&&!r}function Fo(e){let t=Math.abs(e);return t<.04045?e/12.92:(e<0?-1:1)*Math.pow((t+.055)/1.055,2.4)}function To(e){let t=Math.abs(e);return t>.0031308?(e<0?-1:1)*(1.055*Math.pow(t,1/2.4)-.055):12.92*e}function Br(e,t){return[e[0][0]*t[0]+e[0][1]*t[1]+e[0][2]*t[2],e[1][0]*t[0]+e[1][1]*t[1]+e[1][2]*t[2],e[2][0]*t[0]+e[2][1]*t[1]+e[2][2]*t[2]]}function zi(e){let t=Fo(e.r),o=Fo(e.g),r=Fo(e.b);return Br([[506752/1228815,87881/245763,12673/70218],[87098/409605,175762/245763,12673/175545],[7918/409605,87881/737289,1001167/1053270]],[t,o,r])}function Hi(e){let[t,o,r]=Br([[2.4934969119414245,-.9313836179191236,-.40271078445071684],[-.829488969561575,1.7626640603183468,.02362468584194359],[.035845830243784335,-.07617238926804171,.9568845240076873]],e);return{r:To(t),g:To(o),b:To(r),a:1}}function Dr(e){return{...Hi(zi(e)),a:e.a}}var Or=k(()=>{d();f();g()});function zr(e,t){return Gi(Wi(e,t))}function Wi(e,t){return Math.atan((t.y-e.y)/(t.x-e.x)*-1)}function Gi(e){let t=180*e/Math.PI|0;return t<0?360+t:t}var Hr=k(()=>{d();f();g()});function ye(e,t){var o;switch(e.type){case m.Color:return ye(e.value,t);case m.Comment:return`/* ${e.text} */`;case m.FunctionCall:return e.functionName+"("+ye(e.args,t)+")";case m.Keyword:return e.ident;case m.List:return[e.head,...e.tail].map(r=>ye(r,t)).join(e.separator);case m.Literal:return e.text;case m.Number:return U(e.value,(o=e.precision)!==null&&o!==void 0?o:t.decimalPlaces)+(e.unit||"");case m.String:return`"${e.value.replace(/"/g,'\\"')}"`;case m.Unknown:return e.text}}function No(e,t){return e.propertyName+": "+ye(e.value,t)+";"}var Ro=k(()=>{d();f();g();Se();Lt()});function Ot(e,t){let o=[];if(q(e)&&o.push({propertyName:"width",value:D(e.absoluteBoundingBox.width,t)},{propertyName:"height",value:D(e.absoluteBoundingBox.height,t)}),It(e)?o.push({propertyName:"padding",value:Wr(e.paddingTop,e.paddingRight,e.paddingBottom,e.paddingLeft,t)}):Ct(e)&&o.push({propertyName:"padding",value:Wr(e.verticalPadding,e.horizontalPadding,e.verticalPadding,e.horizontalPadding,t)}),_t(e))switch(o.push({propertyName:"font-family",value:{type:m.String,value:e.style.fontFamily}},{propertyName:"font-size",value:D(e.style.fontSize,t)},{propertyName:"font-weight",value:{type:m.Number,value:e.style.fontWeight,precision:0}},{propertyName:"line-height",value:typeof e.style.lineHeightPercentFontSize=="number"?{type:m.List,separator:" ",head:{type:m.Number,value:e.style.lineHeightPercentFontSize/100,precision:3},tail:[{type:m.Comment,text:`or ${e.style.lineHeightPx}px`}]}:D(e.style.lineHeightPx,t)},{propertyName:"text-align",value:{type:m.Keyword,ident:e.style.textAlignHorizontal==="JUSTIFIED"?"justify":e.style.textAlignHorizontal.toLowerCase()}}),e.style.letterSpacing&&o.push({propertyName:"letter-spacing",value:D(e.style.letterSpacing,t)}),e.style.italic&&o.push({propertyName:"font-style",value:{type:m.Keyword,ident:"italic"}}),e.style.textCase){case"LOWER":o.push({propertyName:"text-transform",value:{type:m.Keyword,ident:"lowercase"}});break;case"UPPER":o.push({propertyName:"text-transform",value:{type:m.Keyword,ident:"uppercase"}});break;case"TITLE":o.push({propertyName:"text-transform",value:{type:m.Keyword,ident:"capitalize"}});break}if(dr(e)&&e.strokes[0]&&e.strokes[0].type==="SOLID"&&o.push({propertyName:"border",value:{type:m.List,separator:" ",head:D(e.strokeWeight,t),tail:[{type:m.Keyword,ident:"solid"},tt(e.strokes[0],t)]}}),no(e)&&e.fills.length>0){let r=Ui(e,t);r.length>0&&o.push(...r)}if(He(e)&&e.cornerRadius>0)o.push({propertyName:"border-radius",value:D(e.cornerRadius,t)});else if(We(e)){let[r,...n]=e.rectangleCornerRadii;o.push({propertyName:"border-radius",value:{type:m.List,head:D(r,t),tail:n.map(i=>D(i,t)),separator:" "}})}if(xt(e)){let{shadows:r,layerBlurs:n,bgBlurs:i}=e.effects.reduce(({shadows:c,layerBlurs:u,bgBlurs:h},y)=>{if(!y.visible)return{shadows:c,layerBlurs:u,bgBlurs:h};if(wt(y))return{shadows:[...c,y],layerBlurs:u,bgBlurs:h};switch(y.type){case"LAYER_BLUR":return{shadows:c,layerBlurs:[...u,y],bgBlurs:h};case"BACKGROUND_BLUR":return{shadows:c,layerBlurs:u,bgBlurs:[...h,y]};default:return{shadows:c,layerBlurs:u,bgBlurs:h}}},{shadows:[],layerBlurs:[],bgBlurs:[]});if(r.length>0){let[c,...u]=r;o.push({propertyName:"box-shadow",value:{type:m.List,separator:", ",head:Gr(c,t),tail:u.map(h=>Gr(h,t))}})}if(n.length>0){let[c,...u]=n;o.push({propertyName:"filter",value:{type:m.List,separator:" ",head:Bt(c,t),tail:u.map(h=>Bt(h,t))}})}if(i.length>0){let[c,...u]=i;o.push({propertyName:"backdrop-filter",value:{type:m.List,separator:" ",head:Bt(c,t),tail:u.map(h=>Bt(h,t))}})}}return o}function Wr(e,t,o,r,n){return e===o&&t===r?e!==t?{type:m.List,separator:" ",head:D(e,n),tail:[D(t,n)]}:D(e,n):{type:m.List,separator:" ",head:D(e,n),tail:[D(t,n),D(o,n),D(r,n)]}}function Bt(e,t){return{type:m.FunctionCall,functionName:"blur",args:D(e.radius,t)}}function Gr(e,t){let o=[D(e.offset.y,t),D(e.radius,t),e.spread?D(e.spread,t):null,ot(Dt(e.color,t),t),e.type==="INNER_SHADOW"?{type:m.Keyword,ident:"inset"}:null];return{type:m.List,separator:" ",head:D(e.offset.x,t),tail:o.filter(r=>!!r)}}function Ui(e,t){if(!no(e))return[];let o=e.fills.filter(i=>i.visible!==!1);if(!o.length)return[];if(e.type==="TEXT"){let i=o[0];return i.type!=="SOLID"?[]:[{propertyName:"color",value:ot(Dt(i.color,t),t)}]}switch(e.type){case"FRAME":case"COMPONENT":case"COMPONENT_SET":case"INSTANCE":case"RECTANGLE":break;default:return[]}let[r,...n]=o;if(n.length===0)switch(r.type){case"SOLID":return[{propertyName:"background-color",value:tt(r,t)}];case"IMAGE":case"GRADIENT_ANGULAR":case"GRADIENT_DIAMOND":case"GRADIENT_LINEAR":case"GRADIENT_RADIAL":return[{propertyName:"background-image",value:tt(r,t)}];default:return[]}return[{propertyName:"background",value:{type:m.List,separator:", ",head:tt(r,t),tail:n.map(i=>tt(i,t))}}]}function ot(e,t){return t.enableColorPreview?{type:m.Color,value:e,color:ye(e,t)}:e}function D(e,t){return t.lengthUnit==="px"?{type:m.Number,value:e,unit:"px"}:{type:m.Number,value:e/t.rootFontSizeInPx,unit:"rem",precision:2+t.decimalPlaces}}function tt(e,t){var o;switch(e.type){case"SOLID":{let r=(o=e.opacity)!==null&&o!==void 0?o:1;return ot(Dt({...e.color,a:e.color.a*r},t),t)}case"EMOJI":case"VIDEO":return{type:m.Comment,text:`This fill is unavailable as a CSS background (${e.type})`};case"IMAGE":return{type:m.FunctionCall,functionName:"url",args:{type:m.Comment,text:"image file"}};case"GRADIENT_LINEAR":return ot({type:m.FunctionCall,functionName:"linear-gradient",args:{type:m.List,separator:", ",head:{type:m.Number,value:zr(e.gradientHandlePositions[0],e.gradientHandlePositions[1]),precision:2,unit:"deg"},tail:e.gradientStops.map(r=>({type:m.List,separator:" ",head:ot(Dt(r.color,t),t),tail:[{type:m.Number,value:r.position*100,precision:2,unit:"%"}]}))}},t);case"GRADIENT_ANGULAR":case"GRADIENT_DIAMOND":case"GRADIENT_RADIAL":return{type:m.Comment,text:"Not implemented"}}}function Dt(e,t){if(Lr(e))return{type:m.Keyword,ident:"transparent"};switch(t.cssColorNotation){case"hex":return Vi(e);case"color-srgb":return ji(e);case"rgb":return Yi(e);case"hsl":return Xi(e);case"display-p3":return Ur(e);case"srgb-to-display-p3":return Ki(e)}}function Vi(e){let t=e.r*255|0,o=e.g*255|0,r=e.b*255|0,n=e.a;return{type:m.Literal,text:"#"+t.toString(16).padStart(2,"0")+o.toString(16).padStart(2,"0")+r.toString(16).padStart(2,"0")+(n===1?"":(n*255|0).toString(16).padStart(2,"0"))}}function Yi(e){return{type:m.FunctionCall,functionName:"rgb",args:{type:m.List,separator:" ",head:{type:m.Number,value:e.r*255,precision:0},tail:[{type:m.Number,value:e.g*255,precision:0},{type:m.Number,value:e.b*255,precision:0},{type:m.Literal,text:"/"},{type:m.Number,value:e.a,precision:2}]}}}function ji(e){return{type:m.FunctionCall,functionName:"color",args:{type:m.List,separator:" ",head:{type:m.Keyword,ident:"srgb"},tail:[{type:m.Number,value:e.r,precision:6},{type:m.Number,value:e.g,precision:6},{type:m.Number,value:e.b,precision:6},{type:m.Literal,text:"/"},{type:m.Number,value:e.a,precision:6}]}}}function Ur(e){return{type:m.FunctionCall,functionName:"color",args:{type:m.List,separator:" ",head:{type:m.Keyword,ident:"display-p3"},tail:[{type:m.Number,value:e.r,precision:6},{type:m.Number,value:e.g,precision:6},{type:m.Number,value:e.b,precision:6},{type:m.Literal,text:"/"},{type:m.Number,value:e.a,precision:6}]}}}function Ki(e){return Ur(Dr(e))}function Xi(e){let t=Math.max(e.r,e.g,e.b),o=t-Math.min(e.r,e.g,e.b),r=t-o/2,n=60*(o===0?0:t===e.r?(e.g-e.b)/o%6:t===e.g?(e.b-e.r)/o+2:(e.r-e.g)/o+4),i=r===0||r===1?0:(t-r)/Math.min(r,1-r);return{type:m.FunctionCall,functionName:"hsl",args:{type:m.List,separator:" ",head:{type:m.Number,value:n,unit:"deg"},tail:[{type:m.Number,value:i*100,unit:"%"},{type:m.Number,value:r*100,unit:"%"},{type:m.Literal,text:"/"},{type:m.Number,value:e.a}]}}}var Vr=k(()=>{d();f();g();ke();Or();Lt();Hr();Ro()});var Mo=k(()=>{d();f();g();Lt();Vr();Ro()});function jr(e,t){return a("pre",[l("cc-container")],[a("code",[l("cc-code")],e.map(o=>a("span",[],[o.propertyName,": ",rt(o.value,t),`;
`])))])}function rt(e,t){var o;switch(e.type){case m.Comment:return a("span",[l("cc-token-comment")],["/* ",e.text," */"]);case m.Color:return a("span",[],[a("i",[l("cc-color-preview"),ne({"--_bg":e.color}),p("aria-hidden","true")],[]),rt(e.value,t)]);case m.Keyword:return a("span",[l("cc-token-keyword")],[e.ident]);case m.List:return a("span",[],[[rt(e.head,t)],...e.tail.map(n=>[a("span",[l("cc-token-list")],[e.separator]),rt(n,t)])].flat());case m.Number:let r=(o=e.precision)!==null&&o!==void 0?o:t.decimalPlaces;return a("span",[l("cc-token-number")],[U(e.value,r).toString(10),a("span",[l("cc-token-unit")],[e.unit||""])]);case m.String:return a("span",[l("cc-token-string")],['"',e.value.replace(/"/g,'\\"'),'"']);case m.Literal:return a("span",[l("cc-token-literal")],[e.text]);case m.FunctionCall:return a("span",[],[a("span",[l("cc-token-function")],[e.functionName]),"(",rt(e.args,t),")"]);case m.Unknown:return a("span",[l("cc-token-unknown")],[e.text])}}var Yr,Kr=k(()=>{d();f();g();B();Se();Mo();Yr=`
  .cc-container {
    margin: 0;
    padding: var(--spacing_-1);

    background: var(--code-bg);
    border-radius: var(--panel-radii);
    color: var(--code-text);
    overflow: auto;
    user-select: text;
  }

  .cc-code {
    font-family: var(--font-family-mono);
    font-size: calc(var(--font-size) * 0.8);
  }

  .cc-color-preview {
    --_size: calc(var(--font-size) * 0.8);

    position: relative;
    display: inline-flex;
    width: var(--_size);
    height: var(--_size);
    border-radius: calc(var(--_size) / 6);
    margin: 0 var(--spacing_-5);

    background-image: url('data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><rect x="0" y="0" width="10" height="10" fill="%23fff" /><rect x="5" y="0" width="5" height="5" fill="%23ccc" /><rect x="0" y="5" width="5" height="5" fill="%23ccc" /></svg>');
    overflow: hidden;
    vertical-align: middle;
  }
  .cc-color-preview::after {
    content: "";
    display: block;
    position: absolute;
    top: 0;
    right: 0;
    bottom: 0;
    left: 0;
    border: 1px solid rgb(var(--color-gray-5) / 0.7);

    background: var(--_bg, transparent);
    border-radius: inherit;
  }

  .cc-token-string {
    color: var(--code-string);
  }

  .cc-token-number {
    color: var(--code-number);
  }

  .cc-token-comment {
    color: var(--code-comment);
    font-style: italic;
  }

  .cc-token-keyword {
    color: var(--code-keyword);
  }

  .cc-token-list {
    color: var(--code-list);
  }

  .cc-token-function {
    color: var(--code-function);
  }

  .cc-token-unit {
    color: var(--code-unit);
  }
`});function Xr(e=[]){return N("svg",[...e,p("viewBox","0 0 20 20"),p("aria-label","Close icon")],[N("path",[p("d","M1 19L19 1M19 19L1 1"),p("stroke-width","2"),p("stroke","currentColor")],[])])}function Zr(e=[]){return N("svg",[...e,p("viewBox","0 0 30 30"),p("aria-label","Copy icon")],[N("path",[p("d","M21 25.5C21 24.9477 20.5523 24.5 20 24.5C19.4477 24.5 19 24.9477 19 25.5H21ZM13 2H25V0H13V2ZM28 5V21H30V5H28ZM25 24H13V26H25V24ZM10 21V5H8V21H10ZM13 24C11.3431 24 10 22.6569 10 21H8C8 23.7614 10.2386 26 13 26V24ZM28 21C28 22.6569 26.6569 24 25 24V26C27.7614 26 30 23.7614 30 21H28ZM25 2C26.6569 2 28 3.34315 28 5H30C30 2.23858 27.7614 0 25 0V2ZM13 0C10.2386 0 8 2.23858 8 5H10C10 3.34315 11.3431 2 13 2V0ZM16.5 28H5V30H16.5V28ZM2 25V10H0V25H2ZM5 28C3.34315 28 2 26.6569 2 25H0C0 27.7614 2.23858 30 5 30V28ZM5 7H8V5H5V7ZM2 10C2 8.34315 3.34315 7 5 7V5C2.23858 5 0 7.23858 0 10H2ZM16.5 30C18.9853 30 21 27.9853 21 25.5H19C19 26.8807 17.8807 28 16.5 28V30Z"),p("fill","currentColor")],[])])}var qr=k(()=>{d();f();g();B()});function Ne({title:e,body:t,icon:o,onIconClick:r}){let n=[p("role","img"),l("ip-section-heading-button-icon")],i=o==="close"?Xr(n):o==="copy"?Zr(n):null;return a("div",[l("ip-section")],[a("div",[l("ip-section-heading")],[a("h4",[l("ip-section-heading-title")],[e]),i&&r&&be({title:o==="close"?"Close":"Copy",icon:i,onClick:r})]),...t])}var $r=k(()=>{d();f();g();B();Qe();qr()});function Qr({snackbar:e,preferences:t,selected:o,onOpenPreferencesPanel:r}){return R(()=>{if(!E(()=>!!o.get()).get())return;let n=i=>{i.key!=="Escape"||i.isComposing||(i.preventDefault(),i.stopPropagation(),o.set(null))};return document.addEventListener("keydown",n),()=>{document.removeEventListener("keydown",n)}}),E(()=>{let n=o.get();return n?a("div",[l("ip-root")],[Ne({title:n.name,body:[a("div",[l("ip-overview")],[a("p",[l("ip-prop")],[a("span",[l("ip-prop-label")],["Type:"]),a("span",[l("ip-prop-value")],[n.type])])]),q(n)?a("div",[l("ip-overview")],[a("p",[l("ip-prop")],[a("span",[l("ip-prop-label")],["Width:"]),a("span",[l("ip-prop-value")],[E(()=>U(n.absoluteBoundingBox.width,t.get().decimalPlaces)+"px")])]),a("p",[l("ip-prop")],[a("span",[l("ip-prop-label")],["Height:"]),a("span",[l("ip-prop-value")],[E(()=>U(n.absoluteBoundingBox.height,t.get().decimalPlaces)+"px")])])]):null,_t(n)?a("div",[l("ip-overview")],[a("p",[l("ip-prop")],[a("span",[l("ip-prop-label")],["Font:"]),a("span",[l("ip-prop-value")],[n.style.fontPostScriptName||n.style.fontFamily])])]):null],icon:"close",onIconClick:()=>{o.set(null)}}),It(n)&&(n.paddingTop>0||n.paddingRight>0||n.paddingBottom>0||n.paddingLeft>0)?Ne({title:"Padding",body:[a("p",[l("ip-prop")],[a("span",[l("ip-prop-label")],["Top:"]),a("span",[l("ip-prop-value")],[n.paddingTop.toString(10)])]),a("p",[l("ip-prop")],[a("span",[l("ip-prop-label")],["Right:"]),a("span",[l("ip-prop-value")],[n.paddingRight.toString(10)])]),a("p",[l("ip-prop")],[a("span",[l("ip-prop-label")],["Bottom:"]),a("span",[l("ip-prop-value")],[n.paddingBottom.toString(10)])]),a("p",[l("ip-prop")],[a("span",[l("ip-prop-label")],["Left:"]),a("span",[l("ip-prop-value")],[n.paddingLeft.toString(10)])])]}):Ct(n)&&(n.horizontalPadding>0||n.verticalPadding>0)?Ne({title:"Layout",body:[n.horizontalPadding>0?a("p",[l("ip-prop")],[a("span",[],["Padding(H): "]),n.horizontalPadding.toString(10)]):null,n.verticalPadding>0?a("p",[l("ip-prop")],[a("span",[],["Padding(V): "]),n.verticalPadding.toString(10)]):null]}):null,fr(n)?Ne({title:"Content",body:[a("code",[l("ip-text-content")],[n.characters])],icon:"copy",async onIconClick(){try{await navigator.clipboard.writeText(n.characters),e.set(["Copied text content to clipboard"])}catch(i){console.error("Failed to copy text content",i),e.set(["Failed to copy text content: ",i instanceof Error?i.message:String(i)])}}}):null,Ne({title:"CSS",body:[E(()=>{let i=t.get(),c=Ot(n,i);return jr(c,i)}),a("div",[l("ip-options")],[a("button",[l("ip-pref-action"),L("click",()=>{r()})],["Customize"])])],icon:"copy",onIconClick:async()=>{let i=t.once(),u=Ot(n,i).map(h=>No(h,i)).join(`
`);try{await navigator.clipboard.writeText(u),e.set(["Copied CSS code to clipboard"])}catch(h){console.error("Failed to copy CSS code",h),e.set(["Failed to copy CSS code: ",h instanceof Error?h.message:String(h)])}}})]):null})}var Jr,Ao=k(()=>{d();f();g();B();ke();Se();X();Kr();Mo();$r();Jr=`
  .ip-root {
    position: absolute;
    height: 100%;
    width: var(--panel-width);
    right: 0;
    border-left: var(--panel-border);

    background: var(--bg);
    color: var(--fg);
    overflow-y: auto;
    z-index: calc(var(--z-index) + 10);
  }
  .ip-root:focus-visible {
    box-shadow: inset 0 0 0 2px SelectedItem;
    outline: none;
  }

  .ip-section {
    padding: var(--spacing_1);
    border-bottom: var(--panel-border);
  }

  .ip-section-heading {
    display: flex;
    align-items: center;
    margin: 0;
    margin-bottom: var(--spacing_0);
  }

  .ip-section-heading-title {
    flex-grow: 1;
    flex-shrink: 1;
    font-size: calc(var(--font-size) * 1);
    margin: 0;
  }

  .ip-style-section {
    margin-bottom: var(--spacing_0);
  }

  .ip-overview {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--spacing_1) var(--spacing_2);
    margin: 0;
    margin-top: var(--spacing_2);
  }

  .ip-prop {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    justify-content: flex-start;
    margin: 0;
    gap: var(--spacing_-4);
  }

  .ip-prop-label {
    font-weight: bold;
    font-size: calc(var(--font-size) * 0.7);

    color: var(--subtle-fg);
  }
  .ip-prop-value {
    font-size: calc(var(--font-size) * 0.9);

    color: var(--fg);
    user-select: text;
  }

  .ip-text-content {
    display: block;
    width: 100%;
    padding: var(--spacing_-1);
    box-sizing: border-box;
    font-family: var(--font-family-mono);
    font-size: calc(var(--font-size) * 0.8);

    background: var(--code-bg);
    border-radius: var(--panel-radii);
    color: var(--code-text);
    user-select: text;
  }

  .ip-options {
    display: flex;
    justify-content: flex-end;
    margin-top: var(--spacing_-1);
  }

  .ip-pref-action {
    appearance: none;
    border: 1px solid var(--action-border);
    padding: var(--action-vertical-padding) var(--action-horizontal-padding);

    background: transparent;
    border-radius: var(--action-radius);
    color: var(--fg);
    cursor: pointer;
  }
  .ip-pref-action:hover {
    background-color: var(--action-overlay);
  }
  .ip-pref-action:focus {
    outline: none;
  }
  .ip-pref-action:focus-visible {
    border-color: SelectedItem;
    outline: 1px solid SelectedItem;
  }
`+Yr});var Lo,en=k(()=>{d();f();g();B();Lo={info:()=>N("svg",[p("viewBox","0 0 100 100"),l("mb-icon"),p("fill","none"),p("stroke-width","8")],[N("circle",[p("cx","50"),p("cy","50"),p("r","42"),p("stroke","currentColor")]),N("circle",[p("cx","50"),p("cy","30"),p("r","9"),p("fill","currentColor")]),N("rect",[p("x","44"),p("y","45"),p("width","12"),p("height","35"),p("fill","currentColor")])]),preferences:()=>N("svg",[p("viewBox","0 0 100 100"),l("mb-icon"),p("fill","none"),p("stroke-width","10")],[N("circle",[p("cx","50"),p("cy","50"),p("r","30"),p("stroke","currentColor")]),...Array.from({length:8}).map((e,t)=>{let o=45*t;return N("path",[p("d","M45,2 l10,0 l5,15 l-20,0 Z"),p("fill","currentColor"),ne({transform:`rotate(${o}deg)`,"transform-origin":"50px 50px"})])})])}});function on({slot:e,onOpenInfo:t,onOpenPreferences:o}){return a("div",[l("mb-root")],[a("div",[l("mb-menubar"),p("data-autohide",!1)],[a("div",[l("mb-slots")],e),a("div",[l("mb-actions")],[be({title:"File info",icon:Lo.info(),onClick:()=>{t()}}),be({title:"Preferences",icon:Lo.preferences(),onClick:()=>{o()}})])])])}var tn,Bo=k(()=>{d();f();g();B();Qe();en();tn=`
  .mb-root {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
  }
  .mb-root:has(+ .ip-root) {
    right: var(--panel-width);
  }

  .mb-root:hover > .mb-menubar[data-autohide],
  .mb-root:focus-within > .mb-menubar[data-autohide] {
    transition-delay: 0s;
    transform: translateY(0px);
  }

  .mb-menubar {
    padding: var(--spacing_-3);
    display: flex;

    background-color: var(--bg);
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.3);
    color: var(--fg);
    z-index: 1;
  }
  .mb-menubar[data-autohide] {
    transition: transform 0.15s 0.5s ease-out;
    transform: translateY(-100%);
  }

  .mb-menubar .sl-select {
    --action-border: transparent;
  }

  .mb-slots {
    flex: 1;
  }

  .mb-actions {
    flex-grow: 0;
    flex-shrink: 0;
    display: flex;
    gap: var(--spacing_-2);
  }
`});function rn(e=[]){return N("svg",[...e,p("viewBox","0 0 100 100"),p("aria-label","Check mark")],[N("path",[p("d","M10,50 L40,80 L90,20"),p("fill","none"),p("stroke","currentColor"),p("stroke-width","15")])])}var nn=k(()=>{d();f();g();B()});function ee({value:e,label:t,description:o,selected:r,group:n,onChange:i}){let c=n+"_"+e,u=c+"_description",h=a("input",[p("id",c),l("pp-choice-input"),p("aria-describedby",o?u:!1),p("type","radio"),p("name",n),bt("checked",E(()=>r.get()===e)),L("change",y=>{y.preventDefault(),i(e)})]);return a("div",[l("pp-choice-container")],[h,a("div",[l("pp-choice-box"),L("click",y=>{y.target instanceof HTMLAnchorElement||(y.preventDefault(),h.click())})],[rn([l("pp-choice-check"),p("aria-hidden","true")]),a("label",[p("for",c),l("pp-choice-label")],[t]),o&&a("p",[p("id",u),l("pp-choice-desc")],o)])])}var an,sn=k(()=>{d();f();g();B();X();nn();an=`
  .pp-choice-container {
    position: relative;
  }

  .pp-choice-input {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    pointer-events: none;

    opacity: 0;
  }

  .pp-choice-box {
    padding: var(--action-vertical-padding) var(--action-horizontal-padding);
    display: grid;
    grid-template-columns: min-content minmax(0, 1fr);
    grid-template-rows: max-content max-content;
    align-items: center;
    gap: var(--spacing_-2) var(--spacing_-1);
    border: 1px solid var(--action-border);
    border: 1px solid transparent;

    border-radius: var(--action-radius);
    cursor: pointer;
  }
  .pp-choice-input:checked + .pp-choice-box {
    border-color: var(--action-border);
  }
  .pp-choice-input:checked + .pp-choice-box > .pp-choice-check {
    color: var(--success-fg);

    opacity: 1;
  }
  .pp-choice-input:focus-visible + .pp-choice-box {
    box-shadow: 0 0 0 1px inset SelectedItem;
    border-color: SelectedItem;
  }
  .pp-choice-box:hover {
    background-color: var(--action-overlay);
  }

  .pp-choice-check {
    height: calc(var(--font-size) * 0.8);
    width: auto;

    color: var(--subtle-fg);

    opacity: 0.15;
  }

  .pp-choice-label {
    font-size: calc(var(--font-size) * 1);

    color: var(--fg);
  }

  .pp-choice-desc {
    grid-column: 1 / 3;
    margin: 0;
    font-size: calc(var(--font-size) * 0.8);

    color: var(--subtle-fg);
  }
`});function pn({preferences:e}){return a("div",[l("pp-root")],[$i(e),Ji(e),Qi(e),ea(e),ta(e),ra(e),oa(e)])}function zt({$error:e,initialValue:t,min:o,max:r,step:n=1,attrs:i=[],onChange:c}){return a("input",[...i,l("pp-input"),p("type","number"),bt("value",t.toString(10)),p("min",o.toString(10)),p("max",r.toString(10)),p("step",n.toString(10)),p("aria-invalid",E(()=>e.get()?"true":!1)),L("change",u=>{u.preventDefault();let h=parseInt(u.currentTarget.value,10);if(!Number.isFinite(h)){e.set("Please input a valid number.");return}if(h<o){e.set("Input must be greater than or equal to "+o.toString(10)+".");return}if(h>r){e.set("Input must be less than or equal to "+r.toString(10)+".");return}e.set(null),c(h)})])}function $i(e){let t=E(()=>e.get().cssColorNotation),o=r=>{e.set({...e.once(),cssColorNotation:r})};return a("div",[],[a("span",[l("pp-section-header")],["CSS color notation"]),a("div",[l("pp-choice-list")],[ee({value:"hex",label:"RGB (Hex)",selected:t,group:"color_notation",onChange:o}),ee({value:"rgb",label:"RGB",selected:t,group:"color_notation",onChange:o}),ee({value:"hsl",label:"HSL",selected:t,group:"color_notation",onChange:o}),ee({value:"color-srgb",label:"sRGB",selected:t,description:["Display colors with ",a("code",[],["color"])," function in sRGB color space. When the Figma file is set to use Display P3 color space, ","color gamut would be inaccurate."],group:"color_notation",onChange:o}),ee({value:"display-p3",label:"Display P3",selected:t,description:["Display colors in Display P3 color space. ","Suitable for Figma files set to use Display P3 color space. ","When the Figma file is set to use sRGB color space (default), resulting colors may be oversaturated. ","If the user environment does not support Display P3 color space, out-of-gamut colors are clamped (CSS Gamut Mapping)."],group:"color_notation",onChange:o}),ee({value:"srgb-to-display-p3",label:"Display P3 (sRGB range)",selected:t,description:["Display colors in Display P3 color space. ","This mode treats original color as sRGB and converts it to Display P3 color using ",a("a",[p("href","https://drafts.csswg.org/css-color-4/#predefined-to-predefined"),p("target","_blank")],["a method described in CSS Color Module 4 draft spec"]),". ","When the Figma file is set to use Display P3 color space, resulting colors may be undersaturated. ","The colors generated by this mode look same regardless of whether the user environment supports Display P3 color space or not. "],group:"color_notation",onChange:o})])])}function Ji(e){let t=E(()=>e.get().lengthUnit),o=r=>{e.set({...e.once(),lengthUnit:r})};return a("div",[],[a("span",[l("pp-section-header")],["CSS length unit"]),a("div",[l("pp-choice-list")],[ee({value:"px",label:"px",selected:t,group:"length_unit",onChange:o}),ee({value:"rem",label:"rem",selected:t,description:["Showing rem sizes to match the px sizes, assuming the ",a("code",[],[":root"])," is set to ",E(()=>{let{rootFontSizeInPx:r,decimalPlaces:n}=e.get();return U(r,n).toString(10)}),"px. ","This option changes ",a("b",[],["every"])," length unit to rem, even where the use of px is preferable."],group:"length_unit",onChange:o})])])}function Qi(e){let t=E(()=>e.get().lengthUnit==="rem"),o=new T(null);return E(()=>{if(!t.get())return null;let r="root_font_size",n=r+"_desc";return a("div",[],[a("label",[p("for",r),l("pp-section-header")],["Root font size for rem calculation"]),zt({$error:o,initialValue:e.once().rootFontSizeInPx,min:1,max:100,attrs:[p("id",r),p("aria-describedby",n)],onChange(i){e.set({...e.once(),rootFontSizeInPx:i})}}),E(()=>{let i=o.get();return i?a("p",[l("pp-error")],[i]):null}),a("p",[p("id",n),l("pp-description")],["Font size set to your page's ",a("code",[],[":root"])," in px. ","When unset, 16px (default value) is the recommended value as it is the default value most browser/platform uses. ","When you set 62.5% (or similar) to make 1rem to match 10px, input 10px. ","With the current setting, 1px = ",E(()=>{let{rootFontSizeInPx:i,decimalPlaces:c}=e.get();return U(1/i,c+2).toString(10)}),"rem. "])])})}function ea(e){let t=E(()=>e.get().enableColorPreview?"true":"false"),o=r=>{e.set({...e.once(),enableColorPreview:r==="true"})};return a("div",[],[a("span",[l("pp-section-header")],["CSS color preview"]),a("div",[l("pp-choice-list")],[ee({value:"true",label:"Enabled",selected:t,description:["Displays a color preview next to a CSS color value."],group:"color_preview",onChange:o}),ee({value:"false",label:"Disabled",selected:t,description:["Do not display color previews inside CSS code."],group:"color_preview",onChange:o})])])}function ta(e){let t=new T(null),o="decimal_places",r=o+"_desc";return a("div",[],[a("label",[p("for",o),l("pp-section-header")],["Decimal places"]),zt({$error:t,initialValue:e.once().decimalPlaces,min:0,max:10,attrs:[p("id",o),p("aria-describedby",r)],onChange(n){e.set({...e.once(),decimalPlaces:n})}}),E(()=>{let n=t.get();return n?a("p",[l("pp-error")],[n]):null}),a("p",[p("id",r),l("pp-description")],["The number of decimal places to show in UI and CSS code. Some parts ignore, add to, or subtract to this number. ","With the current setting, ",cn.toString(10)," would be rounded to ",E(()=>{let{decimalPlaces:n}=e.get();return U(cn,e.get().decimalPlaces).toString(10)+(n===0?" (integer)":"")}),". "])])}function oa(e){let t=new T(null),o="zoom_speed",r=o+"_desc";return a("div",[],[a("label",[p("for",o),l("pp-section-header")],["Viewport zoom speed"]),zt({$error:t,initialValue:e.once().viewportZoomSpeed,min:0,max:999,attrs:[p("id",o),p("aria-describedby",r)],onChange(n){e.set({...e.once(),viewportZoomSpeed:n})}}),E(()=>{let n=t.get();return n?a("p",[l("pp-error")],[n]):null}),a("p",[p("id",r),l("pp-description")],["The speed of viewport scaling action."])])}function ra(e){let t=new T(null),o="pan_speed",r=o+"_desc";return a("div",[],[a("label",[p("for",o),l("pp-section-header")],["Viewport pan speed"]),zt({$error:t,initialValue:e.once().viewportPanSpeed,min:0,max:999,attrs:[p("id",o),p("aria-describedby",r)],onChange(n){e.set({...e.once(),viewportPanSpeed:n})}}),E(()=>{let n=t.get();return n?a("p",[l("pp-error")],[n]):null}),a("p",[p("id",r),l("pp-description")],["The speed of viewport pan/move action."])])}var ln,cn,Do=k(()=>{d();f();g();B();Se();X();sn();ln=`
  .pp-root {
    overflow-y: auto;
  }

  .pp-section-header {
    display: block;
    margin: 0;
    margin-top: var(--spacing_5);
    margin-bottom: var(--spacing_1);
    font-size: calc(var(--font-size) * 1.1);
    font-weight: bold;
  }

  .pp-choice-list {
    display: flex;
    flex-direction: column;
    align-items: stretch;
    justify-content: flex-start;
    gap: var(--spacing_-2);
  }

  .pp-input {
    appearance: none;
    border: 1px solid var(--action-border);
    padding: var(--action-vertical-padding) var(--action-horizontal-padding);
    display: inline-block;
    font-size: calc(var(--font-size) * 0.9);
    min-width: 6em;

    background: transparent;
    border-radius: var(--action-radius);
    color: var(--fg);
  }
  .pp-input:focus {
    outline: none;
  }
  .pp-input:focus-visible {
    border-color: SelectedItem;
    outline: 1px solid SelectedItem;
  }

  .pp-description, .pp-error {
    margin: 0;
    margin-top: var(--spacing_0);
    font-size: calc(var(--font-size) * 0.8);

    color: var(--subtle-fg);
  }

  .pp-error {
    color: var(--error-fg);
  }
`+an;cn=1.23456789123});function dn({options:e,attrs:t=[],wrapperAttrs:o=[],value:r,onChange:n}){return a("div",[l("sl-wrapper"),...o],[a("select",[l("sl-select"),ar(E(()=>i=>{i.value=(r instanceof T?r.get():r)||""})),L("change",i=>{i.currentTarget instanceof HTMLSelectElement&&n?.(i.currentTarget.value)}),...t],e),N("svg",[p("viewBox","0 0 100 100"),l("sl-caret"),p("aria-hidden","true")],[N("path",[p("d","M0,25 l50,50 l50,-50")])])])}var un,Oo=k(()=>{d();f();g();B();X();un=`
  .sl-wrapper {
    --_caret-size: calc(var(--font-size) * 0.625);
    --_caret-width: calc(var(--_caret-size) * 0.8);

    position: relative;
    display: inline-flex;
    box-sizing: border-box;
  }

  .sl-select {
    appearance: none;
    padding: var(--action-vertical-padding) var(--action-horizontal-padding);
    padding-right: calc(var(--action-horizontal-padding) * 2 + var(--_caret-size));
    margin: 0;
    border: 1px solid var(--action-border);
    border: none;
    box-sizing: border-box;
    font-size: calc(var(--font-size) * 0.8);
    width: 100%;

    background: transparent;
    border-radius: var(--action-radius);
    color: inherit;
    cursor: pointer;
    outline: none;
  }
  .sl-select:hover {
    background-color: var(--action-overlay);
  }
  .sl-select:focus {
    outline: none;
  }
  .sl-select:focus-visible {
    outline: 2px solid SelectedItem;
  }

  .sl-caret {
    position: absolute;
    right: var(--action-horizontal-padding);
    width: var(--_caret-size);
    height: var(--_caret-size);
    top: 0;
    bottom: 0;
    margin: auto 0;

    pointer-events: none;
    stroke: currentColor;
    stroke-width: var(--_caret-width);
    fill: none;
  }
`});function gn({signal:e,lifetimeMs:t,attrs:o=[]}){return R(()=>{if(!e.get())return;let r=setTimeout(()=>{e.set(null)},t);return()=>{clearTimeout(r)}}),a("div",[...o,l("sn-container"),p("aria-live","polite")],[E(()=>{let r=e.get();return r?a("div",[l("sn-wrapper")],[a("p",[l("sn-bar")],r)]):null})])}var fn,zo=k(()=>{d();f();g();B();X();fn=`
  .sn-container {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;

    overflow: hidden;
    pointer-events: none;
  }

  @keyframes slidein {
    0% {
      opacity: 0;
      transform: translateY(30%);
    }

    70% {
      opacity: 1;
    }

    100% {
      transform: translateY(0px);
    }
  }

  @keyframes fadein {
    from {
      opacity: 0;
    }

    to {
      opacity: 1;
    }
  }

  .sn-wrapper {
    position: absolute;
    right: 0;
    bottom: 0;
    left: 0;
    padding: var(--snackbar-margin);
    min-width: 0;
    width: 100%;
    display: inline-flex;
    justify-content: center;
    align-items: center;
  }

  .sn-bar {
    margin: 0;
    min-width: 0;
    display: inline-block;
    padding: var(--snackbar-padding);
    font-family: var(--snackbar-font-family);
    font-size: var(--snackbar-font-size);
    border: var(--snackbar-border);
    box-sizing: border-box;

    background-color: var(--snackbar-bg);
    border-radius: var(--snackbar-radius);
    box-shadow: var(--snackbar-shadow);
    color: var(--snackbar-fg);
    pointer-events: all;
    z-index: calc(var(--z-index) + 11);

    animation: 0.15s ease-in 0s 1 forwards slidein;
  }

  @media (prefers-reduced-motion: reduce) {
    .sn-bar {
      animation-name: fadein;
    }
  }
`});function hn(e){return e.type===0}function ge(e){return{type:1,error:e}}function mn(e){return e.type===1}function Wt(e){return{type:2,data:e}}function Ut(e){return e.type===3}function bn(e){return e.type===4}function yn(e){return e.type===5}var Ht,Gt,vn,Ho,Vt=k(()=>{d();f();g();Ht={type:0};Gt={type:3};vn={type:4};Ho={type:5}});function Yt({state:e,preferences:t,infoContents:o,frameCanvas:r,menuSlot:n,caller:i}){let c=new T(null);return E(()=>{let u=e.get();if(hn(u))return i==="file"?Rt({title:["No Figma file"],body:[a("p",[],["Both Figma file data and rendered images are missing. ","Please provide those in order to start Figspec File Viewer. "])]}):Rt({title:["No Figma frame"],body:[a("p",[],["Both frame data and rendered image are missing. ","Please provide those in order to start Figspec Frame Viewer. "])]});if(mn(u))return Rt({title:["Failed to render Figma ",i],body:[a("p",[],["Couldn't render the Figma ",i," due to an error."]),a("pre",[],[u.error.message,`

`,u.error.stack])]});let h=new T(Gt),y=new T(null),b=r(u.data,y,h,c),x=E(()=>{let S=h.get();return bn(S)?et({body:[o(u.data)],onClose(){h.set(Gt)}}):yn(S)?et({body:[pn({preferences:t})],onClose(){h.set(Gt)}}):a("div",[],[on({slot:[n?.(u.data)],onOpenInfo(){h.set(vn)},onOpenPreferences(){h.set(Ho)}}),Qr({selected:y,preferences:t,snackbar:c,onOpenPreferencesPanel(){h.set(Ho)}})])});return a("div",[l("ui-root")],[b,x,gn({signal:c,lifetimeMs:na})])})}var xn,na,jt=k(()=>{d();f();g();B();X();Vt();Eo();Nt();Ao();Bo();Do();zo();xn=`
  .ui-root {
    border-radius: inherit;
  }
`,na=3e3});var _n,In=k(()=>{d();f();g();Eo();Nt();Qe();At();Ao();Bo();Do();Oo();zo();jt();_n=xn+Jr+un+Er+Fr+tn+Ar+Tr+ln+fn});var ia,Cn,aa,Kt,Wo=k(()=>{d();f();g();In();ia=`
  :host {
    /*
      Palette from: https://yeun.github.io/open-color/
      https://github.com/yeun/open-color/blob/3a716ee1f5ff5456db33cb8a6e964afdca1e7bc3/LICENSE
    */
    --color-gray-0: 248 249 250;
    --color-gray-1: 241 243 245;
    --color-gray-2: 233 236 239;
    --color-gray-3: 222 226 230;
    --color-gray-5: 173 181 189;
    --color-gray-6: 134 142 150;
    --color-gray-7: 73 80 87;
    --color-gray-8: 52 58 64;
    --color-gray-9: 33 37 41;
    --color-red-4: 255 135 135;
    --color-red-9: 201 42 42;
    --color-grape-3: 229 153 247;
    --color-grape-8: 156 54 181;
    --color-blue-9: 24 100 171;
    --color-cyan-3: 102 217 232;
    --color-cyan-8: 12 133 153;
    --color-green-3: 140 233 154;
    --color-green-8: 47 158 68;
    --color-yellow-2: 255 236 153;
    --color-orange-8: 232 89 12;
    --color-orange-9: 217 72 15;

    /* Typography */
    --font-family-sans: var(--figspec-font-family-sans, system-ui, ui-sans-serif, sans-serif);
    --font-family-mono: var(--figspec-font-family-mono, monospace);
    --font-size: var(--figspec-font-size, 1rem);

    /* Spacing */
    --spacing-base: var(--figspec-spacing-base, 10px);
    --spacing-scale: var(--figspec-spacing-scale, 1.25);

    --spacing_0: var(--figspec-spacing_0, var(--spacing-base));
    --spacing_1: var(--figspec_spacing_1, calc(var(--spacing_0) * var(--spacing-scale)));
    --spacing_2: var(--figspec_spacing_2, calc(var(--spacing_1) * var(--spacing-scale)));
    --spacing_3: var(--figspec_spacing_3, calc(var(--spacing_2) * var(--spacing-scale)));
    --spacing_4: var(--figspec_spacing_4, calc(var(--spacing_3) * var(--spacing-scale)));
    --spacing_5: var(--figspec_spacing_5, calc(var(--spacing_4) * var(--spacing-scale)));
    --spacing_-1: var(--figspec_spacing_-1, calc(var(--spacing_0) / var(--spacing-scale)));
    --spacing_-2: var(--figspec_spacing_-2, calc(var(--spacing_-1) / var(--spacing-scale)));
    --spacing_-3: var(--figspec_spacing_-3, calc(var(--spacing_-2) / var(--spacing-scale)));
    --spacing_-4: var(--figspec_spacing_-4, calc(var(--spacing_-3) / var(--spacing-scale)));
    --spacing_-5: var(--figspec_spacing_-5, calc(var(--spacing_-4) / var(--spacing-scale)));

    /* Action */
    --default-action-overlay: rgb(var(--color-gray-8) / 0.1);
    --default-action-border: rgb(var(--color-gray-5) / 0.5);
    --default-action-horizontal-padding: var(--spacing_-1);
    --default-action-vertical-padding: var(--spacing_-2);

    --action-overlay: var(--figspec-action-overlay, var(--default-action-overlay));
    --action-border: var(--figspec-action-border, var(--default-action-border));
    --action-horizontal-padding: var(--figspec-action-horizontal-padding, var(--default-action-horizontal-padding));
    --action-vertical-padding: var(--figspec-action-vertical-padding, var(--default-action-vertical-padding));
    --action-radius: var(--figspec-action-radius, 4px);

    /* Canvas */
    --default-canvas-bg: #e5e5e5;

    --canvas-bg: var(--figspec-canvas-bg, var(--default-canvas-bg));

    /* Base styles */
    --default-fg: rgb(var(--color-gray-9));
    --default-bg: rgb(var(--color-gray-0));
    --default-subtle-fg: rgb(var(--color-gray-7));
    --default-success-fg: rgb(var(--color-green-8));
    --default-error-fg: rgb(var(--color-red-9));

    --fg: var(--figspec-fg, var(--default-fg));
    --bg: var(--figspec-bg, var(--default-bg));
    --subtle-fg: var(--figspec-subtle-fg, var(--default-subtle-fg));
    --success-fg: var(--figspec-success-fg, var(--default-success-fg));
    --error-fg: var(--figspec-error-fg, var(--default-error-fg));
    --z-index: var(--figspec-viewer-z-index, 0);

    /* Code, syntax highlighting */
    /* https://yeun.github.io/open-color/ */
    --default-code-bg: rgb(var(--color-gray-2));
    --default-code-text: rgb(var(--color-gray-9));
    --default-code-keyword: rgb(var(--color-grape-8));
    --default-code-string: rgb(var(--color-green-8));
    --default-code-number: rgb(var(--color-cyan-8));
    --default-code-list: rgb(var(--color-gray-6));
    --default-code-comment: rgb(var(--color-gray-5));
    --default-code-literal: var(--default-code-number);
    --default-code-function: var(--default-code-keyword);
    --default-code-unit: rgb(var(--color-orange-8));

    --code-bg: var(--figspec-code-bg, var(--default-code-bg));
    --code-text: var(--figspec-code-text, var(--default-code-text));
    --code-keyword: var(--figspec-code-keyword, var(--default-code-keyword));
    --code-string: var(--figspec-code-string, var(--default-code-string));
    --code-number: var(--figspec-code-number, var(--default-code-number));
    --code-list: var(--figspec-code-list, var(--default-code-list));
    --code-comment: var(--figspec-code-comment, var(--default-code-comment));
    --code-literal: var(--figspec-code-literal, var(--default-code-literal));
    --code-function: var(--figspec-code-function, var(--default-code-function));
    --code-unit: var(--figspec-code-unit, var(--default-code-unit));

    /* Panel */
    --panel-border: 1px solid rgb(var(--color-gray-5) / 0.5);
    --panel-radii: 2px;
    --panel-width: 300px;

    /* Snackbar */
    --default-snackbar-bg: rgb(var(--color-gray-8));
    --default-snackbar-fg: rgb(var(--color-gray-0));
    --snackbar-fg: var(--figspec-snackbar-fg, var(--default-snackbar-fg));
    --snackbar-bg: var(--figspec-snackbar-bg, var(--default-snackbar-bg));
    --snackbar-radius: var(--figspec-snackbar-radius, 6px);
    --snackbar-font-size: var(--figspec-snackbar-font-size, calc(var(--font-size) * 0.9));
    --snackbar-font-family: var(--figspec-snackbar-font-family, var(--font-family-sans));
    --snackbar-shadow: var(--figspec-snackbar-shadow, 0 1px 3px rgb(0 0 0 / 0.3));
    --snackbar-margin: var(--figspec-snackbar-margin, var(--spacing_-3) var(--spacing_-2));
    --snackbar-padding: var(--figspec-snackbar-padding, var(--spacing_-2) var(--spacing_0));
    --snackbar-border: var(--figspec-snackbar-border, none);

    --guide-thickness: var(--figspec-guide-thickness, 1.5px);
    --guide-color: var(--figspec-guide-color, rgb(var(--color-orange-9)));
    --guide-selected-color: var(
      --figspec-guide-selected-color,
      rgb(var(--color-blue-9))
    );
    --guide-tooltip-fg: var(--figspec-guide-tooltip-fg, rgb(var(--color-gray-0)));
    --guide-selected-tooltip-fg: var(
      --figspec-guide-selected-tooltip-fg,
      rgb(var(--color-gray-0))
    );
    --guide-tooltip-bg: var(
      --figspec-guide-tooltip-bg,
      var(--guide-color)
    );
    --guide-selected-tooltip-bg: var(
      --figspec-guide-selected-tooltip-bg,
      var(--guide-selected-color)
    );
    --guide-tooltip-font-size: var(
      --figspec-guide-tooltip-font-size,
      calc(var(--font-size) * 0.8)
    );

    position: relative;
    display: block;
    font-size: var(--font-size);
    font-family: var(--font-family-sans);

    background-color: var(--bg);
    color: var(--fg);
    user-select: none;
    overflow: hidden;
    z-index: var(--z-index);
  }

  @media (pointer: coarse) {
    :host {
      --default-action-horizontal-padding: var(--spacing_0);
      --default-action-vertical-padding: var(--spacing_-1);
    }
  }
`,Cn=`
  color-scheme: dark;

  --default-action-overlay: rgb(var(--color-gray-0) / 0.15);

  --default-fg: rgb(var(--color-gray-0));
  --default-bg: rgb(var(--color-gray-9));
  --default-subtle-fg: rgb(var(--color-gray-5));
  --default-success-fg: rgb(var(--color-green-3));
  --default-error-fg: rgb(var(--color-red-4));

  --default-code-bg: rgb(var(--color-gray-8));
  --default-code-text: rgb(var(--color-gray-1));
  --default-code-keyword: rgb(var(--color-grape-3));
  --default-code-string: rgb(var(--color-green-3));
  --default-code-number: rgb(var(--color-cyan-3));
  --default-code-list: rgb(var(--color-gray-3));
  --default-code-comment: rgb(var(--color-gray-6));
  --default-code-unit: rgb(var(--color-yellow-2));
`,aa=`
  :host([theme="light"]) {
    color-scheme: light;
  }

  :host([theme="dark"]) {
    ${Cn}
  }

  @media (prefers-color-scheme: dark) {
    :host(:not([theme="light"])) {
      ${Cn}
    }
  }
`,Kt=ia+aa+_n});function ca(e){for(let t in e.nodes){let o=e.nodes[t];switch(o.document.type){case"CANVAS":case"FRAME":case"GROUP":case"COMPONENT":case"COMPONENT_SET":return o.document}}return null}var sa,W,Re,nt,it,Go,at,we,Uo,xe,kn=k(()=>{d();f();g();B();So();Po();X();Wo();Vt();jt();At();sa=function(e,t,o,r,n){if(r==="m")throw new TypeError("Private method is not writable");if(r==="a"&&!n)throw new TypeError("Private accessor was defined without a setter");if(typeof t=="function"?e!==t||!n:!t.has(e))throw new TypeError("Cannot write private member to an object whose class did not declare it");return r==="a"?n.call(e,o):n?n.value=o:t.set(e,o),o},W=function(e,t,o,r){if(o==="a"&&!r)throw new TypeError("Private accessor was defined without a getter");if(typeof t=="function"?e!==t||!r:!t.has(e))throw new TypeError("Cannot read private member from an object whose class did not declare it");return o==="m"?r:o==="a"?r.call(e):r?r.value:t.get(e)},xe=class extends HTMLElement{set preferences(t){sa(this,at,t,"f"),W(this,we,"f").set({...t})}get preferences(){return W(this,we,"f").once()}constructor(){super(),Re.set(this,new T(null)),nt.set(this,new T(null)),it.set(this,new T(null)),Go.set(this,E(()=>{let r=W(this,nt,"f").get(),n=W(this,it,"f").get();if(!r&&!n)return Ht;if(!n)return ge(new Error("Image file URI is required"));if(!r)return ge(new Error("Returned result of Get File Nodes API is required"));let i=ca(r);return i?Wt([r,i,n]):ge(new Error("No renderable node is found in the data"))})),at.set(this,{...Ft}),we.set(this,new T({...W(this,at,"f")})),Uo.set(this,Yt({caller:"frame",state:W(this,Go,"f"),preferences:W(this,we,"f"),infoContents:([r])=>Mt([{label:"Filename",content:[r.name]},{label:"Last modified",content:[new Date(r.lastModified).toLocaleString()]},E(()=>{let n=W(this,Re,"f").get();return n?{label:"Frame link",content:[a("a",[p("href",n),p("target","_blank"),p("rel","noopener")],[n])]}:null})]),frameCanvas:([,r,n],i,c,u)=>{let h=new ce(W(this,we,"f"),i,u);h.render([r],new Map([[r.id,n]]));let y=!0;return R(()=>{let b=i.get();if(y){y=!1;return}this.dispatchEvent(new CustomEvent("nodeselect",{detail:{node:b}}))}),R(()=>{if(Ut(c.get()))return h.connectedCallback(),()=>{h.disconnectedCallback()}}),R(()=>()=>{h.clear()}),h.container}}));let t=this.attachShadow({mode:"open"}),o=document.createElement("style");o.textContent+=Kt,o.textContent+=ce.styles,t.appendChild(o),R(()=>{let r=W(this,Uo,"f").get();return t.appendChild(r),()=>{t.removeChild(r)}}),R(()=>{let r=W(this,we,"f").get();Tt(W(this,at,"f"),r)||this.dispatchEvent(new CustomEvent("preferencesupdate",{detail:{preferences:r}}))})}get link(){return W(this,Re,"f").once()}set link(t){W(this,Re,"f").set(t)}get renderedImage(){return W(this,it,"f").once()}set renderedImage(t){t&&W(this,it,"f").set(t)}get apiResponse(){return W(this,nt,"f").once()}set apiResponse(t){t&&W(this,nt,"f").set(t)}attributeChangedCallback(t,o,r){if(r!==o&&t==="link"){W(this,Re,"f").set(r||null);return}}};Re=new WeakMap,nt=new WeakMap,it=new WeakMap,Go=new WeakMap,at=new WeakMap,we=new WeakMap,Uo=new WeakMap;xe.observedAttributes=["link"]});var la,M,Me,Ae,st,Xt,_e,Vo,ct,Ie,Yo,Ce,Sn=k(()=>{d();f();g();B();ke();So();Po();X();Wo();Vt();jt();At();Oo();la=function(e,t,o,r,n){if(r==="m")throw new TypeError("Private method is not writable");if(r==="a"&&!n)throw new TypeError("Private accessor was defined without a setter");if(typeof t=="function"?e!==t||!n:!t.has(e))throw new TypeError("Cannot write private member to an object whose class did not declare it");return r==="a"?n.call(e,o):n?n.value=o:t.set(e,o),o},M=function(e,t,o,r){if(o==="a"&&!r)throw new TypeError("Private accessor was defined without a getter");if(typeof t=="function"?e!==t||!r:!t.has(e))throw new TypeError("Cannot read private member from an object whose class did not declare it");return o==="m"?r:o==="a"?r.call(e):r?r.value:t.get(e)},Ce=class extends HTMLElement{set preferences(t){la(this,ct,t,"f"),M(this,Ie,"f").set({...t})}get preferences(){return M(this,Ie,"f").once()}constructor(){super(),Me.set(this,new T(null)),Ae.set(this,new T(null)),st.set(this,new T(null)),Xt.set(this,E(()=>{let r=new Map,n=M(this,Ae,"f").get();if(!n)return r;for(let i of ao(n.document))r.set(i.id,i);return r})),_e.set(this,new T(null)),Vo.set(this,E(()=>{let r=M(this,Ae,"f").get(),n=M(this,st,"f").get();if(!r&&!n)return Ht;if(!n)return ge(new Error("Rendered image set is required"));if(!r)return ge(new Error("Returned result of Get File API is required"));let i=M(this,Xt,"f").get();return i.size?Wt([r,n,i]):ge(new Error("No node has type=CANVAS."))})),ct.set(this,{...Ft}),Ie.set(this,new T({...M(this,ct,"f")})),Yo.set(this,Yt({caller:"file",state:M(this,Vo,"f"),preferences:M(this,Ie,"f"),infoContents:([r,,n])=>Mt([{label:"Filename",content:[r.name]},{label:"Last modified",content:[new Date(r.lastModified).toLocaleString()]},E(()=>{let i=M(this,Me,"f").get();return i?{label:"File link",content:[a("a",[p("href",i),p("target","_blank"),p("rel","noopener")],[i])]}:null}),{label:"Number of canvases",content:[n.size.toString(10)]}]),menuSlot:([,,r])=>E(()=>dn({value:E(()=>{var n;return(n=M(this,_e,"f").get())!==null&&n!==void 0?n:""}),options:Array.from(r).map(([,n])=>a("option",[p("value",n.id)],[n.name])),onChange:n=>{r.has(n)&&M(this,_e,"f").set(n)}})),frameCanvas:([,r,n],i,c,u)=>{let h=new ce(M(this,Ie,"f"),i,u);R(()=>{i.set(null);let b=M(this,_e,"f").get();if(typeof b!="string")return;let x=n.get(b);if(x)return h.render([x],r),()=>{h.clear()}});let y=!0;return R(()=>{let b=i.get();if(y){y=!1;return}this.dispatchEvent(new CustomEvent("nodeselect",{detail:{node:b}}))}),R(()=>{if(Ut(c.get()))return h.connectedCallback(),()=>{h.disconnectedCallback()}}),h.container}}));let t=this.attachShadow({mode:"open"}),o=document.createElement("style");o.textContent+=Kt,o.textContent+=ce.styles,t.appendChild(o),R(()=>{for(let[r]of M(this,Xt,"f").get())return M(this,_e,"f").set(r),()=>{M(this,_e,"f").set(null)}}),R(()=>{let r=M(this,Yo,"f").get();return t.appendChild(r),()=>{t.removeChild(r)}}),R(()=>{let r=M(this,Ie,"f").get();Tt(M(this,ct,"f"),r)||this.dispatchEvent(new CustomEvent("preferencesupdate",{detail:{preferences:r}}))})}set link(t){M(this,Me,"f").set(t)}get link(){return M(this,Me,"f").once()}get renderedImages(){let t=M(this,st,"f").once();return t?Object.fromEntries(t.entries()):null}set renderedImages(t){let o=new Map;for(let r in t)o.set(r,t[r]);M(this,st,"f").set(o)}get apiResponse(){return M(this,Ae,"f").once()}set apiResponse(t){t&&M(this,Ae,"f").set(t)}attributeChangedCallback(t,o,r){if(r!==o&&t==="link"){M(this,Me,"f").set(r||null);return}}};Me=new WeakMap,Ae=new WeakMap,st=new WeakMap,Xt=new WeakMap,_e=new WeakMap,Vo=new WeakMap,ct=new WeakMap,Ie=new WeakMap,Yo=new WeakMap;Ce.observedAttributes=["link"]});var Pn=k(()=>{d();f();g();kn();Sn();customElements.get("figspec-file-viewer")||customElements.define("figspec-file-viewer",Ce);customElements.get("figspec-frame-viewer")||customElements.define("figspec-frame-viewer",xe)});var pa,En,Fn,lt,Tn=k(()=>{d();f();g();pa=new Set(["children","localName","ref","style","className"]),En=new WeakMap,Fn=(e,t,o,r,n)=>{let i=n?.[t];i===void 0?(e[t]=o,o==null&&t in HTMLElement.prototype&&e.removeAttribute(t)):o!==r&&((c,u,h)=>{let y=En.get(c);y===void 0&&En.set(c,y=new Map);let b=y.get(u);h!==void 0?b===void 0?(y.set(u,b={handleEvent:h}),c.addEventListener(u,b)):b.handleEvent=h:b!==void 0&&(y.delete(u),c.removeEventListener(u,b))})(e,i,o)},lt=({react:e,tagName:t,elementClass:o,events:r,displayName:n})=>{let i=new Set(Object.keys(r??{})),c=e.forwardRef(((u,h)=>{let y=e.useRef(new Map),b=e.useRef(null),x={},w={};for(let[S,F]of Object.entries(u))pa.has(S)?x[S==="className"?"class":S]=F:i.has(S)||S in o.prototype?w[S]=F:x[S]=F;return e.useLayoutEffect((()=>{if(b.current===null)return;let S=new Map;for(let F in w)Fn(b.current,F,u[F],y.current.get(F),r),y.current.delete(F),S.set(F,u[F]);for(let[F,j]of y.current)Fn(b.current,F,void 0,j,r);y.current=S})),e.useLayoutEffect((()=>{b.current?.removeAttribute("defer-hydration")}),[]),x.suppressHydrationWarning=!0,e.createElement(t,{...x,ref:e.useCallback((S=>{b.current=S,typeof h=="function"?h(S):h!==null&&(h.current=S)}),[h])})}));return c.displayName=n??o.name,c}});var Nn=k(()=>{d();f();g();Tn()});var Rn=k(()=>{d();f();g();Nn()});var Mn,An,Ln=k(()=>{d();f();g();Pn();Rn();De();Mn=lt({react:dt,tagName:"figspec-frame-viewer",elementClass:xe,events:{onNodeSelect:"nodeselect",onPreferencesUpdate:"preferencesupdate"}}),An=lt({react:dt,tagName:"figspec-file-viewer",elementClass:Ce,events:{onNodeSelect:"nodeselect",onPreferencesUpdate:"preferencesupdate"}})});var zn={};Xo(zn,{Figspec:()=>Dn,default:()=>da});function Zt(e){return e.status!==200?Promise.reject(e.statusText):e.json()}function ua(e){if(e.accessToken)return e.accessToken;try{return _.STORYBOOK_FIGMA_ACCESS_TOKEN??null}catch{return null}}function On(e){return"absoluteBoundingBox"in e?[e]:!e.children||e.children.length===0?[]:e.children.map(On).reduce((t,o)=>t.concat(o),[])}var Bn,Dn,da,Hn=k(()=>{d();f();g();vt();De();Ln();ht();ft();Bn=Y`
  position: absolute;
  top: 0;
  right: 0;
  bottom: 0;
  left: 0;
`;Dn=({config:e})=>{let[t,o]=K({state:"loading"}),r=async n=>{o({state:"loading"});try{let i=e.url.match(eo);if(!i)throw new Error(e.url+" is not a valid Figma URL.");let[,,c]=i,u=new URL(e.url).searchParams.get("node-id"),h=ua(e);if(!h)throw new Error("Personal Access Token is required.");let y={"X-FIGMA-TOKEN":h},b=new URL(`https://api.figma.com/v1/files/${c}`),x=new URL(`https://api.figma.com/v1/images/${c}`);if(x.searchParams.set("format","svg"),!u){let F=await fetch(b.href,{headers:y,signal:n}).then(re=>Zt(re)),j=On(F.document);x.searchParams.set("ids",j.map(re=>re.id).join(","));let Le=await fetch(x.href,{headers:y,signal:n}).then(re=>Zt(re));o({state:"fetched",value:{type:"file",props:{apiResponse:F,renderedImages:Le.images,link:e.url}}});return}b.pathname+="/nodes",b.searchParams.set("ids",u),x.searchParams.set("ids",u);let[w,S]=await Promise.all([fetch(b.href,{headers:y,signal:n}).then(F=>Zt(F)),fetch(x.href,{headers:y,signal:n}).then(F=>Zt(F))]);o({state:"fetched",value:{type:"frame",props:{apiResponse:w,renderedImage:Object.values(S.images)[0],link:e.url}}})}catch(i){if(i instanceof DOMException&&i.code===DOMException.ABORT_ERR)return;console.error(i),o({state:"failed",error:i instanceof Error?i.message:String(i)})}};switch(Z(()=>{let n=!1,i=()=>{n=!0},c=new AbortController;return r(c.signal).then(i,i),()=>{n||c.abort()}},[e.url]),t.state){case"loading":return v(te,null,v(O,null,"Loading Figma file..."));case"failed":return v(te,null,v(O,null,"Failed to load Figma file"),v(O,null,t.error));case"fetched":return t.value.type==="file"?v(An,{css:Bn,...t.value.props}):v(Mn,{css:Bn,...t.value.props})}},da=Dn});d();f();g();d();f();g();d();f();g();vt();De();d();f();g();var Kc=__STORYBOOK_API__,{ActiveTabs:Xc,Consumer:Zc,ManagerContext:qc,Provider:$c,RequestResponseError:Jc,Tag:Qc,addons:to,combineParameters:el,controlOrMetaKey:tl,controlOrMetaSymbol:ol,eventMatchesShortcut:rl,eventToShortcut:nl,experimental_MockUniversalStore:il,experimental_getStatusStore:al,experimental_getTestProviderStore:sl,experimental_requestResponse:cl,experimental_useStatusStore:ll,experimental_useTestProviderStore:pl,getService:ul,internal_UniversalStore:dl,internal_checklistStore:fl,internal_fullStatusStore:gl,internal_fullTestProviderStore:hl,internal_universalChecklistStore:ml,internal_universalStatusStore:vl,internal_universalTestProviderStore:bl,internal_useUniversalStore:yl,isMacLike:wl,isShortcutTaken:xl,keyToSymbol:_l,merge:Il,optionOrAltSymbol:Cl,registerService:kl,shortcutMatchesShortcut:Sl,shortcutToAriaKeyshortcuts:Pl,shortcutToHumanString:El,types:er,useAddonState:Fl,useArgTypes:Tl,useArgs:Nl,useChannel:Rl,useGlobalTypes:Ml,useGlobals:Al,useParameter:oo,useServiceCommand:Ll,useServiceQuery:Bl,useSharedState:Dl,useStoryPrepared:Ol,useStorybookApi:zl,useStorybookState:tr}=__STORYBOOK_API__;ht();ft();d();f();g();var Vl=__STORYBOOK_ICONS__,{AccessibilityAltIcon:Yl,AccessibilityIcon:jl,AccessibilityIgnoredIcon:Kl,AddIcon:Xl,AdminIcon:Zl,AlertAltIcon:ql,AlertIcon:$l,AlignLeftIcon:Jl,AlignRightIcon:Ql,AppleIcon:ep,ArrowBottomLeftIcon:tp,ArrowBottomRightIcon:op,ArrowDownIcon:rp,ArrowLeftIcon:np,ArrowRightIcon:ip,ArrowSolidDownIcon:ap,ArrowSolidLeftIcon:sp,ArrowSolidRightIcon:cp,ArrowSolidUpIcon:lp,ArrowTopLeftIcon:pp,ArrowTopRightIcon:up,ArrowUpIcon:dp,AzureDevOpsIcon:fp,BackIcon:gp,BasketIcon:hp,BatchAcceptIcon:mp,BatchDenyIcon:vp,BeakerIcon:bp,BellIcon:yp,BitbucketIcon:wp,BoldIcon:xp,BookIcon:_p,BookmarkHollowIcon:Ip,BookmarkIcon:Cp,BottomBarIcon:kp,BottomBarToggleIcon:Sp,BoxIcon:Pp,BranchIcon:Ep,BrowserIcon:Fp,BugIcon:Tp,ButtonIcon:Np,CPUIcon:Rp,CalendarIcon:Mp,CameraIcon:Ap,CameraStabilizeIcon:Lp,CategoryIcon:Bp,CertificateIcon:Dp,ChangedIcon:Op,ChatIcon:zp,CheckIcon:Hp,ChecklistIcon:Wp,ChevronDownIcon:Gp,ChevronLeftIcon:Up,ChevronRightIcon:Vp,ChevronSmallDownIcon:Yp,ChevronSmallLeftIcon:jp,ChevronSmallRightIcon:Kp,ChevronSmallUpIcon:Xp,ChevronUpIcon:Zp,ChromaticIcon:qp,ChromeIcon:$p,CircleHollowIcon:Jp,CircleIcon:Qp,ClearIcon:eu,CloseAltIcon:tu,CloseIcon:ou,CloudHollowIcon:ru,CloudIcon:nu,CogIcon:iu,CollapseIcon:au,CommandIcon:su,CommentAddIcon:cu,CommentIcon:lu,CommentsIcon:pu,CommitIcon:uu,CompassIcon:du,ComponentDrivenIcon:fu,ComponentIcon:gu,ContrastIcon:hu,ContrastIgnoredIcon:mu,ControlsIcon:vu,CopyIcon:bu,CreditIcon:yu,CrossIcon:wu,DashboardIcon:xu,DatabaseIcon:_u,DeleteIcon:Iu,DiamondIcon:Cu,DirectionIcon:ku,DiscordIcon:Su,DocChartIcon:Pu,DocListIcon:Eu,DocumentIcon:Fu,DownloadIcon:Tu,DragIcon:Nu,EditIcon:Ru,EditorIcon:Mu,EllipsisIcon:Au,EmailIcon:Lu,ExpandAltIcon:Bu,ExpandIcon:Du,EyeCloseIcon:Ou,EyeIcon:zu,FaceHappyIcon:Hu,FaceNeutralIcon:Wu,FaceSadIcon:Gu,FacebookIcon:Uu,FailedIcon:Vu,FastForwardIcon:Yu,FigmaIcon:ju,FilesIcon:Ku,FilterIcon:Xu,FlagIcon:Zu,FolderIcon:qu,FormIcon:$u,GDriveIcon:Ju,GiftIcon:Qu,GithubIcon:ed,GitlabIcon:td,GlobeIcon:od,GoogleIcon:rd,GraphBarIcon:nd,GraphLineIcon:id,GraphqlIcon:ad,GridAltIcon:sd,GridIcon:cd,GrowIcon:ld,HeartHollowIcon:pd,HeartIcon:ud,HomeIcon:dd,HourglassIcon:fd,InfoIcon:gd,ItalicIcon:hd,JumpToIcon:md,KeyIcon:vd,LightningIcon:bd,LightningOffIcon:yd,LinkBrokenIcon:wd,LinkIcon:xd,LinkedinIcon:_d,LinuxIcon:Id,ListOrderedIcon:Cd,ListUnorderedIcon:kd,LocationIcon:Sd,LockIcon:Pd,MarkdownIcon:Ed,MarkupIcon:Fd,MediumIcon:Td,MemoryIcon:Nd,MenuIcon:Rd,MergeIcon:Md,MirrorIcon:Ad,MobileIcon:Ld,MoonIcon:Bd,NutIcon:Dd,OutboxIcon:Od,OutlineIcon:zd,PaintBrushAltIcon:Hd,PaintBrushIcon:Wd,PaperClipIcon:Gd,ParagraphIcon:Ud,PassedIcon:Vd,PhoneIcon:Yd,PhotoDragIcon:jd,PhotoIcon:Kd,PhotoStabilizeIcon:Xd,PinAltIcon:Zd,PinIcon:qd,PlayAllHollowIcon:$d,PlayBackIcon:Jd,PlayHollowIcon:Qd,PlayIcon:ef,PlayNextIcon:tf,PlusIcon:of,PointerDefaultIcon:rf,PointerHandIcon:nf,PopOutIcon:af,PowerIcon:sf,PrintIcon:cf,ProceedIcon:lf,ProfileIcon:pf,PullRequestIcon:uf,QuestionIcon:df,RSSIcon:ff,RedirectIcon:gf,ReduxIcon:hf,RefreshIcon:mf,ReplyIcon:vf,RepoIcon:bf,RequestChangeIcon:yf,RewindIcon:wf,RulerIcon:xf,SaveIcon:_f,SearchIcon:If,ShareAltIcon:Cf,ShareIcon:kf,ShieldIcon:Sf,SideBySideIcon:Pf,SidebarAltIcon:Ef,SidebarAltToggleIcon:Ff,SidebarIcon:Tf,SidebarToggleIcon:Nf,SortDownIcon:Rf,SortUpIcon:Mf,SpeakerIcon:Af,StackedIcon:Lf,StarHollowIcon:Bf,StarIcon:Df,StatusFailIcon:Of,StatusIcon:zf,StatusNewIcon:Hf,StatusPassIcon:Wf,StatusWarnIcon:Gf,StickerIcon:Uf,StopAltHollowIcon:Vf,StopAltIcon:Yf,StopIcon:jf,StorybookIcon:Kf,StructureIcon:Xf,SubtractIcon:Zf,SunIcon:qf,SupportIcon:$f,SweepIcon:Jf,SwitchAltIcon:Qf,SyncIcon:eg,TabletIcon:tg,ThumbsUpIcon:og,TimeIcon:rg,TimerIcon:ng,TransferIcon:ig,TrashIcon:ag,TwitterIcon:sg,TypeIcon:cg,UbuntuIcon:lg,UndoIcon:pg,UnfoldIcon:ug,UnlockIcon:dg,UnpinIcon:fg,UploadIcon:gg,UserAddIcon:hg,UserAltIcon:mg,UserIcon:vg,UsersIcon:bg,VSCodeIcon:yg,VerifiedIcon:wg,VideoIcon:xg,WandIcon:_g,WatchIcon:Ig,WindowsIcon:Cg,WrenchIcon:kg,XIcon:Sg,YoutubeIcon:Pg,ZoomIcon:or,ZoomOutIcon:rr,ZoomResetIcon:nr,iconList:Eg}=__STORYBOOK_ICONS__;var Wn="STORYBOOK_ADDON_DESIGNS",fa=Wn+"/panel",jo="design",ga=class extends $t{state={hasError:!1};static getDerivedStateFromError(e){return{hasError:!0,error:e}}componentDidCatch(e,t){console.group("An error occurred during rendering Addon panel of storybook-addon-designs"),console.log("--- Error ---"),console.error(e),console.log("--- React Component Stack ---"),console.error(t.componentStack),console.groupEnd()}render(){return this.state.hasError?v(te,null,v(O,null,"Failed to render addon UI"),v(O,null,v("p",null,"Sorry, this addon has crashed due to the below error has thrown during rendering the addon UI."),v("pre",null,String(this.state.error)),v("p",null,"See console log for more details. To clear the error state, please reload the page."," ",v(Oe,{href:"https://github.com/storybookjs/addon-designs/issues/new?assignees=&labels=category%3A+bug&template=bug_report.yml",target:"_blank",rel:"noopener",withArrow:!0,cancel:!1},"Bug report")))):this.props.children}},ha=(e,t)=>{let[o,r]=K([0,0]),[n,i]=K(!1),c=J(w=>{w.button===0&&(r([w.screenX,w.screenY]),i(!0))},[i,r]),u=J(w=>{let S=w.touches[0];r([S.screenX,S.screenY]),i(!0)},[i,r]),h=J(w=>{n&&r(S=>(e([w[0]-S[0],w[1]-S[1]]),w))},[r,n,...t]),y=J(w=>{let{screenX:S,screenY:F}=w;h([S,F])},[h]),b=J(w=>{let{screenX:S,screenY:F}=w.touches[0];h([S,F])},[r,n,...t]),x=J(()=>{r([0,0]),i(!1)},[i,r]);return{onMouseDown:c,onMouseMove:y,onMouseUp:x,onMouseLeave:x,onTouchStart:u,onTouchMove:b,onTouchCancel:x,onTouchEnd:x}},ma=({children:e,className:t,style:o,defaultValue:r,value:n,onChange:i})=>{let[c,u]=K([0,0]);Z(()=>{u(r||n||[0,0])},[r]);let h=ha(b=>{i&&i(b),u(x=>[x[0]+b[0],x[1]+b[1]])},[u,i]),y=he(()=>{let b=n||c;return{transform:`translate(${b[0]}px, ${b[1]}px)`}},[n,c]);return v("div",{css:va,className:t,style:o,...h},v("div",{css:ba,style:y},e))},va=Y`
  position: relative;
  overflow: hidden;

  &:active {
    cursor: move;
  }
`,ba=Y`
  position: absolute;
  top: 0;
  right: 0;
  bottom: 0;
  left: 0;
`,ya=({onZoomIn:e,onZoomOut:t,onReset:o})=>v(O,null,v(gt,{variant:"ghost",padding:"small",ariaLabel:"Zoom in",onClick:e},v(or,null)),v(gt,{variant:"ghost",padding:"small",ariaLabel:"Zoom out",onClick:t},v(rr,null)),v(gt,{variant:"ghost",padding:"small",ariaLabel:"Reset zoom",onClick:o},v(nr,null))),wa=(e,t)=>{let[o,r]=K(1);Z(()=>{r(e)},t);let n=J(()=>{r(u=>u+.1)},[r]),i=J(()=>{r(u=>Math.max(u-.1,.1))},[r]),c=J(()=>{r(1)},[r]);return{scale:o,zoomIn:n,zoomOut:i,resetZoom:c}},xa=({config:e})=>{let t=wa(e.scale||1,[e.scale]),o=he(()=>({transform:`scale(${t.scale})`}),[t.scale]);return v("div",{css:_a},v(qo,{border:!0,innerStyle:{justifyContent:"space-between"}},v("div",{style:{display:"grid",gridAutoFlow:"column",gap:"4px",alignItems:"center"}},v(O,{key:"left"},v("p",null,v("b",null,"Image")),v($o,null),v(ya,{onReset:t.resetZoom,onZoomIn:t.zoomIn,onZoomOut:t.zoomOut})))),v(ma,{css:Ia,defaultValue:e.offset},v("img",{css:Ca,src:e.url,style:o})))},_a=Y`
  position: absolute;
  top: 0;
  right: 0;
  bottom: 0;
  left: 0;
  display: flex;
  flex-direction: column;
  align-items: stretch;
`,Ia=Y`
  flex-grow: 1;
`,Ca=Y`
  position: absolute;
  top: 0;
  right: 0;
  bottom: 0;
  left: 0;
  margin: auto;

  pointer-events: none;
  border-radius: 1px;
  box-shadow: 0px 0px 5px rgba(0, 0, 0, 0.15);
`,ka=({config:e})=>v("div",{css:Sa},v(Oe,{cancel:!1,href:e.url,target:e.target??"_blank",rel:e.rel??"noopener",withArrow:e.showArrow??!0},e.label||e.url)),Sa=Y`
  position: absolute;
  top: 0;
  right: 0;
  bottom: 0;
  left: 0;
  display: flex;
  justify-content: center;
  align-items: center;
`,Pa=e=>{if(e.protocol!=="https:")return{valid:!1,error:v(O,null,"Expected HTTPS link, received ",v("code",null,e.protocol),".")};if(e.hostname!=="www.sketch.com")return{valid:!1,error:v(O,null,"Expected a hostname ",v("code",null,"www.sketch.com"),", received"," ",v("code",null,e.hostname))};let t=v(O,null,"Expected pathname ",v("code",null,"/s/<string>/a/<string>"),", received"," ",v("code",null,e.pathname),"."),o=e.pathname.split("/").slice(1);if(o.length<4)return{valid:!1,error:t};if(o[0]==="embed")return{valid:!0,data:{url:e.href,offscreen:!1}};let[r,n,i,c]=o;return r!=="s"||!n||i!=="a"||!c?{valid:!1,error:t}:{valid:!0,data:{url:`https://www.sketch.com/embed/s/${n}/a/${c}`,offscreen:!1}}},Ea=({config:e})=>{let t=he(()=>{let o=Pa(new URL(e.url));return o.valid?{...o,data:{...e,...o.data}}:o},[e]);return t.valid?v(mt,{defer:!0,config:t.data}):v(te,null,v(O,null,"Invalid Sketch URL"),v(O,null,t.error))},Fa=({tabs:e,deps:t=[]})=>{let[o,r]=K(e[0].id);return Z(()=>{r(e[0].id)},t),v(Jo,{selected:o,onSelectionChange:r,panelProps:{renderAllChildren:!0,hasScrollbar:!1},tabs:e.map(n=>({id:n.id,title:n.name,children:v("div",{css:Ta},n.offscreen||o===n.id?n.content:null)}))})},Ta=Y`
  position: relative;
  height: 100%;
`,Na=Qt(()=>Promise.resolve().then(()=>(Hn(),zn))),Ra=({config:e})=>{if(!e||"length"in e&&e.length===0)return v(te,null,v(O,null,"No designs found"),v(O,null,"Learn how to"," ",v(Oe,{href:"https://github.com/storybookjs/addon-designs#3-add-it-to-story",target:"_blank",rel:"noopener",withArrow:!0,cancel:!1},"display design preview for the story")));let t=[...e instanceof Array?e:[e]].map(o=>{let r={id:JSON.stringify(o),name:o.name||o.type?.toUpperCase()||"ERROR",offscreen:o.offscreen??!0};switch(o.type){case"iframe":return{...r,content:v(mt,{config:o})};case"figma":return{...r,content:v(Qo,{config:o}),offscreen:!1};case"sketch":return{...r,content:v(Ea,{config:o})};case"figspec":case"experimental-figspec":return o.type==="experimental-figspec"&&console.warn("[storybook-addon-designs] `experimental-figspec` is deprecated. We will remove it in v7.0. Please replace it to `figspec` type."),{...r,content:v(Jt,{fallback:"Preparing Figspec viewer..."},v(Na,{config:o})),offscreen:!1};case"image":return{...r,content:v(xa,{config:o})};case"link":return{...r,content:v(ka,{config:o})}}return{...r,content:v(te,null,v(O,null,"Invalid config type"),v(O,null,"Config type you set is not supported. Please choose one from"," ",v(Oe,{href:"https://github.com/storybookjs/addon-designs/blob/master/packages/storybook-addon-designs/src/config.ts",target:"_blank",rel:"noopener",withArrow:!0,cancel:!1},"available config types")))}});return t.length===1?v("div",null,t[0].content):v(Fa,{tabs:t,deps:[e]})},Ma=({active:e})=>{let t=tr(),o=oo(jo),[r,n]=K(e);return Z(()=>{n(e)},[o]),Z(()=>{e&&n(!0)},[e]),r?v(Ra,{key:t.storyId,config:o}):null},qt="Design";function Aa(){to.register(Wn,e=>{let t=function(){let o=oo(jo);return o?Array.isArray(o)?o.length>0?`${qt} (${o.length})`:qt:(o.name||qt)+" (1)":qt};to.add(fa,{type:er.PANEL,title:t,paramKey:jo,render({active:o}){return Be.createElement(Zo,{active:!!o},Be.createElement(ga,null,Be.createElement(Ma,{active:!!o})))}})})}Aa();vt();})();
}catch(e){ console.error("[Storybook] One of your manager-entries failed: " + import.meta.url, e); }
