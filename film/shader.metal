#include <metal_stdlib>
#include <metal_raytracing>
using namespace metal;
using namespace raytracing;
typedef primitive_acceleration_structure Scene;
constant float3 sun=float3(.23244,-.94868,.21440);
constant float3 fire=float3(0,-4.3,.26);
constant float3 amber=float3(1,.315,.068);
uint mixbits(uint n){
    n^=n>>16;n*=0x7feb352du;n^=n>>15;n*=0x846ca68bu;n^=n>>16;return n;
}
float rand(thread uint& seed){seed=seed*747796405u+2891336453u;return mixbits(seed)*2.3283064e-10f;}
float hash2(float2 p){return float(mixbits(uint(int(p.x))*1597334677u+uint(int(p.y))*3812015801u))*2.3283064e-10f;}
float noise(float2 p){
    float2 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);
    return mix(mix(hash2(i),hash2(i+float2(1,0)),u.x),mix(hash2(i+float2(0,1)),hash2(i+1.),u.x),u.y);
}
float fb(float2 p){
    return noise(p)*.45+noise(p*2.11)*.25+noise(p*4.07)*.16+noise(p*8.31)*.09+noise(p*16.7)*.05;
}
float3 sphere(thread uint& seed){
    float z=2.*rand(seed)-1., a=6.283185*rand(seed);
    return float3(cos(a)*sqrt(1.-z*z),sin(a)*sqrt(1.-z*z),z);
}
bool clearRay(Scene scene,float3 o,float3 dir,float dist){
    intersector<triangle_data> is;is.assume_geometry_type(geometry_type::triangle);is.accept_any_intersection(true);
    return is.intersect(ray(o,dir,.001,dist),scene).type==intersection_type::none;
}
float d2(float3 v){return dot(v,v);}
float3 sky(float3 rd){
    float g=saturate(dot(sun,rd));
    float3 fog=float3(1.2,.93,.65);
    float2 u=rd.xy/max(.025,rd.z+.065);
    float clouds=fb(u*float2(.65,1.6));
    float3 zen=mix(float3(.115,.255,.355),float3(.67,.63,.59),smoothstep(.37,.72,clouds));
    return mix(fog,zen,smoothstep(-.03,.46,rd.z))+.8*pow(g,8.)*float3(1,.68,.39)+float3(1,.76,.4)*(7.*pow(g,240.)+80.*smoothstep(.99993,.99998,g));
}
float3 surface(float3 p,float3 n,int m,float shade,float footprint){
    float3 an=abs(n);
    float2 uv=an.z>.72?p.xy:float2(an.x>an.y?p.y:p.x,p.z);
    float dirt=fb(uv*2.1);
    float micro=noise(uv*270.);
    float rough=fb(uv*38.);
    float grit=mix(rough,micro,.34);
    float3 c;
    if(m==0){
        float edge=max(abs(p.x)-3.72,max(p.y,-p.y-30.));
        float path=abs(p.y+10.-max(0.,p.x-4.)*.08);
        float moss=smoothstep(0.,.5,edge)*smoothstep(.32,1.7,path+dirt-.55);
        c=mix(float3(.34,.218,.128),float3(.135,.115,.048),moss);
        c*=.32+.8*dirt+.52*grit+.32*noise(uv*13.);
        c*=mix(.67,1.1,smoothstep(.1,.58,grit));
        c*=1.-.54*exp(-2.*d2(p-fire));
        c*=mix(1.,.65,smoothstep(1.1,2.5,abs(p.x))*(1.-smoothstep(3.2,4.4,abs(p.x))));
    }else if(m==1){
        c=float3(.535,.379,.233)*(.26+.7*dirt+.61*grit+.27*noise(uv*11.));
        c*=.48+.52*smoothstep(.0,.88,p.z+.38*(dirt-.5));
    }else if(m==2){
        float line=fb(float2(p.y*160.,(p.z+abs(p.x)*-.6)*2.));
        c=float3(.465,.29,.12)*(.22+1.19*line+.48*dirt+.22*micro);
    }else if(m==8){
        c=mix(float3(.105,.117,.038),float3(.62,.46,.175),saturate(.18+1.6*p.z+.55*(shade-.8)))*(.55+1.6*p.z);
    }else if(m==9)c=float3(.54,.34,.128);
    else if(m==6||m==7)c=(m==6?float3(.065,.051,.04):float3(.28,.09,.048))*(.56+grit);
    else{
        float2 w=uv;
        if(m==4||an.z>.58||p.z>2.85)w=w.yx;
        w.x+=.03*dirt+.006*rough;
        float grain=fb(w*float2(88.,2.1));
        float rings=noise(w*float2(295.,4.5));
        c=(m==3?float3(.241,.119,.052):m==4?float3(.325,.182,.073):float3(.127,.059,.029));
        c*=.15+.95*grain+.48*rings+.41*dirt+.16*micro;
        c*=.48+.52*smoothstep(.14,.42,grain);
        c*=.65+.35*smoothstep(.0,.27,p.z);
    }
    return c*shade;
}
float3 flames(float3 ro,float3 rd,float dist,float t,float jitter){
    float u=dot(fire-ro,rd);
    if(u<0.||length(ro+u*rd-fire)>.68)return 0.;
    float3 col=0.;
    for(int j=0;j<40;j++){
        float s=u-.49+(float(j)+jitter)*.025;
        if(s>dist)break;
        float3 p=ro+rd*s-fire;
        float z=p.z+.19;
        if(z<0.||z>.67)continue;
        float2 q=p.xy+float2(.05*sin(9.*z-4.*t),.045*cos(12.*z-3.*t))*z*3.;
        float f=fb(float2(9.*(q.x+.39*q.y)+t*.8,4.*z-t*3.4))+noise(float2(14.*q.y-t*.94,5.*z-t*4.))*.44;
        float v=1.02-3.38*length(q)-1.58*z+(f-.7)*1.73;
        col+=.20*smoothstep(.09,.37,v)*mix(float3(1.,.108,.004),float3(1.,.38,.026)*4.,smoothstep(.23,.77,v));
    }
    return col;
}
float3 trace(Scene scene,device const float4 *tri,float3 ro,float3 rd,float t,float exposure,thread uint& seed){
    intersector<triangle_data> is;is.assume_geometry_type(geometry_type::triangle);
    auto hit=is.intersect(ray(ro,rd,.012,180.),scene);
    if(hit.type==intersection_type::none)return sky(rd)*exposure;
    uint k=hit.primitive_id*3;
    float4 a=tri[k],b=tri[k+1],c=tri[k+2];
    int m=int(a.w);
    float3 norm=normalize(cross(b.xyz-a.xyz,c.xyz-a.xyz));
    if(dot(norm,rd)>0.)norm=-norm;
    float d=hit.distance;
    float3 p=ro+rd*d, o=p+norm*.001;
    float3 base=surface(p,norm,m,b.w,d*.0008);
    float3 r=sphere(seed);
    float3 bounce=normalize(norm+r);
    auto ao=is.intersect(ray(o,bounce,.001,3.8),scene);
    float access=ao.type==intersection_type::none?1.:.17+.83*smoothstep(.0,1.55,ao.distance);
    float exterior=smoothstep(3.81,4.36,abs(p.x))+smoothstep(.0,.6,max(p.y,-p.y-29.9));
    if(p.z>1.68&&m==2&&norm.z>0.)exterior=1.;
    float3 L=float3(.008,.008,.009);
    float3 daylight=float3(.67,.807,1.);
    float h=saturate(norm.z*.5+.5);
    L+=mix(float3(.27,.244,.21),daylight,h)*(.010+.54*exterior);
    // Soft, low daylight spilling in through each of the three openings.
    for(int i=0;i<3;i++){
        float3 door=i==0?float3(3.78,-9.98,1.):i==1?float3(-3.68,-10.05,1.):float3(.16,-29.98,1.);
        float3 v=door-o;
        float len=length(v);
        if(len>11.)continue;
        float3 ld=normalize(v+r*.52);
        float wrap=.14+.86*saturate(dot(norm,ld));
        float vis=clearRay(scene,o,ld,max(.01,len-.55))?1.:.09;
        L+=daylight*wrap*(1.55/(1.+len*len*.52))*vis;
    }
    L*=access;
    float3 sd=normalize(sun+r*.008);
    float lambert=m==8?.55:saturate(dot(sd,norm));
    if(lambert>0.&&clearRay(scene,o,sd,48.))L+=lambert*float3(3.45,2.24,1.14);
    float power=.92+.055*sin(8.34*t)+.044*sin(13.76*t)+.048*sin(5.53*t)+.031*sin(28.6*t);
    float3 f=fire-o+r*.115;
    if(dot(f,f)<169.){
        float vis=clearRay(scene,o,normalize(f),length(f))?1.:.085;
        L+=amber*power*(.08*access+vis*(.065+.935*saturate(dot(norm,normalize(f)))))*1.29/(.24+dot(f,f));
    }
    float3 col=base*L;
    float fog=1.-exp(-d*.021);
    col=mix(col,mix(float3(.009,.0095,.011),float3(1.16,.946,.69),exterior),fog);
    // Scattering in the interior haze, occluded by the actual roof and walls.
    if(ro.x<6.2){
        float len=min(d,18.);
        for(int j=0;j<7;j++){
            float3 q=ro+rd*((float(j)+rand(seed))*(1./7.)*len);
            float distDoor=(q.y+29.9)*1.054;
            float distSide=(3.75-q.x)*4.3;
            bool end=abs(q.x+sun.x*distDoor-.16)<.65&&q.z+sun.z*distDoor<2.14;
            bool side=abs(q.y+sun.y*distSide+10.)<.68&&q.z+sun.z*distSide<2.14;
            if((end||side)&&abs(q.x)<3.72&&q.y<0.&&q.y>-29.9&&clearRay(scene,q,sun,40.))
                col+=len*(1./7.)*float3(.013,.0085,.004)*(1.+1.5*pow(saturate(dot(rd,sun)),6.));
        }
    }
    col+=flames(ro,rd,d,t,rand(seed))*power;
    float u=clamp(dot(fire-ro,rd),0.,d);
    col+=amber*power*.118*exp(-4.2*length(ro+u*rd-fire));
    return col*exposure;
}
kernel void film(Scene scene [[buffer(0)]],device const float4* tri [[buffer(1)]],device half4 *out [[buffer(2)]],constant float4* cam [[buffer(3)]],uint2 gid [[thread_position_in_grid]]){
    float2 size=cam[4].xy;
    int samples=int(cam[4].z);
    uint idx=gid.y*uint(size.x)+gid.x,seed=mixbits(idx+uint(cam[0].w*240.)*38491u);
    float3 forward=normalize(cam[1].xyz),right=normalize(cross(forward,float3(0,0,1))),up=cross(right,forward);
    float3 sum=0.;
    for(int i=0;i<samples;i++){
        float2 j=float2(rand(seed),rand(seed));
        float2 uv=(float2(gid)+j-size*.5)*2./size.x*cam[1].w;
        float dt=(float(i)+rand(seed))/float(samples)-.5;
        float3 dir=normalize(forward+right*uv.x-up*uv.y+dt*cam[3].xyz);
        float3 col=trace(scene,tri,cam[0].xyz+dt*cam[2].yzw,dir,cam[0].w,cam[2].x,seed);
        sum+=min(col,float3(20.));
    }
    float3 c=sum/float(samples);
    float glow=pow(saturate(dot(normalize(forward+right*cam[1].w*(2.*float(gid.x)/size.x-1.)-up*cam[1].w*(2.*float(gid.y)-size.y)/size.x),sun)),9.);
    c+=smoothstep(4.2,10.,cam[0].x)*glow*float3(.95,.51,.19);
    float2 ndc=(float2(gid)/size-.5)*2.;
    c*=1.-.155*dot(ndc,ndc);
    c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);
    c=pow(saturate(c),float3(.488));
    c=mix(float3(dot(c,float3(.22,.68,.1))),c,.83);
    c+=float3(-.003,.016,.035)*pow(1.-c.g,2.);
    c=mix(c,float3(.027,.04,.048),.045)+.009*(rand(seed)-.5);
    out[idx]=half4(half3(c),1.h);
}
// Edge-preserving spatial filter and a little halation from bright openings.
kernel void finish(device const half4 *input [[buffer(0)]],device uchar4 *out [[buffer(1)]],constant float4* cam [[buffer(2)]],uint2 gid [[thread_position_in_grid]]){
    int2 size=int2(cam[4].xy),px=int2(gid);
    uint idx=px.y*size.x+px.x;
    float3 orig=float3(input[idx].rgb),c=0.,bloom=0.;
    float weight=0.;
    for(int y=-2;y<=2;y++)for(int x=-2;x<=2;x++){
        int2 pos=clamp(px+int2(x,y),int2(0),size-1);
        float3 other=float3(input[pos.y*size.x+pos.x].rgb);
        float w=exp(-d2(orig-other)*23.-.29*float(x*x+y*y));
        c+=w*other;weight+=w;
    }
    c/=weight;
    for(int j=0;j<40;j++){
        float angle=float(j)*2.39996;
        int2 pos=clamp(px+int2(float2(cos(angle),sin(angle))*float(j)*float(size.x)*.00072),int2(0),size-1);
        float3 light=float3(input[pos.y*size.x+pos.x].rgb);
        bloom+=light*smoothstep(.73,.985,light.g);
    }
    c+=bloom*.004*(1.-c);
    out[idx]=uchar4(uchar3(saturate(c)*255.),255);
}
